/**
 * mock 백엔드의 계정 저장소: 데모 계정, 가입 신청, 학생 명부, 알림 설정 (브라우저 저장소).
 * 규칙은 Supabase 마이그레이션(…_signup_requests.sql)과 같다.
 *   - 가입 신청은 승인 전까지 학원이 없는 학생 계정으로 남는다.
 *   - 학생 신청은 같은 학원 선생님·관리자, 선생님 신청은 같은 학원 관리자만 처리한다.
 *   - 학생 승인은 클래스 필수, 승인하면 학생 명부에 추가한다.
 *   - 계정 직접 추가·잠금 해제·비밀번호 재설정·로그인 잠금은 서버 함수와 같은 규칙(@shared/account-rules)을 쓴다.
 */
import {
  checkCanManage,
  checkCanResetPassword,
  generateTempPassword,
  remainingAttempts,
  validateCreateAccount,
} from "@shared/account-rules.ts";
import {
  BackendError,
  type AppRole,
  type ClassInfo,
  type CreateUserInput,
  type NotifyPrefs,
  type Profile,
  type SignupRequest,
  type SignUpInput,
  type SignupType,
  type StudentSummary,
  type UserSummary,
} from "../types";

/** 저장하는 계정 (비밀번호는 데모용 평문) */
type MockAccount = {
  email: string;
  password: string;
  id: string;
  role: AppRole;
  name: string;
  academyId: string | null;
  isAdmin: boolean;
  phone: string | null;
  joinedAt: string;
  mustChangePassword: boolean;
  lockedAt: string | null;
  /** 비밀번호 연속 실패 횟수 (예전 저장 상태에는 없을 수 있음) */
  failedCount?: number;
  signup: {
    id: string;
    academyId: string;
    type: SignupType;
    grade: string;
    status: "pending" | "approved" | "rejected";
    rejectReason: string | null;
    requestedAt: string;
  } | null;
};

/** 학생 명부 */
type MockStudent = {
  id: string;
  profileId: string | null;
  academyId: string;
  name: string;
  grade: string;
  classId: string | null;
  joinedAt: string;
};

type MockState = {
  accounts: MockAccount[];
  students: MockStudent[];
  prefs: Record<string, NotifyPrefs>;
};

const STORAGE_KEY = "mock-accounts-v1";
const DEMO_PASSWORD = "demo1234";

export const MOCK_ACADEMIES = [
  { id: "mock-academy", name: "라온 학원", code: "RAON" },
  { id: "mock-academy-2", name: "브릿지 학원", code: "BRIDGE" },
];

export const MOCK_CLASSES: (ClassInfo & { academyId: string })[] = [
  {
    id: "mock-class-1",
    academyId: "mock-academy",
    name: "고1 영어 A",
    grade: "고1",
  },
  {
    id: "mock-class-2",
    academyId: "mock-academy",
    name: "고2 과학",
    grade: "고2",
  },
  {
    id: "mock-class-3",
    academyId: "mock-academy",
    name: "중3 수학 심화",
    grade: "중3",
  },
];

/**
 * 데모 계정 하나를 만든다.
 * @param {Partial<MockAccount> & Pick<MockAccount, "id" | "email" | "name">} fields - 다른 값
 * @returns {MockAccount}
 */
function account(
  fields: Partial<MockAccount> & Pick<MockAccount, "id" | "email" | "name">,
): MockAccount {
  return {
    password: DEMO_PASSWORD,
    role: "student",
    academyId: null,
    isAdmin: false,
    phone: null,
    joinedAt: "2026-03-02T00:00:00.000Z",
    mustChangePassword: false,
    lockedAt: null,
    signup: null,
    ...fields,
  };
}

/**
 * 승인 대기 중인 가입 신청 계정을 만든다.
 * @param {string} id - 계정 id
 * @param {string} email - 이메일
 * @param {string} name - 이름
 * @param {SignupType} type - 가입 유형
 * @param {string} grade - 학년 (학생)
 * @param {string} requestedAt - 신청 시각 (ISO)
 * @returns {MockAccount}
 */
function pending(
  id: string,
  email: string,
  name: string,
  type: SignupType,
  grade: string,
  requestedAt: string,
): MockAccount {
  return account({
    id,
    email,
    name,
    phone: "010-2345-6789",
    joinedAt: requestedAt,
    signup: {
      id: `signup-${id}`,
      academyId: "mock-academy",
      type,
      grade,
      status: "pending",
      rejectReason: null,
      requestedAt,
    },
  });
}

