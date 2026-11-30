import type { AppConfig } from "@/lib/app-config";
import {
  BackendError,
  type AuthSession,
  type Backend,
  type ClassInfo,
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

/** 로그인 응답 (POST /api/auth/login) */
type LoginResponse = {
  accessToken: string;
  user: { id: string; email: string | null };
};

/** 브라우저에 저장하는 로그인 정보 */
type StoredAuth = LoginResponse;

const STORAGE_KEY = "spring-auth";

/**
 * 저장된 로그인 정보를 읽는다.
 * @returns {StoredAuth | null}
 */
function readStoredAuth(): StoredAuth | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredAuth) : null;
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

  const toSession = (auth: StoredAuth | null): AuthSession | null =>
    auth ? { user: auth.user } : null;

  const setAuth = (auth: StoredAuth | null) => {
    current = auth;
    writeStoredAuth(auth);
    listeners.forEach((listener) => listener(toSession(auth)));
  };

  /** 인증이 필요한 요청. 토큰이 만료(401)되면 로그아웃 상태로 전환한다. */
  const authorized = async <T>(
    path: string,
    options: Parameters<typeof request>[1] = {},
  ) => {
    try {
      return await request<T>(path, {
        ...options,
        token: current?.accessToken,
      });
    } catch (error) {
      if (error instanceof BackendError && error.code === "session_expired")
        setAuth(null);
      throw error;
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
          const auth = await request<LoginResponse>("/api/auth/login", {
            method: "POST",
            body: { email, password },
          });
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
          if (current)
            await request<void>("/api/auth/logout", {
              method: "POST",
              token: current.accessToken,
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
      fetchById(userId) {
        return authorized<Profile>(
          `/api/profiles/${encodeURIComponent(userId)}`,
        );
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
  };
}
