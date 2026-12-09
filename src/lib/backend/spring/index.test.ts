import { afterEach, describe, expect, it, vi } from "vitest";
import { createSpringBackend, readTokenClaims } from "./index";

const BASE = "https://api.example.com";

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

/**
 * 테스트용 JWT (서명 없음). 본문만 base64url로 넣는다.
 * @param {object} claims - 클레임
 * @returns {string}
 */
function jwt(claims: object) {
  const bytes = new TextEncoder().encode(JSON.stringify(claims));
  const base64 = btoa(String.fromCodePoint(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  return `header.${base64}.signature`;
}

/**
 * 로그인·갱신 응답 본문.
 * @param {string} accessToken - 액세스 토큰
 * @param {string} refreshToken - 리프레시 토큰
 * @param {number} expiresIn - 유효 시간 (초)
 * @returns {object}
 */
const tokens = (
  accessToken: string,
  refreshToken: string,
  expiresIn = 900,
) => ({
  accessToken,
  refreshToken,
  expiresIn,
  user: { id: "u-1", email: "a@b.c" },
});

/** 요청 헤더의 Bearer 토큰 */
const bearer = (init?: RequestInit) =>
  (init?.headers as Record<string, string> | undefined)?.Authorization ?? null;

const PROFILE = {
  id: "u-1",
  role: "student",
  name: "김학생",
  academyId: "a-1",
  academyName: "라온 과학학원",
  isAdmin: false,
};

afterEach(() => vi.unstubAllGlobals());

describe("Spring 백엔드", () => {
  it("로그인 요청의 401은 계정 정보 불일치(invalid_credentials)로 안내한다", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(json(401, {}))),
    );
    const backend = createSpringBackend({ baseUrl: "https://api.example.com" });

    await expect(
      backend.auth.signInWithPassword({ email: "a@b.c", password: "x" }),
    ).rejects.toMatchObject({
      code: "invalid_credentials",
    });
  });

  it("로그인 후 프로필 조회에 토큰을 사용하고, 401이면 로그아웃 상태로 전환한다", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        json(200, {
          accessToken: "token-1",
          user: { id: "u-1", email: "a@b.c" },
        }),
      )
      .mockResolvedValueOnce(json(401, {}));
    vi.stubGlobal("fetch", fetchMock);
    const backend = createSpringBackend({ baseUrl: "https://api.example.com" });
    const listener = vi.fn();
    backend.auth.onSessionChange(listener);

    await backend.auth.signInWithPassword({ email: "a@b.c", password: "x" });
    await expect(backend.profile.fetchById("u-1")).rejects.toMatchObject({
      code: "session_expired",
    });

    const [, init] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect(init.headers).toMatchObject({ Authorization: "Bearer token-1" });
    // 구독 직후 현재 세션(null) → 로그인 → 401로 로그아웃(null)
    expect(
      listener.mock.calls.map(([session]) => session?.user.id ?? null),
    ).toEqual([null, "u-1", null]);
  });

  it("시스템 설정을 PATCH로 저장하고, 본문 없는 403은 권한 부족(forbidden)으로 안내한다", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(null, { status: 403 }));
    vi.stubGlobal("fetch", fetchMock);
    const backend = createSpringBackend({ baseUrl: "https://api.example.com" });
    const changes = [{ key: "WM.MAIL_BATCH.ENABLED", value: "true" }];

    await backend.systemSettings.updateValues(changes);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.example.com/api/system-settings");
    expect(init).toMatchObject({
      method: "PATCH",
      body: JSON.stringify({ changes }),
    });

    await expect(backend.systemSettings.list()).rejects.toMatchObject({
      code: "forbidden",
    });
  });
});

