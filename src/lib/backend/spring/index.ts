import type { AppConfig } from "@/lib/app-config";
import {
  BackendError,
  type AuthSession,
  type Backend,
  type ClassInfo,
  type ExamSheetDetail,
  type ExamSheetSummary,
  type NotifyPrefs,
  type Profile,
  type SignupRequest,
  type StudentSummary,
  type SystemSetting,
  type SystemSettingGroup,
  type SystemSettingHistoryPage,
  type UserSummary,
} from "../types";
import { createHttpClient } from "./http";

/** 토큰 응답 (POST /api/auth/login, POST /api/auth/refresh) */
type TokenResponse = {
  /** JWT 액세스 토큰 (요청 헤더에 넣는다) */
  accessToken: string;
  /** 액세스 토큰이 만료되면 새 토큰을 받을 때 쓴다. 한 번 쓰면 서버가 새 것으로 바꾼다. */
  refreshToken: string;
  /** 액세스 토큰 유효 시간 (초) */
  expiresIn: number;
  user: { id: string; email: string | null };
};

/** 브라우저에 저장하는 로그인 정보 */
type StoredAuth = {
  accessToken: string;
  /** 없으면(예전 저장 형식) 만료 시 다시 로그인해야 한다. */
  refreshToken: string | null;
  /** 액세스 토큰 만료 시각 (ms). 모르면 null */
  expiresAt: number | null;
  user: { id: string; email: string | null };
};

/** 액세스 토큰의 권한 클레임 (서버 인가용, 프론트는 프로필과 비교만 한다) */
type TokenClaims = {
  role?: string;
  academyId?: string | null;
  admin?: boolean;
};

const STORAGE_KEY = "spring-auth";

/** 만료까지 이 시간보다 적게 남았으면 요청 전에 미리 새 토큰을 받는다. (ms) */
export const REFRESH_MARGIN_MS = 30_000;

/**
 * 토큰 응답을 저장 형식으로 바꾼다.
 * @param {TokenResponse} response - 로그인·갱신 응답
 * @param {number} now - 기준 시각 (ms)
 * @returns {StoredAuth}
 */
function toStoredAuth(response: TokenResponse, now = Date.now()): StoredAuth {
  return {
    accessToken: response.accessToken,
    refreshToken: response.refreshToken ?? null,
    expiresAt: Number.isFinite(response.expiresIn)
      ? now + response.expiresIn * 1000
      : null,
    user: response.user,
  };
}

/**
 * JWT 본문(클레임)을 읽는다. 서명은 서버가 검사하므로 여기서는 해독만 한다.
 * @param {string} token - JWT 액세스 토큰
 * @returns {TokenClaims | null} 읽을 수 없으면 null
 */
export function readTokenClaims(token: string): TokenClaims | null {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
    const bytes = Uint8Array.from(binary, (char) => char.codePointAt(0) ?? 0);
    return JSON.parse(new TextDecoder().decode(bytes)) as TokenClaims;
  } catch {
    return null;
  }
}

/**
 * 프로필 권한이 토큰 클레임과 다른지 본다. (가입 승인·권한 변경 뒤 옛 토큰)
 * 클레임이 없는 토큰이면 비교하지 않는다.
 * @param {string} token - 액세스 토큰
 * @param {Profile} profile - 서버에서 받은 최신 프로필
 * @returns {boolean}
 */
function isClaimsStale(token: string, profile: Profile) {
  const claims = readTokenClaims(token);
  if (claims?.role === undefined) return false;
  return (
    claims.role !== profile.role ||
    (claims.academyId ?? null) !== profile.academyId ||
    Boolean(claims.admin) !== profile.isAdmin
  );
}

/**
 * 저장된 로그인 정보를 읽는다. 예전 형식(accessToken만)도 읽는다.
 * @returns {StoredAuth | null}
 */
function readStoredAuth(): StoredAuth | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as Partial<StoredAuth>;
    if (!saved.accessToken || !saved.user) return null;
    return {
      accessToken: saved.accessToken,
      refreshToken: saved.refreshToken ?? null,
      expiresAt: saved.expiresAt ?? null,
      user: saved.user,
    };
  } catch {
    return null;
  }
}

/**
 * 로그인 정보를 저장하거나(null이면) 지운다.
 * @param {StoredAuth | null} auth - 로그인 정보
 * @returns {void}
 */
function writeStoredAuth(auth: StoredAuth | null) {
  try {
    if (auth) localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // 저장소를 쓸 수 없는 환경(사생활 보호 모드 등)에서는 메모리 상태만 사용한다.
  }
}