/**
 * 처음 상태: 선생님(관리자)·학생 데모 계정, 학생 명부, 승인 대기 신청.
 * @returns {MockState}
 */
function seedState(): MockState {
  return {
    accounts: [
      account({
        id: "mock-teacher",
        email: "teacher@demo.com",
        name: "전선생",
        role: "teacher",
        academyId: "mock-academy",
        isAdmin: true,
        phone: "010-9876-5432",
        joinedAt: "2025-12-15T00:00:00.000Z",
      }),
      account({
        id: "mock-student",
        email: "student@demo.com",
        name: "김학생",
        academyId: "mock-academy",
        phone: "010-1234-5678",
      }),
      pending(
        "mock-pending-1",
        "seoyeon@student.kr",
        "이서연",
        "student",
        "중3",
        "2026-11-20T09:42:00.000Z",
      ),
      pending(
        "mock-pending-2",
        "minjun@student.kr",
        "최민준",
        "student",
        "고1",
        "2026-11-21T00:15:00.000Z",
      ),
      pending(
        "mock-pending-3",
        "haeun@student.kr",
        "정하은",
        "student",
        "고2",
        "2026-11-21T01:03:00.000Z",
      ),
      pending(
        "mock-pending-4",
        "park@teacher.kr",
        "박선생",
        "teacher",
        "",
        "2026-11-22T02:30:00.000Z",
      ),
    ],
    students: [
      ["유재혁", "고2", "mock-class-2", "2026-03-02"],
      ["허재녕", "고2", "mock-class-2", "2026-03-02"],
      ["박지효", "중3", "mock-class-3", "2026-03-09"],
      ["황진미", "중3", "mock-class-3", "2026-03-09"],
      ["김의수", "고1", "mock-class-1", "2026-04-06"],
    ]
      .map(([name, grade, classId, date], index): MockStudent => ({
        id: `mock-roster-${index + 1}`,
        profileId: null,
        academyId: "mock-academy",
        name,
        grade,
        classId,
        joinedAt: `${date}T00:00:00.000Z`,
      }))
      .concat({
        id: "mock-roster-student",
        profileId: "mock-student",
        academyId: "mock-academy",
        name: "김학생",
        grade: "고2",
        classId: "mock-class-2",
        joinedAt: "2026-03-02T00:00:00.000Z",
      }),
    prefs: {},
  };
}

/**
 * 저장된 상태를 읽는다. 없거나 읽지 못하면 처음 상태.
 * @returns {MockState}
 */
function readState(): MockState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as MockState;
  } catch {
    // 저장소를 쓸 수 없으면 처음 상태로 시작한다.
  }
  return seedState();
}

/** 데모 계정 안내 (로그인 화면) */
export const DEMO_ACCOUNTS = seedState()
  .accounts.filter((item) => item.signup === null)
  .map((item) => ({
    email: item.email,
    password: item.password,
    role: item.role,
  }));

/**
 * mock 계정 저장소를 만든다.
 * @returns {object} 계정 기능 모음
 */
