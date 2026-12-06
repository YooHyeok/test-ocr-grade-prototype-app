import { describe, expect, it } from "vitest";
import {
  computeScore,
  findPublishProblem,
  findSaveProblem,
  normalizeCorrectChoices,
  type RuleItem,
} from "./sheet-rules.ts";

const subjective = (question: string, answer: string): RuleItem => ({
  question,
  acceptedAnswers: answer ? [answer] : [],
  choices: [],
  correctChoices: [],
});
const objective = (
  question: string,
  choices: string[],
  correctChoices: number[],
): RuleItem => ({ question, acceptedAnswers: [], choices, correctChoices });

describe("시험지 저장 규칙", () => {
  it("이름은 필수, 주관식은 빈 질문·정답도 저장할 수 있다", () => {
    expect(
      findSaveProblem({
        type: "subjective",
        title: " ",
        choiceCount: null,
        items: [],
      }),
    ).toMatchObject({ message: "시험지 이름을 입력해주세요.", index: null });
    expect(
      findSaveProblem({
        type: "subjective",
        title: "산화 환원",
        choiceCount: null,
        items: [subjective("", "")],
      }),
    ).toBeNull();
  });

  it("객관식은 보기 수 4·5, 문항 보기 수와 정답 범위를 본다", () => {
    const sheet = (choiceCount: number, items: RuleItem[]) =>
      findSaveProblem({
        type: "objective",
        title: "객관식",
        choiceCount,
        items,
      });
    expect(sheet(3, [])?.message).toContain("4개 또는 5개");
    expect(sheet(4, [objective("q", ["a", "b", "c"], [0])])).toMatchObject({
      index: 0,
    });
    expect(sheet(4, [objective("q", ["a", "b", "c", "d"], [4])])?.message).toBe(
      "1번 문항 정답 보기가 올바르지 않습니다.",
    );
    expect(sheet(5, [objective("", ["", "", "", "", ""], [])])).toBeNull();
  });

  it("복수 정답은 중복 없이 작은 순서로", () => {
    expect(normalizeCorrectChoices([2, 0, 2])).toEqual([0, 2]);
  });
});

describe("출제 규칙", () => {
  it("문항이 없으면 출제할 수 없다", () => {
    expect(findPublishProblem("subjective", [])?.index).toBeNull();
  });

  it("주관식: 위에서부터 첫 번째 빈 질문·기준 답안", () => {
    expect(
      findPublishProblem("subjective", [
        subjective("q1", "산화"),
        subjective("q2", " "),
      ]),
    ).toEqual({ message: "2번 문항 기준 답안을 입력해주세요.", index: 1 });
    expect(findPublishProblem("subjective", [subjective(" ", "산화")])).toEqual(
      { message: "1번 문항 질문을 입력해주세요.", index: 0 },
    );
    expect(
      findPublishProblem("subjective", [subjective("q", "산화")]),
    ).toBeNull();
  });

  it("객관식: 빈 보기, 정답 없음", () => {
    expect(
      findPublishProblem("objective", [
        objective("q", ["a", "", "c", "d"], [0]),
      ])?.message,
    ).toBe("1번 문항 ② 보기를 입력해주세요.");
    expect(
      findPublishProblem("objective", [
        objective("q", ["a", "b", "c", "d"], []),
      ])?.message,
    ).toBe("1번 문항 정답을 지정해주세요.");
    expect(
      findPublishProblem("objective", [
        objective("q", ["a", "b", "c", "d"], [0, 3]),
      ]),
    ).toBeNull();
  });
});

describe("점수", () => {
  it("배점 기준 100점 환산, 채점 제외 문항은 정답 처리", () => {
    const items = [
      { points: 2, voided: false, correct: true },
      { points: 1, voided: false, correct: false },
    ];
    expect(computeScore(items)).toBe(66.67);
    expect(computeScore([items[0], { ...items[1], voided: true }])).toBe(100);
    expect(
      computeScore([
        { points: 1, voided: false, correct: null },
        { points: 0, voided: false, correct: true },
      ]),
    ).toBe(0);
    expect(computeScore([])).toBe(0);
  });
});
