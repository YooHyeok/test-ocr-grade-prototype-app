import { describe, expect, it } from "vitest";
import {
  clampRegion,
  defaultRegion,
  objectiveToItems,
  relayoutRegions,
  resizeChoices,
  subjectiveToItems,
  toObjectiveQuestions,
  toSubjectiveQuestions,
} from "./exam-sheet";
import type { ExamSheetItem } from "./backend/types";

const item = (patch: Partial<ExamSheetItem>): ExamSheetItem => ({
  questionNo: 1,
  question: "q",
  points: 1,
  acceptedAnswers: [],
  choices: [],
  correctChoices: [],
  region: null,
  voided: false,
  ...patch,
});

describe("주관식 변환", () => {
  it("첫 정답은 기준 답안, 나머지는 허용 표기. 영역이 없으면 기본 좌표", () => {
    const [question] = toSubjectiveQuestions([
      item({
        acceptedAnswers: ["산화", "산화 반응", "산화반응"],
        voided: true,
      }),
    ]);
    expect(question).toMatchObject({
      id: "q-1",
      answer: "산화",
      aliases: "산화 반응, 산화반응",
      region: defaultRegion(0),
      voided: true,
    });
  });

  it("저장할 때 정답·허용 표기를 정리하고 영역을 범위로 맞춘다", () => {
    const [saved] = subjectiveToItems([
      {
        id: "a",
        question: "  q ",
        answer: " 산화 ",
        aliases: "산화, 산화 반응, ,",
        points: 2,
        region: { x: -5, y: 10.4, w: 99999, h: 1 },
        voided: false,
      },
    ]);
    expect(saved).toMatchObject({
      question: "q",
      points: 2,
      acceptedAnswers: ["산화", "산화 반응"],
      region: { x: 0, y: 10, w: 640, h: 34 },
    });
  });

  it("기준 답안 없이 허용 표기만 있으면 정답 없음으로 둔다 (출제 때 막힘)", () => {
    const blank = (answer: string, aliases: string) =>
      subjectiveToItems([
        {
          id: "a",
          question: "q",
          answer,
          aliases,
          points: 1,
          region: defaultRegion(0),
          voided: false,
        },
      ])[0].acceptedAnswers;
    expect(blank("", "산화")).toEqual(["", "산화"]);
    expect(blank("", "")).toEqual([]);
  });

  it("문항을 지우면 영역 세로 위치만 순서대로 다시 맞춘다", () => {
    const questions = toSubjectiveQuestions([
      item({ questionNo: 2, region: { x: 90, y: 999, w: 300, h: 70 } }),
    ]);
    expect(relayoutRegions(questions)[0].region).toEqual({
      x: 90,
      y: defaultRegion(0).y,
      w: 300,
      h: 70,
    });
    expect(clampRegion({ x: 1, y: 2, w: Number.NaN, h: 500 })).toEqual({
      x: 1,
      y: 2,
      w: 160,
      h: 220,
    });
  });
});

describe("객관식 변환", () => {
  it("정답 보기 목록을 그대로 쓰고, 저장할 때 중복 없이 정렬한다", () => {
    const [question] = toObjectiveQuestions([
      item({ choices: ["a", "b", "c", "d"], correctChoices: [1, 3] }),
    ]);
    expect(question.answers).toEqual([1, 3]);
    expect(
      objectiveToItems([{ ...question, answers: [3, 1, 3] }])[0].correctChoices,
    ).toEqual([1, 3]);
  });

  it("보기 수를 줄이면 뒤 보기와 정답을 지우고, 내용이 있던 문항 수를 알려준다", () => {
    const questions = toObjectiveQuestions([
      item({ choices: ["a", "b", "c", "d", "e"], correctChoices: [0, 4] }),
      item({ questionNo: 2, choices: ["a", "b", "c", "d", ""] }),
    ]);
    const shrunk = resizeChoices(questions, 4);
    expect(shrunk.removed).toBe(1);
    expect(shrunk.questions[0]).toMatchObject({
      choices: ["a", "b", "c", "d"],
      answers: [0],
    });
    const grown = resizeChoices(shrunk.questions, 5);
    expect(grown.questions[0].choices).toEqual(["a", "b", "c", "d", ""]);
    expect(grown.removed).toBe(0);
  });
});
