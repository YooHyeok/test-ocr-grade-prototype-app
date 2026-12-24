/**
 * Supabase 연동 전까지 화면에서 사용하는 임시 데이터.
 * 기획 프로토타입(public/prototype/app.js)의 예시 데이터를 그대로 옮겼다.
 */
import type { ClassInfo, TeacherSchedule } from "@/lib/counsel";
import type {
  CategoryGroup,
  GradingRecord,
  MyPaper,
  Student,
  TeacherAssignment,
} from "@/type";

export const DASHBOARD_SUMMARY = {
  completedToday: 24,
  needsReview: 2,
  trend: "+18%",
};

/** 이번 주 요일별 채점 건수 (완료 / 검토 필요) */
export const WEEKLY_GRADING: {
  day: string;
  completed: number;
  review: number;
}[] = [
  { day: "월", completed: 18, review: 2 },
  { day: "화", completed: 22, review: 4 },
  { day: "수", completed: 15, review: 1 },
  { day: "목", completed: 27, review: 3 },
  { day: "금", completed: 21, review: 2 },
  { day: "토", completed: 9, review: 1 },
  { day: "일", completed: 24, review: 3 },
];

/** 클래스별 이번 달 평균 점수 */
export const CLASS_AVERAGES: {
  className: string;
  average: number;
  papers: number;
}[] = [
  { className: "고2 과학", average: 84, papers: 46 },
  { className: "중3 수학 심화", average: 79, papers: 38 },
  { className: "고1 영어 A", average: 88, papers: 41 },
  { className: "고1 영어 B", average: 72, papers: 29 },
];

export const GRADING_RECORDS: GradingRecord[] = [
  {
    date: "06.01 16:42",
    student: "유재혁",
    grade: "고2",
    academy: "라온 학원",
    className: "고2 과학",
    category: "과학 · 산화 환원",
    paper: "산화 환원 미니테스트",
    score: 90,
    status: "채점 완료",
  },
  {
    date: "06.01 16:31",
    student: "허재녕",
    grade: "고2",
    academy: "라온 학원",
    className: "고2 과학",
    category: "과학 · 산화 환원",
    paper: "산화 환원 미니테스트",
    score: 70,
    status: "검토 필요",
  },
  {
    date: "06.01 15:58",
    student: "박지효",
    grade: "중3",
    academy: "라온 학원",
    className: "중3 수학 심화",
    category: "중3 수학 · 일차방정식",
    paper: "일차방정식 단답 점검",
    score: 100,
    status: "채점 완료",
  },
  {
    date: "06.01 15:44",
    student: "황진미",
    grade: "중3",
    academy: "브릿지 학원",
    className: "중3 수학 심화",
    category: "중3 수학 · 일차방정식",
    paper: "일차방정식 단답 점검",
    score: 75,
    status: "검토 필요",
  },
  {
    date: "05.31 19:20",
    student: "김의수",
    grade: "고1",
    academy: "라온 학원",
    className: "고1 영어 A",
    category: "고1 영어 · 단어",
    paper: "영어 단어 주간 테스트",
    score: 87,
    status: "채점 완료",
  },
];

/** 채점 기록에서 학생을 중복 없이 추린다. */
export const STUDENTS: Student[] = GRADING_RECORDS.filter(
  (record, index, list) =>
    list.findIndex((item) => item.student === record.student) === index,
).map((record) => ({
  name: record.student,
  className: record.className,
  needsReview: record.status === "검토 필요",
}));

