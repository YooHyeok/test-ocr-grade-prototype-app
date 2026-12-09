/**
 * 시험지 양식 화면에서 쓰는 상수와 변환 함수.
 * 저장·출제 규칙은 supabase/functions/_shared/sheet-rules.ts (DB 함수와 같은 규칙)
 */
import { parseAliases } from "@shared/answer-judge.ts";
import type {
  ExamSheetDetail,
  ExamSheetInput,
  SheetRegion,
} from "@/lib/backend/types";
import type { ObjectiveQuestion, SubjectiveQuestion } from "@/type";

/** 객관식 보기 번호 표기 */
export const CHOICE_MARKS = ["①", "②", "③", "④", "⑤"];

/** 주관식 OCR 영역 크기 범위 (px) */
export const REGION_LIMITS = { minW: 160, maxW: 640, minH: 34, maxH: 220 };

/** 주관식 OCR 영역 세로 간격 (문항 하나 높이, px) */
const REGION_GAP = 89;

/**
 * 주관식 OCR 영역 기본 좌표. 문항 순서대로 세로로 배치한다.
 * @param {number} index - 0부터 시작하는 문항 위치
 * @returns {SheetRegion}
 */
export function defaultRegion(index: number): SheetRegion {
  return { x: 72, y: 186 + index * REGION_GAP, w: 420, h: 54 };
}

/**
 * 영역 좌표를 허용 범위로 맞춘다. (정수, 위치는 0 이상)
 * @param {SheetRegion} region - 영역
 * @returns {SheetRegion}
 */
export function clampRegion(region: SheetRegion): SheetRegion {
  const clamp = (value: number, min: number, max: number) =>
    Math.min(
      max,
      Math.max(min, Math.round(Number.isFinite(value) ? value : min)),
    );
  return {
    x: clamp(region.x, 0, 2000),
    y: clamp(region.y, 0, 4000),
    w: clamp(region.w, REGION_LIMITS.minW, REGION_LIMITS.maxW),
    h: clamp(region.h, REGION_LIMITS.minH, REGION_LIMITS.maxH),
  };
}

let keySeed = 0;
/**
 * 새로 추가한 문항의 화면 key
 * @returns {string}
 */
function newKey() {
  keySeed += 1;
  return `new-${Date.now().toString(36)}-${keySeed}`;
}

/**
 * 빈 주관식 문항
 * @param {number} index - 들어갈 위치 (영역 기본 좌표용)
 * @returns {SubjectiveQuestion}
 */
export function blankSubjectiveQuestion(index: number): SubjectiveQuestion {
  return {
    id: newKey(),
    question: "",
    answer: "",
    aliases: "",
    points: 1,
    region: defaultRegion(index),
    voided: false,
  };
}

/**
 * 빈 객관식 문항
 * @param {number} choiceCount - 보기 수 (4 또는 5)
 * @returns {ObjectiveQuestion}
 */
export function blankObjectiveQuestion(choiceCount: number): ObjectiveQuestion {
  return {
    id: newKey(),
    question: "",
    choices: Array.from({ length: choiceCount }, () => ""),
    answers: [],
    points: 1,
    voided: false,
  };
}

/**
 * 문항을 지운 뒤 영역 세로 위치를 순서대로 다시 맞춘다. (너비·높이·가로 위치는 그대로)
 * @param {SubjectiveQuestion[]} questions - 문항
 * @returns {SubjectiveQuestion[]}
 */
export function relayoutRegions(questions: SubjectiveQuestion[]) {
  return questions.map((item, index) => ({
    ...item,
    region: { ...item.region, y: defaultRegion(index).y },
  }));
}

/**
 * 객관식 보기 수를 바꾼다. 늘리면 빈 보기를 붙이고, 줄이면 뒤 보기와 그 정답을 지운다.
 * @param {ObjectiveQuestion[]} questions - 문항
 * @param {number} count - 새 보기 수
 * @returns {{ questions: ObjectiveQuestion[], removed: number }} removed: 내용이 있던 보기를 지운 문항 수
 */
export function resizeChoices(questions: ObjectiveQuestion[], count: number) {
  let removed = 0;
  const next = questions.map((item) => {
    const cut = item.choices.slice(count);
    if (
      cut.some((choice) => choice.trim()) ||
      item.answers.some((answer) => answer >= count)
    )
      removed += 1;
    return {
      ...item,
      choices:
        count > item.choices.length
          ? [
              ...item.choices,
              ...Array.from({ length: count - item.choices.length }, () => ""),
            ]
          : item.choices.slice(0, count),
      answers: item.answers.filter((answer) => answer < count),
    };
  });
  return { questions: next, removed };
}

/**
 * 서버 문항을 주관식 편집 모양으로 바꾼다. (기준 정답 = 첫 번째, 나머지는 허용 표기)
 * @param {ExamSheetDetail["items"]} items - 서버 문항
 * @returns {SubjectiveQuestion[]}
 */
export function toSubjectiveQuestions(
  items: ExamSheetDetail["items"],
): SubjectiveQuestion[] {
  return items.map((item, index) => ({
    id: `q-${item.questionNo}`,
    question: item.question,
    answer: item.acceptedAnswers[0] ?? "",
    aliases: item.acceptedAnswers.slice(1).join(", "),
    points: item.points,
    region: item.region ?? defaultRegion(index),
    voided: item.voided,
  }));
}

/**
 * 서버 문항을 객관식 편집 모양으로 바꾼다.
 * @param {ExamSheetDetail["items"]} items - 서버 문항
 * @returns {ObjectiveQuestion[]}
 */
export function toObjectiveQuestions(
  items: ExamSheetDetail["items"],
): ObjectiveQuestion[] {
  return items.map((item) => ({
    id: `q-${item.questionNo}`,
    question: item.question,
    choices: item.choices,
    answers: item.correctChoices,
    points: item.points,
    voided: item.voided,
  }));
}

/**
 * 주관식 편집 내용을 저장 문항으로 바꾼다. 기준 정답이 비어 있으면 허용 표기만 있어도 정답 없음으로 둔다.
 * @param {SubjectiveQuestion[]} questions - 편집한 문항
 * @returns {ExamSheetInput["items"]}
 */
export function subjectiveToItems(
  questions: SubjectiveQuestion[],
): ExamSheetInput["items"] {
  return questions.map((item) => {
    const answer = item.answer.trim();
    const aliases = parseAliases(item.aliases).filter(
      (alias) => alias !== answer,
    );
    let acceptedAnswers: string[] = [];
    if (answer) acceptedAnswers = [answer, ...aliases];
    else if (aliases.length) acceptedAnswers = ["", ...aliases];
    return {
      question: item.question.trim(),
      points: item.points,
      acceptedAnswers,
      choices: [],
      correctChoices: [],
      region: clampRegion(item.region),
    };
  });
}

/**
 * 객관식 편집 내용을 저장 문항으로 바꾼다.
 * @param {ObjectiveQuestion[]} questions - 편집한 문항
 * @returns {ExamSheetInput["items"]}
 */
export function objectiveToItems(
  questions: ObjectiveQuestion[],
): ExamSheetInput["items"] {
  return questions.map((item) => ({
    question: item.question.trim(),
    points: item.points,
    acceptedAnswers: [],
    choices: item.choices.map((choice) => choice.trim()),
    correctChoices: [...new Set(item.answers)].sort((a, b) => a - b),
    region: null,
  }));
}

/**
 * 시험지 상태 표시 이름
 * @param {"draft" | "published"} status - 상태
 * @returns {string}
 */
export function sheetStatusLabel(status: "draft" | "published") {
  return status === "published" ? "출제" : "작성 중";
}