export function createMockAccounts() {
  let state = readState();
  const save = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // 저장소를 쓸 수 없으면 새로고침 시 처음 상태로 돌아간다.
    }
  };
  const byId = (id: string | undefined) =>
    state.accounts.find((item) => item.id === id);
  const academyName = (id: string | null | undefined) =>
    MOCK_ACADEMIES.find((item) => item.id === id)?.name ?? null;
  const className = (id: string | null) =>
    MOCK_CLASSES.find((item) => item.id === id)?.name ?? null;

  /**
   * 저장한 계정을 프로필로 바꾼다. 상태는 잠금 → 학원 없음(대기·거절) → 사용 중 순으로 정한다.
   * @param {MockAccount} item - 계정
   * @returns {Profile}
   */
  const statusOf = (item: MockAccount): Profile["status"] => {
    if (item.lockedAt) return "locked";
    if (!item.academyId)
      return item.signup?.status === "rejected" ? "rejected" : "pending";
    return "active";
  };
  const toProfile = (item: MockAccount): Profile => {
    const status = statusOf(item);
    const roster = state.students.find(
      (student) => student.profileId === item.id,
    );
    return {
      id: item.id,
      role: item.role,
      name: item.name,
      academyId: item.academyId,
      academyName: academyName(item.academyId),
      isAdmin: item.isAdmin,
      phone: item.phone,
      joinedAt: item.joinedAt,
      className: roster ? className(roster.classId) : null,
      status,
      rejectReason: item.signup?.rejectReason ?? null,
      requestedAcademyName: academyName(item.signup?.academyId),
      mustChangePassword: item.mustChangePassword,
    };
  };

  /**
   * 처리할 수 있는 가입 신청을 찾는다. (권한·상태 검사는 DB 함수 lock_signup_request와 같다)
   * @param {Profile | null} user - 로그인 사용자
   * @param {string} id - 신청 id
   * @returns {MockAccount}
   */
  const lockSignup = (user: Profile | null, id: string) => {
    const target = state.accounts.find((item) => item.signup?.id === id);
    if (
      !user ||
      user.status !== "active" ||
      !target?.signup ||
      target.signup.academyId !== user.academyId
    )
      throw new BackendError("not_found", "가입 신청을 찾을 수 없습니다.");
    if (target.signup.type === "teacher" && !user.isAdmin)
      throw new BackendError(
        "forbidden",
        "선생님 가입은 관리자만 처리할 수 있습니다.",
      );
    if (target.signup.type === "student" && user.role !== "teacher")
      throw new BackendError(
        "forbidden",
        "학생 가입은 선생님만 처리할 수 있습니다.",
      );
    if (target.signup.status !== "pending")
      throw new BackendError("conflict", "이미 처리된 가입 신청입니다.");
    return target;
  };

  return {
    /**
     * 이메일·비밀번호로 계정을 찾는다.
     * @param {string} email - 이메일
     * @param {string} password - 비밀번호
     * @returns {MockAccount}
     */
    verify(email: string, password: string) {
      const item = state.accounts.find(
        (candidate) => candidate.email === email.trim().toLowerCase(),
      );
      if (item?.lockedAt && !item.isAdmin)
        throw new BackendError("account_locked", "로그인 잠금 계정입니다.");
      if (!item || item.password !== password) {
        // 비밀번호를 5회 연속 틀리면 잠근다. (관리자 제외, 없는 계정은 남은 횟수를 알리지 않는다)
        if (!item)
          throw new BackendError(
            "invalid_credentials",
            "계정 정보가 일치하지 않습니다.",
          );
        item.failedCount = (item.failedCount ?? 0) + 1;
        const left = remainingAttempts(item.failedCount, item.isAdmin);
        if (left === 0) item.lockedAt = new Date().toISOString();
        save();
        if (left === 0)
          throw new BackendError(
            "account_locked",
            "비밀번호를 5회 틀려 잠겼습니다.",
          );
        throw new BackendError(
          "invalid_credentials",
          "계정 정보가 일치하지 않습니다.",
          undefined,
          { remainingAttempts: left },
        );
      }
      if (item.failedCount) {
        item.failedCount = 0;
        save();
      }
      return item;
    },

    /**
     * 프로필을 조회한다.
     * @param {string} id - 계정 id
     * @returns {Profile | null}
     */
    profile(id: string | undefined) {
      const item = byId(id);
      return item ? toProfile(item) : null;
    },

    /**
     * 가입 신청: 학원 없는 학생 계정 + 대기 신청을 만든다.
     * @param {SignUpInput} input - 가입 정보
     * @returns {void}
     */
    signUp(input: SignUpInput) {
      const academy = MOCK_ACADEMIES.find(
        (item) => item.code === input.joinCode.trim().toUpperCase(),
      );
      if (!academy)
        throw new BackendError(
          "invalid_join_code",
          "학원 코드를 찾을 수 없습니다.",
        );
      const email = input.email.trim().toLowerCase();
      if (state.accounts.some((item) => item.email === email))
        throw new BackendError("conflict", "이미 가입한 이메일입니다.");
      const id = `mock-user-${Date.now()}`;
      const now = new Date().toISOString();
      state.accounts.push(
        account({
          id,
          email,
          password: input.password,
          name: input.name.trim(),
          phone: input.phone,
          joinedAt: now,
          signup: {
            id: `signup-${id}`,
            academyId: academy.id,
            type: input.type,
            grade: input.type === "student" ? input.grade : "",
            status: "pending",
            rejectReason: null,
            requestedAt: now,
          },
        }),
      );
      save();
    },

    /**
     * 비밀번호를 바꾼다. (현재 비밀번호 확인)
     * @param {string} id - 계정 id
     * @param {string} current - 현재 비밀번호
     * @param {string} next - 새 비밀번호
     * @returns {void}
     */
    changePassword(id: string | undefined, current: string, next: string) {
      const item = byId(id);
      if (!item)
        throw new BackendError("session_expired", "로그인이 필요합니다.");
      if (item.password !== current)
        throw new BackendError(
          "invalid_credentials",
          "현재 비밀번호가 맞지 않습니다.",
        );
      item.password = next;
      item.mustChangePassword = false;
      save();
    },

    findAcademy(code: string) {
      return (
        MOCK_ACADEMIES.find((item) => item.code === code.trim().toUpperCase())
          ?.name ?? null
      );
    },

    listClasses(user: Profile | null): ClassInfo[] {
      if (user?.status !== "active") return [];
      return MOCK_CLASSES.filter((item) => item.academyId === user.academyId)
        .map(({ id, name, grade }) => ({ id, name, grade }))
        .sort((a, b) => a.name.localeCompare(b.name, "ko"));
    },

    listStudents(user: Profile | null): StudentSummary[] {
      if (user?.status !== "active" || user.role !== "teacher") return [];
      return state.students
        .filter((item) => item.academyId === user.academyId)
        .map((item) => {
          const owner = byId(item.profileId ?? undefined);
          return {
            id: item.id,
            name: item.name,
            grade: item.grade,
            className: className(item.classId),
            joinedAt: item.joinedAt,
            profileId: owner?.id ?? null,
            email: owner?.email ?? null,
            status: owner ? statusOf(owner) : null,
          };
        })
        .sort((a, b) => b.joinedAt.localeCompare(a.joinedAt));
    },

    listTeachers(user: Profile | null): UserSummary[] {
      if (user?.status !== "active" || !user.isAdmin) return [];
      return state.accounts
        .filter(
          (item) =>
            item.role === "teacher" && item.academyId === user.academyId,
        )
        .map((item) => ({
          id: item.id,
          name: item.name,
          email: item.email,
          role: item.role,
          isAdmin: item.isAdmin,
          phone: item.phone,
          status: statusOf(item),
          joinedAt: item.joinedAt,
          mustChangePassword: item.mustChangePassword,
        }))
        .sort((a, b) => a.name.localeCompare(b.name, "ko"));
    },

    /**
     * 계정을 직접 만든다. (임시 비밀번호, 첫 로그인 때 변경)
     * @param {Profile} user - 요청한 사람
     * @param {CreateUserInput} input - 계정 정보
     * @returns {{ tempPassword: string }}
     */
    createUser(user: Profile, input: CreateUserInput) {
      const problem =
        validateCreateAccount(input) ??
        checkCanManage(
          {
            role: user.role,
            isAdmin: user.isAdmin,
            academyId: user.status === "active" ? user.academyId : null,
            locked: user.status === "locked",
          },
          input.role,
        );
      if (problem) throw new BackendError(problem.code, problem.message);
      if (
        input.role === "student" &&
        !MOCK_CLASSES.some(
          (item) =>
            item.id === input.classId && item.academyId === user.academyId,
        )
      )
        throw new BackendError("invalid_value", "배정할 수 없는 클래스입니다.");
      const email = input.email.trim().toLowerCase();
      if (state.accounts.some((item) => item.email === email))
        throw new BackendError("conflict", "이미 가입한 이메일입니다.");
      const tempPassword = generateTempPassword((max) =>
        Math.floor(Math.random() * max),
      );
      const id = `mock-user-${Date.now()}`;
      const now = new Date().toISOString();
      state.accounts.push(
        account({
          id,
          email,
          password: tempPassword,
          name: input.name.trim(),
          role: input.role,
          academyId: user.academyId,
          phone: input.phone,
          joinedAt: now,
          mustChangePassword: true,
        }),
      );
      if (input.role === "student")
        state.students.push({
          id: `mock-roster-${id}`,
          profileId: id,
          academyId: user.academyId!,
          name: input.name.trim(),
          grade: input.grade,
          classId: input.classId,
          joinedAt: now,
        });
      save();
      return { tempPassword };
    },

    /**
     * 로그인 잠금을 푼다.
     * @param {Profile} user - 요청한 사람
     * @param {string} profileId - 대상 계정 id
     * @returns {void}
     */
    unlock(user: Profile, profileId: string) {
      const target = byId(profileId);
      if (!target || target.academyId !== user.academyId)
        throw new BackendError("not_found", "계정을 찾을 수 없습니다.");
      const problem = checkCanManage(
        {
          role: user.role,
          isAdmin: user.isAdmin,
          academyId: user.status === "active" ? user.academyId : null,
          locked: user.status === "locked",
        },
        target.role,
      );
      if (problem) throw new BackendError(problem.code, problem.message);
      target.lockedAt = null;
      target.failedCount = 0;
      save();
    },

    /**
     * 비밀번호를 잊은 사용자에게 새 임시 비밀번호를 발급한다. 잠금도 풀고, 다음 로그인 때 바꾸게 한다.
     * @param {Profile} user - 요청한 사람
     * @param {string} profileId - 대상 계정 id
     * @returns {{ tempPassword: string }}
     */
    resetPassword(user: Profile, profileId: string) {
      const target = byId(profileId);
      if (!target || target.academyId !== user.academyId)
        throw new BackendError("not_found", "계정을 찾을 수 없습니다.");
      const problem = checkCanResetPassword(
        {
          role: user.role,
          isAdmin: user.isAdmin,
          academyId: user.status === "active" ? user.academyId : null,
          locked: user.status === "locked",
        },
        target.role,
        target.id === user.id,
      );
      if (problem) throw new BackendError(problem.code, problem.message);
      const tempPassword = generateTempPassword((max) =>
        Math.floor(Math.random() * max),
      );
      target.password = tempPassword;
      target.mustChangePassword = true;
      target.lockedAt = null;
      target.failedCount = 0;
      save();
      return { tempPassword };
    },

    listPending(user: Profile | null, type: SignupType): SignupRequest[] {
      if (user?.status !== "active") return [];
      if (type === "student" ? user.role !== "teacher" : !user.isAdmin)
        return [];
      return state.accounts
        .filter(
          (item) =>
            item.signup?.status === "pending" &&
            item.signup.type === type &&
            item.signup.academyId === user.academyId,
        )
        .map((item) => ({
          id: item.signup!.id,
          type,
          name: item.name,
          grade: item.signup!.grade,
          email: item.email,
          phone: item.phone,
          requestedAt: item.signup!.requestedAt,
        }))
        .sort((a, b) => a.requestedAt.localeCompare(b.requestedAt));
    },

    approve(user: Profile | null, id: string, classId: string | null) {
      const target = lockSignup(user, id);
      const signup = target.signup!;
      if (signup.type === "student") {
        if (!classId)
          throw new BackendError("invalid_value", "클래스를 배정해주세요.");
        if (
          !MOCK_CLASSES.some(
            (item) =>
              item.id === classId && item.academyId === signup.academyId,
          )
        )
          throw new BackendError(
            "invalid_value",
            "배정할 수 없는 클래스입니다.",
          );
        state.students.push({
          id: `mock-roster-${target.id}`,
          profileId: target.id,
          academyId: signup.academyId,
          name: target.name,
          grade: signup.grade,
          classId,
          joinedAt: new Date().toISOString(),
        });
      }
      target.academyId = signup.academyId;
      target.role = signup.type;
      signup.status = "approved";
      save();
    },

    reject(user: Profile | null, id: string, reason: string) {
      const target = lockSignup(user, id);
      if (!reason.trim())
        throw new BackendError("invalid_value", "거절 사유를 입력해주세요.");
      target.signup!.status = "rejected";
      target.signup!.rejectReason = reason.trim();
      save();
    },

    getPrefs(id: string | undefined) {
      return id ? (state.prefs[id] ?? null) : null;
    },

    savePrefs(id: string | undefined, prefs: NotifyPrefs) {
      if (!id)
        throw new BackendError("session_expired", "로그인이 필요합니다.");
      state.prefs[id] = prefs;
      save();
    },

    /** 테스트용: 처음 상태로 되돌린다. */
    reset() {
      state = seedState();
      save();
    },
  };
}