export const MY_PAPERS: MyPaper[] = [
  {
    id: 1,
    title: "산화 환원 미니테스트",
    category: "과학 · 산화 환원",
    uploaded: "06.01 17:20",
    date: "2026-06-01",
    status: "업로드 완료",
  },
  {
    id: 2,
    title: "영어 숙어 쪽지시험",
    category: "고1 영어 · 단어",
    uploaded: "05.30 19:10",
    date: "2026-05-30",
    status: "채점 완료",
    score: 80,
  },
  {
    id: 3,
    title: "맞춤법 확인 문제",
    category: "국어 · 맞춤법",
    uploaded: "05.24 14:12",
    date: "2026-05-24",
    status: "채점 완료",
    score: 90,
  },
  {
    id: 4,
    title: "일차방정식 단답 점검",
    category: "중3 수학 · 일차방정식",
    uploaded: "05.17 16:44",
    date: "2026-05-17",
    status: "채점 완료",
    score: 75,
  },
  {
    id: 5,
    title: "우리나라 지리 단답",
    category: "사회 · 우리나라 지리",
    uploaded: "05.08 20:05",
    date: "2026-05-08",
    status: "채점 완료",
    score: 85,
  },
  {
    id: 6,
    title: "영어 단어 주간 테스트",
    category: "고1 영어 · 단어",
    uploaded: "04.27 18:30",
    date: "2026-04-27",
    status: "채점 완료",
    score: 95,
  },
  {
    id: 7,
    title: "조선 시대 주요 사건",
    category: "한국사 · 조선 시대",
    uploaded: "04.18 13:22",
    date: "2026-04-18",
    status: "채점 완료",
    score: 70,
  },
];

/**
 * 시험 카테고리별 예시 문항과 정답 (채점 결과 화면용, 프로토타입 examAnswerBank)
 * TODO: 채점 결과 API 연동 시 시험지 양식 문항과 학생 답안 인식 결과로 교체
 */
export const EXAM_ANSWER_BANK: Record<string, [string, string][]> = {
  "과학 · 산화 환원": [
    ["전자를 잃는 반응을 무엇이라고 하는가?", "산화"],
    ["전자를 얻는 반응을 무엇이라고 하는가?", "환원"],
    ["원소의 산화 상태를 나타내는 값을 쓰시오.", "산화수"],
    ["산화와 환원이 동시에 일어나는 반응은?", "산화 환원 반응"],
    ["산소를 잃는 반응을 쓰시오.", "환원"],
  ],
  "중3 수학 · 일차방정식": [
    ["2x + 3 = 11일 때 x의 값은?", "4"],
    ["3x − 5 = 10일 때 x의 값은?", "5"],
    ["x ÷ 2 = 3일 때 x의 값은?", "6"],
    ["4x = 2일 때 x의 값은?", "1/2"],
    ["5x + 2 = 3x + 8일 때 x의 값은?", "3"],
  ],
  "고1 영어 · 단어": [
    ["'사과'를 영어로 쓰시오.", "apple"],
    ["'도서관'을 영어로 쓰시오.", "library"],
    ["'환경'을 영어로 쓰시오.", "environment"],
    ["'중요한'을 영어로 쓰시오.", "important"],
    ["'아이스크림'을 영어로 쓰시오.", "ice cream"],
  ],
  "국어 · 맞춤법": [
    ["'몇 일'을 바르게 고쳐 쓰시오.", "며칠"],
    ["'어떻해'를 바르게 고쳐 쓰시오.", "어떡해"],
    ["'되요'를 바르게 고쳐 쓰시오.", "돼요"],
    ["'금새'를 바르게 고쳐 쓰시오.", "금세"],
    ["'설겆이'를 바르게 고쳐 쓰시오.", "설거지"],
  ],
  "사회 · 우리나라 지리": [
    ["우리나라의 수도는?", "서울"],
    ["남한에서 가장 높은 산은?", "한라산"],
    ["남한에서 가장 긴 강은?", "낙동강"],
    ["우리나라에서 가장 큰 섬은?", "제주도"],
    ["울릉도 동남쪽에 있는 우리나라 섬은?", "독도"],
  ],
  "한국사 · 조선 시대": [
    ["조선을 세운 왕은?", "태조"],
    ["훈민정음을 만든 왕은?", "세종"],
    ["1592년 일본이 조선을 침략한 전쟁은?", "임진왜란"],
    ["거북선을 만든 장군은?", "이순신"],
    ["조선의 기본 법전은?", "경국대전"],
  ],
};

