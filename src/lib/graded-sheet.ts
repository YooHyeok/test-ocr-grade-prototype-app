/**
 * 채점 결과 화면(채점 모달·선택 인쇄·내 시험지 결과)에서 쓰는 채점 상태 계산.
 * 프로토타입 ensureGrading·gradedScore·gradeVariants와 같은 규칙이다.
 * TODO: 채점 결과 API 연동 시 OCR 인식 결과·채점 기록으로 교체
 */
import { EXAM_ANSWER_BANK } from "@/lib/mock-data";
import type { GradingRecord, MyPaper } from "@/type";

/** 문항 채점 표시: 정답 ○("o") / 오답 ×("x") / 아직 안 함(null) */
export type GradeMark = "o" | "x" | null;

/** 문항 하나의 채점 상태 */
export type GradingItem = {
  question: string;
  /** 기준 정답 */
  answer: string;
  /** OCR로 읽은 학생 답 */
  studentAnswer: string;
  /** 명확히 인식했는지 (아니면 확인 필요) */
  recognized: boolean;
  /** 학생 답이 정답인지 */
  isCorrect: boolean;
  /** 지금 채점 표시 (자동채점 + 선생님 수동채점) */
  mark: GradeMark;
};

/** 인쇄할 시험지 종류 */
export type GradeVariant = {
  key: "original" | "auto" | "manual";
  label: string;
  marks: GradeMark[];
  /** 표시할 점수 (원본은 null) */
  score: number | null;
};

const DEFAULT_CATEGORY = "과학 · 산화 환원";
const WRONG_ANSWERS = ["미정", "해당없음", "오답 표기", "판독 불가"];

/**
 * 채점 기록을 가리키는 키 (채점일 + 학생)
 * @param {Pick<GradingRecord, "date" | "student">} record - 채점 기록
 * @returns {string}
 */
export function recordKey(record: Pick<GradingRecord, "date" | "student">) {
  return `${record.date}-${record.student}`;
}

/**
 * 채점 기록의 문항별 채점 상태를 만든다.
 * 점수만큼 앞 문항부터 정답으로 보고, 2번 문항은 '확인 필요'(인식 불명확)로 둔다.
 * 자동채점은 명확히 인식한 정답만 ○, 채점 완료된 기록은 정답을 모두 ○로 둔다.
 * @param {Pick<GradingRecord, "category" | "score" | "status">} record - 채점 기록
 * @returns {GradingItem[]}
 */
export function buildGradingItems(
  record: Pick<GradingRecord, "category" | "score" | "status">,
): GradingItem[] {
  const set =
    EXAM_ANSWER_BANK[record.category] ?? EXAM_ANSWER_BANK[DEFAULT_CATEGORY];
  const correctCount = Math.max(
    0,
    Math.min(set.length, Math.round(((record.score || 0) / 100) * set.length)),
  );
  const done = record.status === "채점 완료";
  return set.map(([question, answer], index) => {
    const isCorrect = index < correctCount;
    const recognized = index !== 1;
    return {
      question,
      answer,
      recognized,
      isCorrect,
      studentAnswer: isCorrect
        ? answer
        : WRONG_ANSWERS[index % WRONG_ANSWERS.length],
      mark: isCorrect && (done || recognized) ? "o" : null,
    };
  });
}

/**
 * 자동채점 표시: 명확히 인식한 정답만 ○
 * @param {GradingItem[]} items - 문항별 채점 상태
 * @returns {GradeMark[]}
 */
export function autoMarks(items: GradingItem[]): GradeMark[] {
  return items.map((item) => (item.recognized && item.isCorrect ? "o" : null));
}

/**
 * 지금 채점 표시 (수동채점까지 반영)
 * @param {GradingItem[]} items - 문항별 채점 상태
 * @returns {GradeMark[]}
 */
export function currentMarks(items: GradingItem[]): GradeMark[] {
  return items.map((item) => item.mark);
}

/**
 * ○ 개수로 100점 만점 점수를 낸다.
 * @param {GradeMark[]} marks - 문항별 채점 표시
 * @returns {number}
 */
export function scoreOf(marks: GradeMark[]) {
  if (marks.length === 0) return 0;
  return Math.round(
    (marks.filter((mark) => mark === "o").length / marks.length) * 100,
  );
}

/**
 * 문항 하나에 ○/×를 표시한다. 같은 표시를 다시 누르면 지운다.
 * @param {GradingItem[]} items - 문항별 채점 상태
 * @param {number} index - 문항 위치
 * @param {"o" | "x"} mark - 표시
 * @returns {GradingItem[]} 새 배열
 */
export function toggleMark(
  items: GradingItem[],
  index: number,
  mark: "o" | "x",
): GradingItem[] {
  return items.map((item, i) =>
    i === index ? { ...item, mark: item.mark === mark ? null : mark } : item,
  );
}

/**
 * 선택 인쇄용 시험지 3종 (원본 / 자동채점 / 수동채점까지 완료)
 * @param {GradingItem[]} items - 문항별 채점 상태
 * @returns {GradeVariant[]}
 */
export function gradeVariants(items: GradingItem[]): GradeVariant[] {
  const auto = autoMarks(items);
  const manual = currentMarks(items);
  return [
    {
      key: "original",
      label: "채점되지 않은 원본 시험지",
      marks: items.map(() => null),
      score: null,
    },
    {
      key: "auto",
      label: "자동채점된 시험지",
      marks: auto,
      score: scoreOf(auto),
    },
    {
      key: "manual",
      label: "수동채점까지 완료된 시험지",
      marks: manual,
      score: scoreOf(manual),
    },
  ];
}

/**
 * 채점 기록이 없는 학생의 상세 보기용 빈 기록 (프로토타입과 같은 기본값)
 * @param {string} student - 학생 이름
 * @returns {GradingRecord}
 */
export function emptyRecordFor(student: string): GradingRecord {
  return {
    date: "-",
    student,
    grade: "-",
    academy: "라온 학원",
    className: "-",
    category: DEFAULT_CATEGORY,
    paper: "최근 시험지",
    score: 0,
    status: "검토 필요",
  };
}

/**
 * 학생 시험지 이력 한 건을 채점 기록 모양으로 바꾼다. (내 시험지 원본·결과 보기)
 * @param {MyPaper} paper - 학생 시험지
 * @param {string} student - 학생 이름
 * @returns {GradingRecord}
 */
export function paperToRecord(paper: MyPaper, student: string): GradingRecord {
  return {
    date: paper.uploaded,
    student,
    grade: "-",
    academy: "라온 학원",
    className: "-",
    category: paper.category,
    paper: paper.title,
    score: paper.score ?? 0,
    status: paper.status === "채점 완료" ? "채점 완료" : "검토 필요",
  };
}
