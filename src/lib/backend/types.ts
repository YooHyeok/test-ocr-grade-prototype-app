/**
 * 백엔드 계약(인터페이스)과 도메인 타입.
 *
 * 계층 구조:
 *   화면 → TanStack Query 훅(hooks/queries, hooks/mutations: 캐싱·상태 관리)
 *        → api/*(백엔드 호출 진입점) → backend(이 계약의 구현체: supabase / spring / mock)
 *
 * 화면·훅·스토어는 이 파일의 타입만 사용하고, 특정 백엔드(Supabase 등)의 타입을 직접 쓰지 않는다.
 * 새 백엔드는 Backend 인터페이스를 구현해 lib/backend/index.ts에 등록한다.
 */
import type { JudgeRule } from "@shared/answer-judge.ts";
import type { BackendName } from "@/lib/app-config";

/** 주관식 판정 규칙 (일반·영어·수학·과학). 규칙 코드: supabase/functions/_shared/answer-judge.ts */
export type { JudgeRule };

/** 계정 권한 */
export type AppRole = "teacher" | "student";

/** 로그인 사용자 */
export type AuthUser = {
  id: string;
  email: string | null;
};

/** 로그인 세션 */
export type AuthSession = {
  user: AuthUser;
};

/**
 * 계정 상태.
 * active 사용 중 / pending 가입 승인 대기 / rejected 가입 거절 / locked 로그인 잠금(비밀번호 5회 실패)
 */
export type AccountStatus = "active" | "pending" | "rejected" | "locked";

/** 사용자 프로필 (권한, 이름, 소속 학원, 계정 상태) */
export type Profile = {
  id: string;
  role: AppRole;
  name: string;
  academyId: string | null;
  academyName: string | null;
  /** 관리자 여부 (소속 학원 관리 + 시스템 설정 화면 접근). 학원 권한(role)과 별개다. */
  isAdmin: boolean;
  /** 휴대폰 번호 (본인인증 없음, 입력값 그대로) */
  phone: string | null;
  /** 가입(계정 생성) 시각 (ISO) */
  joinedAt: string;
  /** 학생의 클래스 이름 (학생 명부 기준, 없으면 null) */
  className: string | null;
  status: AccountStatus;
  /** 가입이 거절됐을 때 사유 */
  rejectReason: string | null;
  /** 가입 신청한 학원 (승인 전 안내용) */
  requestedAcademyName: string | null;
  /** 임시 비밀번호로 만든 계정: 첫 로그인 때 비밀번호를 바꿔야 한다. */
  mustChangePassword: boolean;
};

/** 가입 유형 (승인하면 이 권한이 부여된다) */
export type SignupType = AppRole;

/** 회원가입 입력 */
export type SignUpInput = {
  type: SignupType;
  /** 학원 코드 (대소문자 무시) */
  joinCode: string;
  name: string;
  /** 학생만 (선생님은 빈 문자열) */
  grade: string;
  email: string;
  password: string;
  /** 휴대폰 번호 (선택, 010-0000-0000) */
  phone: string | null;
};

/** 승인을 기다리는 가입 신청 */
export type SignupRequest = {
  id: string;
  type: SignupType;
  name: string;
  grade: string;
  email: string;
  phone: string | null;
  /** 신청 시각 (ISO) */
  requestedAt: string;
};

/** 클래스 */
export type ClassInfo = {
  id: string;
  name: string;
  grade: string;
};

/** 학생 명부의 학생 */
export type StudentSummary = {
  id: string;
  name: string;
  grade: string;
  className: string | null;
  /** 명부 등록 시각 (ISO). 가입 승인한 학생은 승인 시각 */
  joinedAt: string;
  /** 로그인 계정 id (선생님이 대신 업로드하는 학생처럼 계정이 없으면 null) */
  profileId: string | null;
  /** 로그인 이메일 (계정이 없으면 null) */
  email: string | null;
  /** 계정 상태 (계정이 없으면 null) */
  status: AccountStatus | null;
};