describe("Spring 백엔드 JWT 토큰", () => {
  it("액세스 토큰이 만료(401)되면 리프레시 토큰으로 새 토큰을 받아 다시 보낸다", async () => {
    const fetchMock = vi.fn((url: string, init?: RequestInit) => {
      if (url.endsWith("/api/auth/login"))
        return Promise.resolve(json(200, tokens("access-1", "refresh-1")));
      if (url.endsWith("/api/auth/refresh"))
        return Promise.resolve(json(200, tokens("access-2", "refresh-2")));
      return Promise.resolve(
        bearer(init) === "Bearer access-2" ? json(200, PROFILE) : json(401, {}),
      );
    });
    vi.stubGlobal("fetch", fetchMock);
    const backend = createSpringBackend({ baseUrl: BASE });
    const listener = vi.fn();
    backend.auth.onSessionChange(listener);

    await backend.auth.signInWithPassword({ email: "a@b.c", password: "x" });
    await expect(backend.profile.fetchById("u-1")).resolves.toMatchObject({
      name: "김학생",
    });

    const refreshCall = fetchMock.mock.calls.find(([url]) =>
      url.endsWith("/api/auth/refresh"),
    );
    expect(refreshCall?.[1]?.body).toBe(
      JSON.stringify({ refreshToken: "refresh-1" }),
    );
    // 토큰 갱신은 같은 사용자라 세션 변경으로 알리지 않는다.
    expect(
      listener.mock.calls.map(([session]) => session?.user.id ?? null),
    ).toEqual([null, "u-1"]);
  });

  it("여러 요청이 동시에 401을 받아도 새 토큰은 한 번만 받는다", async () => {
    const fetchMock = vi.fn((url: string, init?: RequestInit) => {
      if (url.endsWith("/api/auth/login"))
        return Promise.resolve(json(200, tokens("access-1", "refresh-1")));
      if (url.endsWith("/api/auth/refresh"))
        return Promise.resolve(json(200, tokens("access-2", "refresh-2")));
      return Promise.resolve(
        bearer(init) === "Bearer access-2" ? json(200, []) : json(401, {}),
      );
    });
    vi.stubGlobal("fetch", fetchMock);
    const backend = createSpringBackend({ baseUrl: BASE });

    await backend.auth.signInWithPassword({ email: "a@b.c", password: "x" });
    await Promise.all([
      backend.academy.listClasses(),
      backend.academy.listStudents(),
      backend.users.listTeachers(),
    ]);

    const refreshCount = fetchMock.mock.calls.filter(([url]) =>
      url.endsWith("/api/auth/refresh"),
    ).length;
    expect(refreshCount).toBe(1);
  });

  it("리프레시 토큰도 거절되면 로그아웃 상태로 전환한다", async () => {
    const fetchMock = vi.fn((url: string) => {
      if (url.endsWith("/api/auth/login"))
        return Promise.resolve(json(200, tokens("access-1", "refresh-1")));
      return Promise.resolve(json(401, {}));
    });
    vi.stubGlobal("fetch", fetchMock);
    const backend = createSpringBackend({ baseUrl: BASE });
    const listener = vi.fn();
    backend.auth.onSessionChange(listener);

    await backend.auth.signInWithPassword({ email: "a@b.c", password: "x" });
    await expect(backend.academy.listClasses()).rejects.toMatchObject({
      code: "session_expired",
    });
    expect(listener.mock.lastCall?.[0]).toBeNull();
  });

  it("만료가 가까운 토큰은 요청 전에 미리 새 토큰을 받는다", async () => {
    const fetchMock = vi.fn((url: string, init?: RequestInit) => {
      if (url.endsWith("/api/auth/login"))
        // 10초 뒤 만료 → 미리 갱신 기준(30초) 안
        return Promise.resolve(json(200, tokens("access-1", "refresh-1", 10)));
      if (url.endsWith("/api/auth/refresh"))
        return Promise.resolve(json(200, tokens("access-2", "refresh-2")));
      return Promise.resolve(json(200, { bearer: bearer(init) }));
    });
    vi.stubGlobal("fetch", fetchMock);
    const backend = createSpringBackend({ baseUrl: BASE });

    await backend.auth.signInWithPassword({ email: "a@b.c", password: "x" });
    await expect(backend.academy.listClasses()).resolves.toEqual({
      bearer: "Bearer access-2",
    });
    expect(fetchMock.mock.calls.map(([url]) => url.replace(BASE, ""))).toEqual([
      "/api/auth/login",
      "/api/auth/refresh",
      "/api/classes",
    ]);
  });

  it("로그아웃하면 리프레시 토큰을 보내 서버에서 폐기한다", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json(200, tokens("access-1", "refresh-1")))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);
    const backend = createSpringBackend({ baseUrl: BASE });

    await backend.auth.signInWithPassword({ email: "a@b.c", password: "x" });
    await backend.auth.signOut();

    const [url, init] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect(url).toBe(`${BASE}/api/auth/logout`);
    expect(bearer(init)).toBe("Bearer access-1");
    expect(init.body).toBe(JSON.stringify({ refreshToken: "refresh-1" }));
  });

  it("가입 승인 등으로 프로필 권한이 토큰과 다르면 새 토큰을 받는다", async () => {
    const pending = jwt({ sub: "u-1", role: "student", academyId: null });
    const approved = jwt({ sub: "u-1", role: "student", academyId: "a-1" });
    const fetchMock = vi.fn((url: string) => {
      if (url.endsWith("/api/auth/login"))
        return Promise.resolve(json(200, tokens(pending, "refresh-1")));
      if (url.endsWith("/api/auth/refresh"))
        return Promise.resolve(json(200, tokens(approved, "refresh-2")));
      return Promise.resolve(json(200, PROFILE));
    });
    vi.stubGlobal("fetch", fetchMock);
    const backend = createSpringBackend({ baseUrl: BASE });

    await backend.auth.signInWithPassword({ email: "a@b.c", password: "x" });
    await backend.profile.fetchById("u-1");
    await backend.profile.fetchById("u-1");

    // 첫 조회에서만 갱신 (갱신 후에는 클레임이 프로필과 같다)
    const refreshCount = fetchMock.mock.calls.filter(([url]) =>
      url.endsWith("/api/auth/refresh"),
    ).length;
    expect(refreshCount).toBe(1);
  });

  it("JWT 본문(base64url·한글)을 읽고, 형식이 아니면 null", () => {
    expect(readTokenClaims(jwt({ role: "teacher", name: "전선생" }))).toEqual({
      role: "teacher",
      name: "전선생",
    });
    expect(readTokenClaims("not-a-jwt")).toBeNull();
  });
});

