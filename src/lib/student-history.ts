/**
 * 학생 상세(학생 관리 › 상세 보기)에서 쓰는 채점 이력·학기·통계 계산.
 * 프로토타입 counsel.js의 csHistory·csTermOf·csTermLabel과 같은 규칙이다.
 * TODO: 채점 이력 API 연동 시 데모 이력 생성(buildStudentHistory)을 서버 조회로 교체
 */
import { EXAM_ANSWER_BANK } from "@/lib/mock-data";
import type { GradingRecord } from "@/type";

/** 채점 이력 한 건 (채점 기록 + 날짜·학기) */
export type HistoryEntry = {
  /** YYYY-MM-DD */
  iso: string;
  /** 학기 키, 예: "2026-1" */
  term: string;
  record: GradingRecord;
};

/** 학생 상세 필터. "all"은 전체 */
export type HistoryFilter = {
  year: string;
  term: string;
  className: string;
};

export const ALL_HISTORY_FILTER: HistoryFilter = {
  year: "all",
  term: "all",
  className: "all",
};

/**
 * 날짜가 속한 학기 키. 3~8월은 1학기, 9~2월은 2학기 (학기 기준은 정책 확정 전 임시)
 * @param {string} iso - YYYY-MM-DD
 * @returns {string} 예: "2026-1"
 */
export function termOf(iso: string) {
  const [year, month] = iso.split("-").map(Number);
  if (month >= 3 && month <= 8) return `${year}-1`;
  return month >= 9 ? `${year}-2` : `${year - 1}-2`;
}

/**
 * 학기 키 → "2026년 1학기"
 * @param {string} term - 학기 키
 * @returns {string}
 */
export function termLabel(term: string) {
  const [year, no] = term.split("-");
  return `${year}년 ${no}학기`;
}

/** 채점 기록의 "06.01 16:42" 날짜를 ISO로 (올해 기준) */
function isoOfRecord(record: GradingRecord) {
  return `2026-${record.date.slice(0, 2)}-${record.date.slice(3, 5)}`;
}

/** 지난 학기 데모 이력의 날짜·클래스 계획 */
const DEMO_PLAN: Array<[string, "prev" | "current"]> = [
  ["2025-10-14", "prev"],
  ["2025-11-18", "prev"],
  ["2025-12-16", "prev"],
  ["2026-03-17", "current"],
  ["2026-04-21", "current"],
  ["2026-05-19", "current"],
  ["2026-09-15", "current"],
  ["2026-10-20", "current"],
  ["2026-11-17", "current"],
];

const DEFAULT_BASE = {
  grade: "고1",
  academy: "라온 학원",
  className: "고1 과학",
  category: "과학 · 산화 환원",
};

/**
 * 학생 이름으로 정해지는 고정 숫자 (데모 점수·카테고리를 이름마다 다르게)
 * @param {string} name - 학생 이름
 * @returns {number}
 */
function seedOf(name: string) {
  return [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
}

/**
 * 학생의 채점 이력 (최신순). 지금 채점 기록에 지난 학기 데모 기록 9건을 더한다.
 * 지난 학기 클래스는 한 학년 아래로 바꿔 만든다 (고2 과학 → 고1 과학).
 * @param {string} name - 학생 이름
 * @param {GradingRecord[]} records - 채점 관리 기록 전체
 * @param {(category: string) => string} paperName - 카테고리 → 시험지 이름
 * @returns {HistoryEntry[]}
 */
export function buildStudentHistory(
  name: string,
  records: GradingRecord[],
  paperName: (category: string) => string,
): HistoryEntry[] {
  const own = records.filter((item) => item.student === name);
  const base = own[0] ?? DEFAULT_BASE;
  const seed = seedOf(name);
  const prevClass = base.className
    .replace(/^고2/, "고1")
    .replace(/^고1 영어/, "중3 영어")
    .replace(/^중3/, "중2");
  const categories = Object.keys(EXAM_ANSWER_BANK);
  const past = DEMO_PLAN.map(([iso, when], index) => {
    const category =
      index % 3 === 0
        ? base.category
        : categories[(seed + index) % categories.length];
    const record: GradingRecord = {
      date: `${iso.slice(5, 7)}.${iso.slice(8)} 16:00`,
      student: name,
      grade: base.grade,
      academy: base.academy,
      className: when === "prev" ? prevClass : base.className,
      category,
      paper: paperName(category),
      score: 55 + ((seed * 7 + index * 13) % 45),
      status: "채점 완료",
    };
    return { iso, term: termOf(iso), record };
  });
  const current = own.map((record) => {
    const iso = isoOfRecord(record);
    return { iso, term: termOf(iso), record };
  });
  return [...current, ...past].sort((a, b) => b.iso.localeCompare(a.iso));
}

/**
 * 필터에 맞는 이력만
 * @param {HistoryEntry[]} history - 이력
 * @param {HistoryFilter} filter - 년도·학기·클래스
 * @returns {HistoryEntry[]}
 */
export function filterHistory(history: HistoryEntry[], filter: HistoryFilter) {
  return history.filter(
    (item) =>
      (filter.year === "all" || item.term.startsWith(filter.year)) &&
      (filter.term === "all" || item.term.endsWith(`-${filter.term}`)) &&
      (filter.className === "all" ||
        item.record.className === filter.className),
  );
}

/**
 * 이력 요약: 시험 횟수, 평균, 최근 점수
 * @param {HistoryEntry[]} list - 이력 (최신순)
 * @returns {{ count: number, average: number, latest: number | null }}
 */
export function summarizeHistory(list: HistoryEntry[]) {
  const count = list.length;
  const average = count
    ? Math.round(list.reduce((sum, item) => sum + item.record.score, 0) / count)
    : 0;
  return { count, average, latest: list[0]?.record.score ?? null };
}

/**
 * 이력에 나오는 값들을 중복 없이 (필터 선택지용)
 * @param {HistoryEntry[]} history - 이력
 * @returns {{ years: string[], classes: string[], terms: string[] }}
 */
export function historyOptions(history: HistoryEntry[]) {
  return {
    years: [...new Set(history.map((item) => item.term.split("-")[0]))],
    classes: [...new Set(history.map((item) => item.record.className))],
    terms: [...new Set(history.map((item) => item.term))],
  };
}