/** 사용자 관리 목록의 계정 (선생님 탭) */
export type UserSummary = {
  id: string;
  name: string;
  email: string | null;
  role: AppRole;
  isAdmin: boolean;
  phone: string | null;
  status: AccountStatus;
  /** 계정 생성 시각 (ISO) */
  joinedAt: string;
  /** 임시 비밀번호를 아직 바꾸지 않았는지 */
  mustChangePassword: boolean;
};

/** 계정 직접 추가 (관리자: 선생님·학생, 선생님: 학생) */
export type CreateUserInput = {
  role: AppRole;
  name: string;
  email: string;
  /** 학생만 (선생님은 빈 문자열) */
  grade: string;
  /** 학생만 (필수) */
  classId: string | null;
  phone: string | null;
};

/** 알림 받는 방법 */
export type NotifyMethod = "email" | "push" | "sms" | "kakao";

/** 문자·카카오톡 받을 번호 */
export type NotifyPhone = {
  /** true면 프로필 휴대폰 번호로 받는다. */
  useVerified: boolean;
  /** 다른 번호로 받을 때 입력한 번호 */
  phone: string;
};

/** 학생의 알림 받는 방법 설정 (여러 개 선택) */
export type NotifyPrefs = {
  methods: NotifyMethod[];
  /** 알림 받을 이메일 */
  email: string;
  /** 이 기기에서 브라우저 알림을 허용했는지 */
  pushAllowed: boolean;
  sms: NotifyPhone;
  kakao: NotifyPhone;
};

/**
 * 시스템 설정 값 유형. 유형이 입력 모양을 정한다.
 * STR 텍스트 / NUM 숫자 / BOOL 토글(true·false) / RADIO·SEL 선택지 중 하나 / CHECK 선택지 중 여러 개(쉼표로 이음)
 */
export type SystemSettingType =
  "STR" | "TEXT" | "NUM" | "BOOL" | "RADIO" | "SEL" | "CHECK" | "CHIPS";

/** 열람 권한 (R: 열람만 가능, W: 수정 가능, H: 항목 숨김) */
export type SystemSettingAccess = "R" | "W" | "H";

/**
 * 시스템 설정 그룹. 코드는 영문 대문자 점 표기 계층이다. (WM → WM.MAIL_BATCH)
 * 최상위 그룹은 화면 탭, 하위 그룹은 탭 안의 구역이 된다.
 */
export type SystemSettingGroup = {
  id: string;
  name: string;
  description: string | null;
};

/** 시스템 설정 항목 (모든 학원에 공통 적용, 관리자 화면 "시스템 설정") */
export type SystemSetting = {
  id: string;
  /** 설정 키 = 소속 그룹 코드 + "." + 이름 (예: WM.MAIL_BATCH.ENABLED). 만든 뒤 바꿀 수 없다. */
  key: string;
  /** 최상위 그룹 코드 (예: WM) */
  groupId: string;
  /** 소속 하위 그룹 코드 (예: WM.MAIL_BATCH). 최상위 바로 아래면 null */
  subGroupId: string | null;
  name: string;
  description: string | null;
  type: SystemSettingType;
  value: string | null;
  /** 선택지 (RADIO·SEL·CHECK만 있고, 그 외 유형은 null) */
  options: string[] | null;
  access: SystemSettingAccess;
};

/** 시스템 설정 추가·수정 입력 */
export type SystemSettingInput = Omit<SystemSetting, "id">;

/** 시스템 설정 값 변경 */
export type SystemSettingChange = {
  key: string;
  value: string;
};

/** 시스템 설정 변경 유형 (I: 추가, U: 값 수정, D: 삭제) */
export type SystemSettingAction = "I" | "U" | "D";

/** 시스템 설정 변경 이력 */
export type SystemSettingHistory = {
  id: string;
  key: string | null;
  name: string | null;
  /** 최상위 그룹 코드 */
  groupId: string;
  groupName: string | null;
  action: SystemSettingAction;
  prevValue: string | null;
  nowValue: string | null;
  /** 변경 시각 (ISO) */
  changedAt: string | null;
  /** 변경자 이름 (시스템 변경은 "system") */
  changedBy: string | null;
};