describe("Spring 백엔드 시험지 양식", () => {
  it("새 양식은 POST, 저장한 양식은 PUT으로 보내고 id를 돌려준다. 채점 제외는 문항 경로", async () => {
    const fetchMock = vi.fn(() => Promise.resolve(json(200, { id: "s-1" })));
    vi.stubGlobal("fetch", fetchMock);
    const backend = createSpringBackend({ baseUrl: BASE });
    const input = {
      id: null,
      type: "objective" as const,
      title: "객관식",
      category: "",
      subject: "",
      choiceCount: 4,
      judgeRule: "general" as const,
      items: [],
    };

    await expect(backend.examSheets.save(input)).resolves.toBe("s-1");
    await backend.examSheets.save({ ...input, id: "s-1" });
    await backend.examSheets.voidItem("s-1", 3);

    const calls = fetchMock.mock.calls as unknown as [string, RequestInit][];
    expect(
      calls.map(([url, init]) => `${init.method} ${url.replace(BASE, "")}`),
    ).toEqual([
      "POST /api/answer-sheets",
      "PUT /api/answer-sheets/s-1",
      "POST /api/answer-sheets/s-1/items/3/void",
    ]);
    expect(JSON.parse(calls[1][1].body as string)).not.toHaveProperty("id");
  });
});
