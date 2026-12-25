import { BackendError, type AuthSession, type Backend } from "../types";
import { createMockAccounts } from "./accounts";
import { createMockExamSheets } from "./exam-sheets";
import { createMockSystemSettings } from "./system-settings";

/** 개발·시연용 데모 계정 안내 (로그인 화면) */
export { DEMO_ACCOUNTS } from "./accounts";

const STORAGE_KEY = "mock-auth-session";

/**
 * 저장된 데모 세션을 읽는다.
 * @returns {AuthSession | null}
 */
function readSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  } catch {
    return null;
  }
}

/**
 * 데모 세션을 저장하거나(null이면) 지운다.
 * @param {AuthSession | null} session - 세션
 * @returns {void}
 */
function writeSession(session: AuthSession | null) {
  try {
    if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // 저장소를 쓸 수 없으면 새로고침 시 로그아웃된다.
  }
}

/**
 * 네트워크 없이 동작하는 데모 백엔드를 만든다. (데이터는 브라우저에만 저장)
 * @returns {Backend}
 */
export function createMockBackend(): Backend {
  const listeners = new Set<(session: AuthSession | null) => void>();
  let current = readSession();

  const setSession = (session: AuthSession | null) => {
    current = session;
    writeSession(session);
    listeners.forEach((listener) => listener(session));
  };

  const accounts = createMockAccounts();
  /** 로그인한 계정의 프로필 */
  const currentProfile = () => accounts.profile(current?.user.id);
  /** 로그인한 사용자 (없으면 session_expired) */
  const requireUser = () => {
    const user = currentProfile();
    if (!user)
      throw new BackendError("session_expired", "로그인이 필요합니다.");
    return user;
  };

  return {
    name: "mock",

    auth: {
      async signInWithPassword({ email, password }) {
        const account = accounts.verify(email, password);
        const session: AuthSession = {
          user: { id: account.id, email: account.email },
        };
        setSession(session);
        return session;
      },

      async signOut() {
        setSession(null);
      },

      onSessionChange(listener) {
        listeners.add(listener);
        queueMicrotask(() => listener(current));
        return () => listeners.delete(listener);
      },

      async signUp(input) {
        accounts.signUp(input);
      },

      async changePassword({ currentPassword, newPassword }) {
        accounts.changePassword(current?.user.id, currentPassword, newPassword);
      },
    },

    profile: {
      async fetchById(userId) {
        const profile = accounts.profile(userId);
        if (!profile)
          throw new BackendError(
            "not_found",
            "데모 프로필을 찾을 수 없습니다.",
          );
        return profile;
      },
    },

    academy: {
      async findByCode(code) {
        return accounts.findAcademy(code);
      },
      async listClasses() {
        return accounts.listClasses(currentProfile());
      },
      async listStudents() {
        return accounts.listStudents(currentProfile());
      },
    },

    signups: {
      async listPending(type) {
        return accounts.listPending(currentProfile(), type);
      },
      async approve(id, classId) {
        accounts.approve(requireUser(), id, classId);
      },
      async reject(id, reason) {
        accounts.reject(requireUser(), id, reason);
      },
    },

    users: {
      async listTeachers() {
        return accounts.listTeachers(currentProfile());
      },
      async create(input) {
        return accounts.createUser(requireUser(), input);
      },
      async unlock(profileId) {
        accounts.unlock(requireUser(), profileId);
      },
      async resetPassword(profileId) {
        return accounts.resetPassword(requireUser(), profileId);
      },
    },

    notifications: {
      async getPrefs() {
        return accounts.getPrefs(requireUser().id);
      },
      async savePrefs(prefs) {
        accounts.savePrefs(requireUser().id, prefs);
      },
    },

    systemSettings: createMockSystemSettings(currentProfile),

    examSheets: createMockExamSheets(currentProfile),
  };
}