/** 변경 이력 검색 조건 */
export type SystemSettingHistoryQuery = {
  /** 조회 일자 (한국 시간 YYYY-MM-DD). 없으면 전체 기간 */
  date: string | null;
  /** 최상위 그룹 코드. 없으면 전체 */
  groupId: string | null;
  /** 속성키 일부 (대소문자 무시) */
  key: string;
  /** 1부터 */
  page: number;
  pageSize: number;
};

/** 변경 이력 검색 결과 (최신순 한 페이지) */
export type SystemSettingHistoryPage = {
  items: SystemSettingHistory[];
  total: number;
};

/** 시험지 유형 */
export type SheetType = "subjective" | "objective";

/** 시험지 상태. 출제하면 학생에게 보이고 더 이상 고칠 수 없다. */
export type SheetStatus = "draft" | "published";

/** OCR 인식 영역 좌표 (시험지 원본 이미지 기준, px) */
export type SheetRegion = { x: number; y: number; w: number; h: number };

/** 시험지 양식 목록 항목 */
export type ExamSheetSummary = {
  id: string;
  type: SheetType;
  title: string;
  /** 시험 카테고리 (예: 중2 수학 · 일차방정식) */
  category: string;
  subject: string;
  status: SheetStatus;
  questionCount: number;
  /** 객관식 보기 수 (4 또는 5), 주관식은 null */
  choiceCount: number | null;
  /** 주관식 판정 규칙 (객관식은 general) */
  judgeRule: JudgeRule;
  /** ISO */
  updatedAt: string;
  /** 출제 시각 ISO, 작성 중이면 null */
  publishedAt: string | null;
};

/** 시험지 문항 */
export type ExamSheetItem = {
  /** 1부터 */
  questionNo: number;
  question: string;
  points: number;
  /** 주관식 기준 정답(첫 번째)과 허용 표기 */
  acceptedAnswers: string[];
  /** 객관식 보기 */
  choices: string[];
  /** 객관식 정답 보기 index (0부터, 여러 개 가능) */
  correctChoices: number[];
  region: SheetRegion | null;
  /** 채점 제외 (출제 후 잘못 낸 문항, 모두 정답 처리) */
  voided: boolean;
};

/** 시험지 양식 + 문항 (선생님만 조회) */
export type ExamSheetDetail = ExamSheetSummary & { items: ExamSheetItem[] };

/** 시험지 저장 입력. id가 null이면 새로 만든다. (작성 중에만, 문항 번호는 순서대로) */
export type ExamSheetInput = {
  id: string | null;
  type: SheetType;
  title: string;
  category: string;
  subject: string;
  choiceCount: number | null;
  judgeRule: JudgeRule;
  items: Omit<ExamSheetItem, "questionNo" | "voided">[];
};

/** 백엔드 공통 오류 코드. 각 구현체는 자기 오류를 이 코드로 바꿔서 던진다. */
export type BackendErrorCode =
  | "invalid_credentials"
  | "user_not_found"
  | "user_banned"
  | "session_expired"
  | "email_not_confirmed"
  | "invalid_email"
  | "rate_limited"
  | "not_found"
  | "forbidden"
  | "invalid_value"
  | "conflict"
  | "in_use"
  | "not_implemented"
  | "invalid_join_code"
  | "account_locked"
  | "unknown";

/** 백엔드 공통 오류 */
export class BackendError extends Error {
  readonly code: BackendErrorCode;
  /** 원래 오류 (구현체의 오류 객체, 디버깅용) */
  readonly cause: unknown;
  /** 로그인 실패(invalid_credentials) 뒤 잠기기까지 남은 시도 횟수. 모르거나 관리자면 null */
  readonly remainingAttempts: number | null;

  /**
   * @param {BackendErrorCode} code - 공통 오류 코드
   * @param {string} message - 개발자용 메시지
   * @param {unknown} [cause] - 원래 오류 (구현체의 오류 객체)
   * @param {{ remainingAttempts?: number | null }} [details] - 추가 정보
   */
  constructor(
    code: BackendErrorCode,
    message: string,
    cause?: unknown,
    details: { remainingAttempts?: number | null } = {},
  ) {
    super(message);
    this.name = "BackendError";
    this.code = code;
    this.cause = cause;
    this.remainingAttempts = details.remainingAttempts ?? null;
  }
}