export const CATEGORY_GROUPS: CategoryGroup[] = [
  { title: "국어", units: ["맞춤법", "고전 문학"] },
  { title: "영어", units: ["단어", "숙어", "문법"] },
  { title: "수학", units: ["일차방정식", "분수와 소수", "함수"] },
  { title: "과학", units: ["산화 환원", "물질의 상태"] },
  { title: "사회", units: ["우리나라 지리", "조선 시대"] },
];

export const TEACHERS = ["전선생", "이선생", "박선생"];

/** 데모 학생 계정(student@demo.com) 이름. 상담 데모 데이터에 쓴다 */
export const DEMO_STUDENT = "김학생";

/** 클래스 (년도·학기·학년·담당 선생님·수업 시간표·학생) */
export const CLASSES: ClassInfo[] = [
  {
    id: 1,
    name: "고2 과학",
    year: 2026,
    term: 2,
    grade: "고2",
    teacher: "전선생",
    times: [
      { day: 1, start: "18:00", end: "19:30" },
      { day: 3, start: "18:00", end: "19:30" },
    ],
    students: ["유재혁", "허재녕", DEMO_STUDENT],
  },
  {
    id: 2,
    name: "중3 수학 심화",
    year: 2026,
    term: 2,
    grade: "중3",
    teacher: "이선생",
    times: [
      { day: 2, start: "17:00", end: "18:30" },
      { day: 4, start: "17:00", end: "18:30" },
    ],
    students: ["박지효", "황진미"],
  },
  {
    id: 3,
    name: "고1 영어 A",
    year: 2026,
    term: 2,
    grade: "고1",
    teacher: "박선생",
    times: [{ day: 5, start: "16:00", end: "17:30" }],
    students: ["김의수"],
  },
  {
    id: 4,
    name: "고1 과학",
    year: 2026,
    term: 2,
    grade: "고1",
    teacher: "전선생",
    times: [{ day: 5, start: "15:00", end: "16:30" }],
    students: [],
  },
  {
    id: 5,
    name: "고2 과학",
    year: 2026,
    term: 1,
    grade: "고2",
    teacher: "전선생",
    times: [{ day: 2, start: "18:00", end: "19:30" }],
    students: ["유재혁", "허재녕"],
  },
];

/** 선생님 출강 일정(요일별 시간)·휴무일 */
export const TEACHER_SCHEDULES: Record<string, TeacherSchedule> = {
  전선생: {
    days: {
      1: { start: "14:00", end: "21:00" },
      3: { start: "14:00", end: "21:00" },
      5: { start: "13:00", end: "19:00" },
    },
    holidays: [],
  },
  이선생: {
    days: {
      2: { start: "14:00", end: "21:00" },
      4: { start: "14:00", end: "21:00" },
    },
    holidays: [],
  },
  박선생: {
    days: {
      5: { start: "13:00", end: "20:00" },
      6: { start: "10:00", end: "15:00" },
    },
    holidays: [],
  },
};

export const TEACHER_ASSIGNMENTS: TeacherAssignment[] = [
  {
    id: 1,
    category: "과학 · 산화 환원",
    className: "고2 과학",
    teacher: "전선생",
    role: "주 담당",
  },
  {
    id: 2,
    category: "중3 수학 · 일차방정식",
    className: "중3 수학 심화",
    teacher: "이선생",
    role: "주 담당",
  },
  {
    id: 3,
    category: "고1 영어 · 단어",
    className: "고1 영어 A",
    teacher: "박선생",
    role: "보조",
  },
];

export const GRADING_POLICIES = [
  "OCR 결과는 학생이 `채점하기` 버튼을 누른 뒤에만 처리",
  "채점 완료된 시험지는 이미지 교체 금지",
  "인식 신뢰도가 낮은 답은 선생님 검토 대상으로 이동",
];