/**
 * 액세스 토큰이 만료·거절(401)된 오류인지 본다.
 * @param {unknown} error - 요청 오류
 * @returns {boolean}
 */
function isSessionExpired(error: unknown): error is BackendError {
  return error instanceof BackendError && error.code === "session_expired";
}

/**
 * 로그인 후 요청의 403(본문에 code 없음)은 계정 정지가 아니라 권한 부족으로 안내한다.
 * @param {unknown} error - 요청 오류
 * @returns {unknown} 바꾼 오류 (해당하지 않으면 그대로)
 */
function toForbidden(error: unknown) {
  if (error instanceof BackendError && error.code === "user_banned") {
    const cause = error.cause as {
      status?: number;
      body?: { code?: string } | null;
    };
    if (cause?.status === 403 && !cause.body?.code)
      return new BackendError("forbidden", error.message, error.cause);
  }
  return error;
}

/**
 * Spring REST API 백엔드를 만든다.
 * 서버가 구현해야 하는 엔드포인트 계약은 docs/BACKEND.md 참고.
 * @param {AppConfig["spring"]} settings - API 주소
 * @returns {Backend}
 */
export function createSpringBackend(settings: AppConfig["spring"]): Backend {
  const request = createHttpClient(settings.baseUrl);
  const listeners = new Set<(session: AuthSession | null) => void>();
  let current: StoredAuth | null = readStoredAuth();

  /** 진행 중인 토큰 갱신. 여러 요청이 동시에 만료돼도 갱신은 한 번만 한다. */
  let refreshing: Promise<StoredAuth | null> | null = null;

  const toSession = (auth: StoredAuth | null): AuthSession | null =>
    auth ? { user: auth.user } : null;

  /**
   * 로그인 정보를 바꾼다. 사용자가 바뀔 때(로그인·로그아웃)만 구독자에게 알린다.
   * (토큰 갱신은 같은 사용자라 알리지 않는다)
   * @param {StoredAuth | null} auth - 새 로그인 정보
   * @param {boolean} persist - 브라우저 저장소에도 쓸지 (다른 탭에서 받은 변경은 false)
   * @returns {void}
   */
  const applyAuth = (auth: StoredAuth | null, persist: boolean) => {
    const changed = (current?.user.id ?? null) !== (auth?.user.id ?? null);
    current = auth;
    if (persist) writeStoredAuth(auth);
    if (changed) listeners.forEach((listener) => listener(toSession(auth)));
  };
  const setAuth = (auth: StoredAuth | null) => applyAuth(auth, true);

  // 다른 탭에서 로그인·로그아웃·토큰 갱신을 하면 따라간다. (갱신된 리프레시 토큰을 같이 쓰기 위해)
  if (typeof window !== "undefined") {
    window.addEventListener("storage", (event) => {
      if (event.key === STORAGE_KEY) applyAuth(readStoredAuth(), false);
    });
  }

  /**
   * 리프레시 토큰으로 새 토큰을 받는다.
   * 리프레시 토큰이 없거나 거절(401)되면 로그아웃하고 null을 돌려준다.
   * 서버에 연결할 수 없는 등 다른 오류는 세션을 그대로 두고 오류를 던진다.
   * @returns {Promise<StoredAuth | null>}
   */
  const refresh = () => {
    refreshing ??= (async () => {
      const refreshToken = current?.refreshToken;
      if (!refreshToken) {
        setAuth(null);
        return null;
      }
      try {
        const next = toStoredAuth(
          await request<TokenResponse>("/api/auth/refresh", {
            method: "POST",
            body: { refreshToken },
          }),
        );
        setAuth(next);
        return next;
      } catch (error) {
        // 리프레시 토큰이 만료·폐기(401)됐거나 그사이 계정이 잠겼으면(423) 로그아웃
        if (
          isSessionExpired(error) ||
          (error instanceof BackendError && error.code === "account_locked")
        ) {
          setAuth(null);
          return null;
        }
        throw error;
      }
    })().finally(() => {
      refreshing = null;
    });
    return refreshing;
  };

  /**
   * 401을 받은 요청을 새 토큰으로 한 번만 다시 보낸다.
   * 다른 요청이 이미 새 토큰을 받았으면 그 토큰을 쓴다. 새 토큰도 거절되면 로그아웃한다.
   * @param {string} path - API 경로
   * @param {Parameters<typeof request>[1]} options - 요청 옵션
   * @param {StoredAuth} stale - 거절된 토큰을 담은 로그인 정보
   * @param {BackendError} error - 처음 받은 401 오류
   * @returns {Promise<T>}
   */
  const retryWithNewToken = async <T>(
    path: string,
    options: Parameters<typeof request>[1],
    stale: StoredAuth,
    error: BackendError,
  ): Promise<T> => {
    const next =
      current && current.accessToken !== stale.accessToken
        ? current
        : await refresh();
    if (!next) throw error;
    try {
      return await request<T>(path, { ...options, token: next.accessToken });
    } catch (retryError) {
      if (isSessionExpired(retryError)) setAuth(null);
      throw retryError;
    }
  };

  /**
   * 인증이 필요한 요청.
   *   - 액세스 토큰 만료가 가까우면 먼저 새 토큰을 받는다.
   *   - 401이면 한 번만 새 토큰을 받아 다시 보낸다. 새 토큰을 못 받으면 로그아웃 상태로 전환한다.
   */
  const authorized = async <T>(
    path: string,
    options: Parameters<typeof request>[1] = {},
  ): Promise<T> => {
    let auth = current;
    if (auth?.expiresAt && auth.expiresAt - Date.now() < REFRESH_MARGIN_MS)
      auth = await refresh();
    try {
      return await request<T>(path, { ...options, token: auth?.accessToken });
    } catch (error) {
      if (!auth || !isSessionExpired(error)) throw error;
      return retryWithNewToken<T>(path, options, auth, error);
    }
  };

  /** 시스템 설정 요청. 403(본문 code 없음)은 forbidden으로 바꾼다. */
  const settingsRequest = async <T>(
    path: string,
    options: Parameters<typeof request>[1] = {},
  ) => {
    try {
      return await authorized<T>(path, options);
    } catch (error) {
      throw toForbidden(error);
    }
  };

  return {
    name: "spring",

    auth: {
      async signInWithPassword({ email, password }) {
        try {
          const auth = toStoredAuth(
            await request<TokenResponse>("/api/auth/login", {
              method: "POST",
              body: { email, password },
            }),
          );
          setAuth(auth);
          return { user: auth.user };
        } catch (error) {
          // 로그인 요청의 401은 "세션 만료"가 아니라 "계정 정보 불일치"다.
          if (
            error instanceof BackendError &&
            error.code === "session_expired"
          ) {
            throw new BackendError("invalid_credentials", error.message, error);
          }
          throw error;
        }
      },

      async signOut() {
        try {
          // 리프레시 토큰을 보내 서버에서 폐기한다. (액세스 토큰은 만료까지 짧게 남는다)
          if (current)
            await request<void>("/api/auth/logout", {
              method: "POST",
              token: current.accessToken,
              body: { refreshToken: current.refreshToken },
            });
        } finally {
          // 서버 요청이 실패해도 로컬 세션은 지운다.
          setAuth(null);
        }
      },

      onSessionChange(listener) {
        listeners.add(listener);
        // 다른 백엔드와 동일하게, 구독 직후 현재 세션을 비동기로 한 번 전달한다.
        queueMicrotask(() => listener(toSession(current)));
        return () => listeners.delete(listener);
      },

      async signUp(input) {
        await request<void>("/api/auth/signup", {
          method: "POST",
          body: input,
        });
      },

      changePassword: (input) =>
        authorized<void>("/api/auth/password", { method: "POST", body: input }),
    },

    profile: {
      async fetchById(userId) {
        const profile = await authorized<Profile>(
          `/api/profiles/${encodeURIComponent(userId)}`,
        );
        // 가입 승인·권한 변경으로 프로필이 토큰 클레임과 달라졌으면 새 토큰을 받아 권한을 맞춘다.
        if (
          current?.user.id === userId &&
          isClaimsStale(current.accessToken, profile)
        )
          await refresh().catch(() => null);
        return profile;
      },
    },

    academy: {
      async findByCode(code) {
        try {
          const result = await request<{ name: string }>(
            `/api/academies/lookup?code=${encodeURIComponent(code.trim())}`,
          );
          return result.name;
        } catch (error) {
          if (error instanceof BackendError && error.code === "not_found")
            return null;
          throw error;
        }
      },
      listClasses: () => authorized<ClassInfo[]>("/api/classes"),
      listStudents: () => authorized<StudentSummary[]>("/api/students"),
    },

    signups: {
      listPending: (type) =>
        settingsRequest<SignupRequest[]>(
          `/api/signup-requests?type=${encodeURIComponent(type)}`,
        ),
      approve: (id, classId) =>
        settingsRequest<void>(
          `/api/signup-requests/${encodeURIComponent(id)}/approve`,
          { method: "POST", body: { classId } },
        ),
      reject: (id, reason) =>
        settingsRequest<void>(
          `/api/signup-requests/${encodeURIComponent(id)}/reject`,
          { method: "POST", body: { reason } },
        ),
    },

    users: {
      listTeachers: () =>
        settingsRequest<UserSummary[]>("/api/users?role=teacher"),
      create: (input) =>
        settingsRequest<{ tempPassword: string }>("/api/users", {
          method: "POST",
          body: input,
        }),
      unlock: (profileId) =>
        settingsRequest<void>(
          `/api/users/${encodeURIComponent(profileId)}/unlock`,
          { method: "POST" },
        ),
      resetPassword: (profileId) =>
        settingsRequest<{ tempPassword: string }>(
          `/api/users/${encodeURIComponent(profileId)}/reset-password`,
          { method: "POST" },
        ),
    },

    notifications: {
      async getPrefs() {
        // 저장한 적이 없으면 204 (본문 없음)
        return (
          (await authorized<NotifyPrefs | undefined>(
            "/api/me/notification-preferences",
          )) ?? null
        );
      },
      savePrefs: (prefs) =>
        authorized<void>("/api/me/notification-preferences", {
          method: "PUT",
          body: prefs,
        }),
    },

    // 403(본문 code 없음)은 권한 부족으로 안내한다.
    systemSettings: {
      listGroups: () =>
        settingsRequest<SystemSettingGroup[]>("/api/system-settings/groups"),
      createGroup: (group) =>
        settingsRequest<void>("/api/system-settings/groups", {
          method: "POST",
          body: group,
        }),
      updateGroup: (id, patch) =>
        settingsRequest<void>(
          `/api/system-settings/groups/${encodeURIComponent(id)}`,
          { method: "PATCH", body: patch },
        ),
      deleteGroup: (id) =>
        settingsRequest<void>(
          `/api/system-settings/groups/${encodeURIComponent(id)}`,
          { method: "DELETE" },
        ),
      list: () => settingsRequest<SystemSetting[]>("/api/system-settings"),
      create: (input) =>
        settingsRequest<void>("/api/system-settings", {
          method: "POST",
          body: input,
        }),
      update: (key, input) =>
        settingsRequest<void>(
          `/api/system-settings/${encodeURIComponent(key)}`,
          { method: "PUT", body: input },
        ),
      updateValues: (changes) =>
        settingsRequest<void>("/api/system-settings", {
          method: "PATCH",
          body: { changes },
        }),
      remove: (key) =>
        settingsRequest<void>(
          `/api/system-settings/${encodeURIComponent(key)}`,
          { method: "DELETE" },
        ),
      listHistories: (query) => {
        const params = new URLSearchParams({
          page: String(query.page),
          size: String(query.pageSize),
        });
        if (query.date) params.set("date", query.date);
        if (query.groupId) params.set("groupId", query.groupId);
        if (query.key.trim()) params.set("key", query.key.trim());
        return settingsRequest<SystemSettingHistoryPage>(
          `/api/system-settings/histories?${params}`,
        );
      },
    },

    // 403(본문 code 없음)은 권한 부족으로 안내한다.
    examSheets: {
      list: (type) =>
        authorized<ExamSheetSummary[]>(
          `/api/answer-sheets?type=${encodeURIComponent(type)}`,
        ),
      get: (id) =>
        settingsRequest<ExamSheetDetail>(
          `/api/answer-sheets/${encodeURIComponent(id)}`,
        ),
      async save(input) {
        const { id, ...body } = input;
        const result = await settingsRequest<{ id: string }>(
          id
            ? `/api/answer-sheets/${encodeURIComponent(id)}`
            : "/api/answer-sheets",
          { method: id ? "PUT" : "POST", body },
        );
        return result.id;
      },
      publish: (id) =>
        settingsRequest<void>(
          `/api/answer-sheets/${encodeURIComponent(id)}/publish`,
          { method: "POST" },
        ),
      voidItem: (id, questionNo) =>
        settingsRequest<void>(
          `/api/answer-sheets/${encodeURIComponent(id)}/items/${questionNo}/void`,
          { method: "POST" },
        ),
      async copy(id) {
        const result = await settingsRequest<{ id: string }>(
          `/api/answer-sheets/${encodeURIComponent(id)}/copy`,
          { method: "POST" },
        );
        return result.id;
      },
      remove: (id) =>
        settingsRequest<void>(`/api/answer-sheets/${encodeURIComponent(id)}`, {
          method: "DELETE",
        }),
    },
  };
}
