import { beforeEach, describe, expect, it } from "vitest";
import type { Backend, ExamSheetInput } from "../types";
import { createMockBackend } from "./index";

/**
 * 데모 계정으로 로그인한다.
 * @param {Backend} backend - mock 백엔드
 * @param {string} email - 이메일
 * @returns {Promise<void>}
 */
async function signIn(backend: Backend, email: string) {
  await backend.auth.signInWithPassword({ email, password: "demo1234" });
}

const subjectiveInput = (answer2: string): ExamSheetInput => ({
  id: null,
  type: "subjective",
  title: "  산화 환원 확인  ",
  category: "과학 · 산화 환원",
  subject: "과학",
  choiceCount: null,
  judgeRule: "general",
  items: [
    {
      question: "전자를 잃는 반응은?",
      points: 1,
      acceptedAnswers: ["산화", "산화 반응"],
      choices: [],
      correctChoices: [],
      region: { x: 72, y: 186, w: 420, h: 54 },
    },
    {
      question: "전자를 얻는 반응은?",
      points: 1,
      acceptedAnswers: answer2 ? [answer2] : [],
      choices: [],
      correctChoices: [],
      region: { x: 72, y: 275, w: 300, h: 60 },
    },
  ],
});

describe("mock 시험지 양식: 작성 중 저장 → 출제 → 채점 제외", () => {
  let backend: Backend;
  beforeEach(async () => {
    backend = createMockBackend();
    await signIn(backend, "teacher@demo.com");
  });

  it("예시 양식: 유형별로 작성 중 1개, 나머지 출제", async () => {
    const subjective = await backend.examSheets.list("subjective");
    const objective = await backend.examSheets.list("objective");
    expect(subjective.filter((sheet) => sheet.status === "draft")).toHaveLength(
      1,
    );
    expect(objective.filter((sheet) => sheet.status === "draft")).toHaveLength(
      1,
    );
    expect(objective.every((sheet) => sheet.choiceCount === 4)).toBe(true);
    const detail = await backend.examSheets.get(subjective[0].id);
    expect(detail.items[0]).toMatchObject({
      questionNo: 1,
      acceptedAnswers: ["산화", "산화 반응"],
    });
  });

  it("빈 정답도 저장하지만 출제는 막고, 채운 뒤 출제하면 고칠 수 없다", async () => {
    const id = await backend.examSheets.save(subjectiveInput(""));
    const saved = await backend.examSheets.get(id);
    expect(saved).toMatchObject({
      title: "산화 환원 확인",
      status: "draft",
      questionCount: 2,
    });
    expect((await backend.examSheets.list("subjective"))[0].id).toBe(id);

    await expect(backend.examSheets.publish(id)).rejects.toMatchObject({
      code: "conflict",
      message: "2번 문항 기준 답안을 입력해주세요.",
    });
    await backend.examSheets.save({ ...subjectiveInput("환원"), id });
    await backend.examSheets.publish(id);
    expect((await backend.examSheets.get(id)).status).toBe("published");

    await expect(
      backend.examSheets.save({ ...subjectiveInput("환원"), id }),
    ).rejects.toMatchObject({ code: "conflict" });
    await expect(backend.examSheets.remove(id)).rejects.toMatchObject({
      code: "conflict",
    });
    await expect(backend.examSheets.publish(id)).rejects.toMatchObject({
      code: "conflict",
    });
  });

  it("채점 제외는 출제한 양식만, 한 번만", async () => {
    const id = await backend.examSheets.save(subjectiveInput("환원"));
    await expect(backend.examSheets.voidItem(id, 2)).rejects.toMatchObject({
      code: "conflict",
    });
    await backend.examSheets.publish(id);
    await backend.examSheets.voidItem(id, 2);
    const detail = await backend.examSheets.get(id);
    expect(detail.items.map((item) => item.voided)).toEqual([false, true]);
    await expect(backend.examSheets.voidItem(id, 2)).rejects.toMatchObject({
      code: "conflict",
    });
    await expect(backend.examSheets.voidItem(id, 9)).rejects.toMatchObject({
      code: "not_found",
    });
  });

  it("복사본은 작성 중, 채점 제외 표시는 복사하지 않고, 작성 중 양식은 삭제", async () => {
    const id = await backend.examSheets.save(subjectiveInput("환원"));
    await backend.examSheets.publish(id);
    await backend.examSheets.voidItem(id, 1);
    const copyId = await backend.examSheets.copy(id);
    const copy = await backend.examSheets.get(copyId);
    expect(copy).toMatchObject({
      title: "산화 환원 확인 (복사본)",
      status: "draft",
      publishedAt: null,
    });
    expect(copy.items.every((item) => !item.voided)).toBe(true);
    await backend.examSheets.remove(copyId);
    await expect(backend.examSheets.get(copyId)).rejects.toMatchObject({
      code: "not_found",
    });
  });

  it("객관식: 보기 수 4·5만, 복수 정답 정리, 빈 보기는 출제 불가", async () => {
    const objective = (
      choiceCount: number,
      choices: string[],
      correct: number[],
    ): ExamSheetInput => ({
      id: null,
      type: "objective",
      title: "객관식",
      category: "",
      subject: "",
      choiceCount,
      judgeRule: "general",
      items: [
        {
          question: "산화제는?",
          points: 1,
          acceptedAnswers: [],
          choices,
          correctChoices: correct,
          region: null,
        },
      ],
    });
    await expect(
      backend.examSheets.save(objective(3, ["a", "b", "c"], [0])),
    ).rejects.toMatchObject({ code: "invalid_value" });
    const id = await backend.examSheets.save(
      objective(5, ["a", "b", "", "d", "e"], [3, 0, 3]),
    );
    expect((await backend.examSheets.get(id)).items[0].correctChoices).toEqual([
      0, 3,
    ]);
    await expect(backend.examSheets.publish(id)).rejects.toMatchObject({
      message: "1번 문항 ③ 보기를 입력해주세요.",
    });
  });

  it("학생은 출제한 양식만 보고, 관리할 수 없다", async () => {
    const id = await backend.examSheets.save(subjectiveInput("환원"));
    await backend.auth.signOut();
    await signIn(backend, "student@demo.com");
    const list = await backend.examSheets.list("subjective");
    expect(list.every((sheet) => sheet.status === "published")).toBe(true);
    expect(list.some((sheet) => sheet.id === id)).toBe(false);
    await expect(backend.examSheets.get(list[0].id)).rejects.toMatchObject({
      code: "forbidden",
    });
    await expect(
      backend.examSheets.save(subjectiveInput("환원")),
    ).rejects.toMatchObject({ code: "forbidden" });
  });
});