/** 인증 기능 */
export interface AuthApi {
  /**
   * 이메일·비밀번호로 로그인하고 세션을 반환한다.
   * 비밀번호를 5회 연속 틀리면 잠긴다(관리자 제외): 틀리면 invalid_credentials(남은 시도 횟수 포함), 잠긴 계정은 account_locked.
   */
  signInWithPassword(input: {
    email: string;
    password: string;
  }): Promise<AuthSession>;
  /** 로그아웃한다. */
  signOut(): Promise<void>;
  /**
   * 세션 변화를 구독한다. 구독 직후 현재 세션(없으면 null)으로 한 번 호출된다.
   * @returns 구독 해제 함수
   */
  onSessionChange(listener: (session: AuthSession | null) => void): () => void;
  /**
   * 회원가입(가입 신청). 계정을 만들고 승인 대기 상태로 둔다. 로그인 상태로 바꾸지 않는다.
   * 학원 코드가 틀리면 invalid_join_code, 이미 가입한 이메일이면 conflict 오류.
   */
  signUp(input: SignUpInput): Promise<void>;
  /**
   * 현재 비밀번호를 확인한 뒤 새 비밀번호로 바꾼다. 현재 비밀번호가 틀리면 invalid_credentials.
   * 임시 비밀번호 계정은 바꾸면 '첫 로그인 변경 필요'가 풀린다.
   */
  changePassword(input: {
    currentPassword: string;
    newPassword: string;
  }): Promise<void>;
}

/** 학원 기능 (클래스·학생 명부) */
export interface AcademyApi {
  /** 학원 코드로 학원명을 찾는다. (로그인 전에도 호출) 없으면 null */
  findByCode(code: string): Promise<string | null>;
  /** 소속 학원의 클래스 (이름 순) */
  listClasses(): Promise<ClassInfo[]>;
  /** 소속 학원의 학생 명부 (최근 등록 순) */
  listStudents(): Promise<StudentSummary[]>;
}

/**
 * 가입 신청 기능. 학생 신청은 같은 학원 선생님·관리자, 선생님 신청은 같은 학원 관리자만 처리한다.
 * 권한이 없으면 forbidden, 이미 처리된 신청은 conflict, 클래스 미배정·사유 없음은 invalid_value 오류.
 */
export interface SignupApi {
  /** 승인을 기다리는 신청 (오래된 순) */
  listPending(type: SignupType): Promise<SignupRequest[]>;
  /** 승인한다. 학생은 클래스를 배정해 학생 명부에 추가한다. (선생님은 classId null) */
  approve(id: string, classId: string | null): Promise<void>;
  /** 사유와 함께 거절한다. */
  reject(id: string, reason: string): Promise<void>;
}

/**
 * 사용자 관리 기능 (계정 직접 추가·잠금 해제·비밀번호 재설정). 관리자는 같은 학원 선생님·학생, 선생님은 학생만.
 * 권한이 없으면 forbidden, 이미 가입한 이메일은 conflict, 입력 오류는 invalid_value.
 */
export interface UsersApi {
  /** 소속 학원 선생님 계정 (이름 순, 관리자용) */
  listTeachers(): Promise<UserSummary[]>;
  /** 계정을 만든다. 임시 비밀번호는 이 응답에서만 한 번 돌려준다. (첫 로그인 때 변경) */
  create(input: CreateUserInput): Promise<{ tempPassword: string }>;
  /** 로그인 잠금을 푼다. (실패 횟수 초기화) */
  unlock(profileId: string): Promise<void>;
  /**
   * 비밀번호를 잊은 사용자에게 새 임시 비밀번호를 발급한다. 이 응답에서만 한 번 돌려준다.
   * 잠금도 함께 풀고, 사용자는 다음 로그인 때 비밀번호를 바꾼다. 본인 계정은 forbidden.
   */
  resetPassword(profileId: string): Promise<{ tempPassword: string }>;
}

/** 알림 설정 기능 (본인 것만) */
export interface NotificationApi {
  /** 저장된 알림 설정. 저장한 적이 없으면 null */
  getPrefs(): Promise<NotifyPrefs | null>;
  savePrefs(prefs: NotifyPrefs): Promise<void>;
}

