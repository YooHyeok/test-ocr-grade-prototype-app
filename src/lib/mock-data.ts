/**
 * Supabase 연동 전까지 화면에서 사용하는 임시 데이터.
 * 기획 프로토타입(public/prototype/app.js)의 예시 데이터를 그대로 옮겼다.
 */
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
  { className: "고2 화학 I", average: 84, papers: 46 },
  { className: "중3 화학 심화", average: 79, papers: 38 },
  { className: "고1 통합과학 A", average: 88, papers: 41 },
  { className: "고1 통합과학 B", average: 72, papers: 29 },
];

export const GRADING_RECORDS: GradingRecord[] = [
  {
    date: "06.01 16:42",
    student: "유재혁",
    grade: "고2",
    academy: "라온 과학학원",
    className: "고2 화학 I",
    category: "화학 I · 산화 환원",
    paper: "산화 환원 미니테스트",
    score: 90,
    status: "채점 완료",
  },
  {
    date: "06.01 16:31",
    student: "허재녕",
    grade: "고2",
    academy: "라온 과학학원",
    className: "고2 화학 I",
    category: "화학 I · 산화 환원",
    paper: "산화 환원 미니테스트",
    score: 70,
    status: "검토 필요",
  },
  {
    date: "06.01 15:58",
    student: "박지효",
    grade: "중3",
    academy: "라온 과학학원",
    className: "중3 화학 심화",
    category: "중등 화학 · 이온",
    paper: "이온과 앙금 생성 반응",
    score: 100,
    status: "채점 완료",
  },
  {
    date: "06.01 15:44",
    student: "황진미",
    grade: "중3",
    academy: "브릿지 사이언스",
    className: "중3 화학 심화",
    category: "중등 화학 · 이온",
    paper: "이온과 앙금 생성 반응",
    score: 75,
    status: "검토 필요",
  },
  {
    date: "05.31 19:20",
    student: "김의수",
    grade: "고1",
    academy: "라온 과학학원",
    className: "고1 통합과학 A",
    category: "통합과학 · 물질",
    paper: "물질의 규칙성 주간 테스트",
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
    category: "화학 I · 산화 환원",
    uploaded: "06.01 17:20",
    date: "2026-06-01",
    status: "업로드 완료",
  },
  {
    id: 2,
    title: "주기율표 핵심 개념",
    category: "통합과학 · 물질",
    uploaded: "05.30 19:10",
    date: "2026-05-30",
    status: "채점 완료",
    score: 80,
  },
  {
    id: 3,
    title: "몰과 화학식량",
    category: "화학 I · 몰",
    uploaded: "05.24 14:12",
    date: "2026-05-24",
    status: "채점 완료",
    score: 90,
  },
  {
    id: 4,
    title: "이온과 앙금 생성 반응",
    category: "중등 화학 · 이온",
    uploaded: "05.17 16:44",
    date: "2026-05-17",
    status: "채점 완료",
    score: 75,
  },
  {
    id: 5,
    title: "중화 반응 확인 문제",
    category: "화학 I · 중화 반응",
    uploaded: "05.08 20:05",
    date: "2026-05-08",
    status: "채점 완료",
    score: 85,
  },
  {
    id: 6,
    title: "물질의 규칙성 주간 테스트",
    category: "통합과학 · 물질",
    uploaded: "04.27 18:30",
    date: "2026-04-27",
    status: "채점 완료",
    score: 95,
  },
  {
    id: 7,
    title: "산과 염기 개념 점검",
    category: "중등 화학 · 산과 염기",
    uploaded: "04.18 13:22",
    date: "2026-04-18",
    status: "채점 완료",
    score: 70,
  },
];

export const CATEGORY_GROUPS: CategoryGroup[] = [
  { title: "중등 과학", units: "화학 반응 · 이온 · 기체" },
  { title: "통합과학", units: "물질의 규칙성 · 화학 변화" },
  { title: "화학 I", units: "몰 · 산화 환원 · 중화 반응" },
];

export const TEACHERS = ["전선생", "이선생", "박선생"];

export const TEACHER_ASSIGNMENTS: TeacherAssignment[] = [
  {
    category: "화학 I · 산화 환원",
    className: "고2 화학 I",
    teacher: "전선생",
    role: "주 담당",
  },
  {
    category: "중등 화학 · 이온",
    className: "중3 화학 심화",
    teacher: "이선생",
    role: "주 담당",
  },
  {
    category: "통합과학 · 물질",
    className: "고1 통합과학 A",
    teacher: "박선생",
    role: "보조",
  },
];

export const GRADING_POLICIES = [
  "OCR 결과는 학생이 `채점하기` 버튼을 누른 뒤에만 처리",
  "채점 완료된 시험지는 이미지 교체 금지",
  "낮은 신뢰도의 화학식은 선생님 검토 대상으로 이동",
];
