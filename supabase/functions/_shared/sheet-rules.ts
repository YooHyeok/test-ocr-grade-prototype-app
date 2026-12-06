/**
 * 시험지 양식 규칙 (저장·출제·점수). 서버 함수, 데모 백엔드, 화면이 함께 쓴다.
 * SQL 함수(supabase/migrations/20261205000000_answer_sheet_publish.sql)와 같은 규칙이다.
 *
 * - 저장(작성 중): 이름만 필수. 빈 질문·정답은 저장할 수 있다.
 * - 출제: 문항이 1개 이상이고, 모든 문항의 질문·정답(객관식은 모든 보기와 정답 1개 이상)이 있어야 한다.
 * - 점수 = 맞은 문항 배점 합 ÷ 전체 배점 합 × 100 (소수 둘째 자리 반올림). 채점 제외 문항은 항상 맞음.
 */

/** 객관식 보기 수 (양식마다 고정) */
export const CHOICE_COUNTS = [4, 5] as const;

/** 시험지 유형 */
export type RuleSheetType = "subjective" | "objective";

/** 규칙 검사에 필요한 문항 정보 */
export type RuleItem = {
  question: string;
  /** 주관식 정답과 허용 표기 (첫 번째가 기준 정답) */
  acceptedAnswers: string[];
  /** 객관식 보기 */
  choices: string[];
  /** 객관식 정답 보기 index (0부터) */
  correctChoices: number[];
};

/** 저장 전에 고쳐야 하는 문제 (index: 문항 위치, 양식 정보 문제면 null) */
export type SheetProblem = { message: string; index: number | null };

/** 객관식 보기 번호 표기 */
const CHOICE_MARKS = ["①", "②", "③", "④", "⑤"];

/**
 * 정답 보기 목록을 중복 없이 작은 순서로 정리한다.
 * @param {number[]} choices - 정답 보기 index
 * @returns {number[]}
 */
export function normalizeCorrectChoices(choices: number[]) {
  return [...new Set(choices)].sort((a, b) => a - b);
}

/**
 * 저장할 수 있는지 본다. (작성 중 저장 규칙: 이름, 객관식 보기 수·정답 범위)
 * @param {{ type: RuleSheetType, title: string, choiceCount: number | null, items: RuleItem[] }} sheet - 저장할 양식
 * @returns {SheetProblem | null} 문제가 없으면 null
 */
export function findSaveProblem(sheet: {
  type: RuleSheetType;
  title: string;
  choiceCount: number | null;
  items: RuleItem[];
}): SheetProblem | null {
  if (!sheet.title.trim())
    return { message: "시험지 이름을 입력해주세요.", index: null };
  if (sheet.type === "subjective") return null;
  const count = sheet.choiceCount ?? 0;
  if (!(CHOICE_COUNTS as readonly number[]).includes(count))
    return { message: "객관식 보기 수는 4개 또는 5개입니다.", index: null };
  for (const [index, item] of sheet.items.entries()) {
    if (item.choices.length !== count)
      return { message: `${index + 1}번 문항 보기 수가 맞지 않습니다.`, index };
    if (item.correctChoices.some((choice) => choice < 0 || choice >= count))
      return {
        message: `${index + 1}번 문항 정답 보기가 올바르지 않습니다.`,
        index,
      };
  }
  return null;
}

/**
 * 출제할 수 있는지 본다. 화면 위에서부터 첫 번째 문제만 알려준다.
 * @param {RuleSheetType} type - 시험지 유형
 * @param {RuleItem[]} items - 문항
 * @returns {SheetProblem | null} 문제가 없으면 null
 */
export function findPublishProblem(
  type: RuleSheetType,
  items: RuleItem[],
): SheetProblem | null {
  if (items.length === 0)
    return { message: "문항이 없어 출제할 수 없습니다.", index: null };
  for (const [index, item] of items.entries()) {
    const no = index + 1;
    if (!item.question.trim())
      return { message: `${no}번 문항 질문을 입력해주세요.`, index };
    if (type === "subjective") {
      if (!item.acceptedAnswers[0]?.trim())
        return { message: `${no}번 문항 기준 답안을 입력해주세요.`, index };
      continue;
    }
    const empty = item.choices.findIndex((choice) => !choice.trim());
    if (empty >= 0)
      return {
        message: `${no}번 문항 ${CHOICE_MARKS[empty]} 보기를 입력해주세요.`,
        index,
      };
    if (item.correctChoices.length === 0)
      return { message: `${no}번 문항 정답을 지정해주세요.`, index };
  }
  return null;
}

/** 점수 계산에 필요한 문항 결과 */
export type ScoreItem = {
  points: number;
  /** 채점 제외 (모두 정답 처리) */
  voided: boolean;
  /** 맞았는지: 선생님 검토 결과, 없으면 자동 채점 결과. 모르면 null(틀림) */
  correct: boolean | null;
};

/**
 * 시험지 점수 (100점 만점, 소수 둘째 자리 반올림). 배점 합이 0이면 0점.
 * @param {ScoreItem[]} items - 문항별 결과
 * @returns {number}
 */
export function computeScore(items: ScoreItem[]) {
  const total = items.reduce((sum, item) => sum + item.points, 0);
  if (total <= 0) return 0;
  const earned = items.reduce(
    (sum, item) => sum + (item.voided || item.correct ? item.points : 0),
    0,
  );
  return Math.round((earned / total) * 10000) / 100;
}