/** 프로필 기능 */
export interface ProfileApi {
  /** 사용자 id로 프로필을 조회한다. */
  fetchById(userId: string): Promise<Profile>;
}

/**
 * 시스템 설정 기능 (시스템 관리자 전용).
 * 관리자가 아니면 조회는 빈 목록, 변경은 forbidden(또는 not_found) 오류.
 * 허용되지 않는 값은 invalid_value, 중복 키·그룹은 conflict, 속성·하위 그룹이 남은 그룹 삭제는 in_use 오류.
 */
export interface SystemSettingsApi {
  /** 그룹 목록 (코드 순) */
  listGroups(): Promise<SystemSettingGroup[]>;
  /** 그룹을 추가한다. 하위 그룹은 상위 그룹이 있어야 한다. */
  createGroup(group: SystemSettingGroup): Promise<void>;
  /** 그룹 이름·설명을 바꾼다. (코드는 바꿀 수 없다) */
  updateGroup(
    id: string,
    patch: Pick<SystemSettingGroup, "name" | "description">,
  ): Promise<void>;
  /** 그룹을 삭제한다. 속성·하위 그룹이 남아 있으면 in_use 오류. */
  deleteGroup(id: string): Promise<void>;
  /** 설정 목록 (키 순) */
  list(): Promise<SystemSetting[]>;
  /** 설정을 추가한다. */
  create(input: SystemSettingInput): Promise<void>;
  /** 설정 내용을 바꾼다. (키·그룹은 바꿀 수 없다) */
  update(
    key: string,
    input: Pick<
      SystemSettingInput,
      "name" | "description" | "type" | "value" | "options" | "access"
    >,
  ): Promise<void>;
  /** 여러 설정의 값만 한 번에 바꾼다. */
  updateValues(changes: SystemSettingChange[]): Promise<void>;
  /** 설정을 삭제한다. */
  remove(key: string): Promise<void>;
  /** 변경 이력을 검색한다. (최신순) */
  listHistories(
    query: SystemSettingHistoryQuery,
  ): Promise<SystemSettingHistoryPage>;
}

/**
 * 시험지 양식 기능. 소속 학원 양식만 다룬다. 관리(저장·출제·채점 제외·복사·삭제)는 선생님만.
 * 작성 중 양식은 언제든 저장하고, 출제하면 학생에게 보이며 고칠 수 없다. (되돌릴 수 없음)
 * 선생님이 아니면 forbidden, 없는 양식은 not_found, 출제 조건 미충족·출제 후 수정은 conflict,
 * 입력 오류는 invalid_value, 채점 이력이 있는 양식 삭제는 in_use 오류.
 */
export interface ExamSheetsApi {
  /** 양식 목록 (최근 수정 순). 학생은 출제한 양식만 받는다. */
  list(type: SheetType): Promise<ExamSheetSummary[]>;
  /** 양식과 문항 (선생님) */
  get(id: string): Promise<ExamSheetDetail>;
  /** 작성 중 양식을 저장하고 id를 돌려준다. (빈 질문·정답도 저장 가능) */
  save(input: ExamSheetInput): Promise<string>;
  /** 출제한다. 모든 문항의 질문·정답이 있어야 한다. */
  publish(id: string): Promise<void>;
  /** 출제한 양식의 문항을 채점 제외한다. (모두 정답 처리, 이미 채점한 점수 재계산, 되돌릴 수 없음) */
  voidItem(id: string, questionNo: number): Promise<void>;
  /** 양식을 복사해 새 양식(작성 중)을 만들고 id를 돌려준다. */
  copy(id: string): Promise<string>;
  /** 작성 중 양식을 삭제한다. */
  remove(id: string): Promise<void>;
}

/** 백엔드 구현체가 지켜야 하는 계약 */
export interface Backend {
  readonly name: BackendName;
  readonly auth: AuthApi;
  readonly profile: ProfileApi;
  readonly academy: AcademyApi;
  readonly signups: SignupApi;
  readonly users: UsersApi;
  readonly notifications: NotificationApi;
  readonly systemSettings: SystemSettingsApi;
  readonly examSheets: ExamSheetsApi;
}
