/** 화면 모드. 선생님(관리자) 모드와 학생 모드로 메뉴와 화면이 나뉜다. */
export type Mode = "teacher" | "student";

/** TanStack Query mutation 훅에 넘기는 공통 콜백 */
export type MutationCallbacks = {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
  onSettled?: () => void;
};

/** 채점 상태 */
export type GradingStatus = "채점 완료" | "검토 필요";

/** 채점 관리 기록 */
export type GradingRecord = {
  date: string;
  student: string;
  grade: string;
  academy: string;
  className: string;
  category: string;
  paper: string;
  score: number;
  status: GradingStatus;
};

/** 학생 목록 카드 */
export type Student = {
  /** 학생 명부 id */
  id?: string;
  name: string;
  className: string;
  needsReview: boolean;
  /** 가입 승인으로 막 추가된 학생 (신규 가입 배지) */
  isNew?: boolean;
  /** 카드 아래 안내 문구. 없으면 채점 상태를 보여준다. */
  note?: string;
  /** 로그인 계정 id (계정이 없으면 null) */
  profileId?: string | null;
  /** 로그인 아이디 (이메일, 계정이 없으면 null) */
  email?: string | null;
  /** 계정 상태 (null: 계정 없음, undefined: 표시 안 함) */
  status?: import("@/lib/backend/types").AccountStatus | null;
};

/** 시험지 양식 타입은 백엔드 계약(lib/backend/types)에 있다. */
export type {
  ExamSheetSummary as ExamSheet,
  SheetRegion as Region,
  SheetStatus,
  SheetType,
} from "@/lib/backend/types";

/** 주관식 문항 (화면 편집용) */
export type SubjectiveQuestion = {
  /** 화면 key (저장 시에는 순서대로 문항 번호를 매긴다) */
  id: string;
  question: string;
  /** 기준 정답 */
  answer: string;
  /** 허용 표기 (쉼표로 구분) */
  aliases: string;
  points: number;
  region: import("@/lib/backend/types").SheetRegion;
  /** 채점 제외 (출제 후) */
  voided: boolean;
};

/** 객관식 문항 (화면 편집용) */
export type ObjectiveQuestion = {
  /** 화면 key */
  id: string;
  question: string;
  choices: string[];
  /** 정답 보기 index (0부터, 여러 개 가능) */
  answers: number[];
  points: number;
  /** 채점 제외 (출제 후) */
  voided: boolean;
};

/** 학생이 올린 시험지 상태 */
export type PaperStatus = "업로드 완료" | "채점 완료";

/** 학생 시험지 이력 */
export type MyPaper = {
  id: number;
  title: string;
  category: string;
  uploaded: string;
  /** YYYY-MM-DD */
  date: string;
  status: PaperStatus;
  score?: number;
};

/** 시험 카테고리 그룹 */
export type CategoryGroup = {
  /** 과목 (예: 과학) */
  title: string;
  /** 단원 (예: 산화 환원) */
  units: string[];
};

/** 클래스별 담당 선생님 */
export type TeacherAssignment = {
  id: number;
  category: string;
  className: string;
  teacher: string;
  role: "주 담당" | "보조";
};

/** 가입 신청·알림 설정 타입은 백엔드 계약(lib/backend/types)에 있다. */
export type {
  NotifyMethod,
  NotifyPhone,
  NotifyPrefs,
  SignupRequest,
  SignupType,
} from "@/lib/backend/types";
