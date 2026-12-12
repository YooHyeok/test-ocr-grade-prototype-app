import { describe, expect, it } from "vitest";
import {
  autoMarks,
  buildGradingItems,
  currentMarks,
  emptyRecordFor,
  gradeVariants,
  paperToRecord,
  recordKey,
  scoreOf,
  toggleMark,
} from "./graded-sheet";

describe("채점 상태 만들기", () => {
  it("점수만큼 앞 문항부터 정답, 2번은 확인 필요, 자동채점은 명확히 인식한 정답만 ○", () => {
    const items = buildGradingItems({
      category: "고1 영어 · 단어",
      score: 60,
      status: "검토 필요",
    });
    expect(items).toHaveLength(5);
    expect(items[0]).toMatchObject({
      question: "'사과'를 영어로 쓰시오.",
      studentAnswer: "apple",
      isCorrect: true,
      recognized: true,
      mark: "o",
    });
    // 2번: 정답이지만 인식이 불명확해 자동 ○ 안 함
    expect(items[1]).toMatchObject({
      isCorrect: true,
      recognized: false,
      mark: null,
    });
    // 4번: 오답은 표시 없이 둔다
    expect(items[3]).toMatchObject({
      isCorrect: false,
      studentAnswer: "판독 불가",
      mark: null,
    });
    expect(currentMarks(items)).toEqual(["o", null, "o", null, null]);
  });

  it("채점 완료된 기록은 정답을 모두 ○", () => {
    const items = buildGradingItems({
      category: "고1 영어 · 단어",
      score: 60,
      status: "채점 완료",
    });
    expect(currentMarks(items)).toEqual(["o", "o", "o", null, null]);
    expect(autoMarks(items)).toEqual(["o", null, "o", null, null]);
  });

  it("모르는 카테고리는 기본 문항(산화 환원)으로", () => {
    const items = buildGradingItems({
      category: "없는 과목",
      score: 0,
      status: "검토 필요",
    });
    expect(items[0].question).toBe("전자를 잃는 반응을 무엇이라고 하는가?");
  });
});

describe("점수·표시", () => {
  it("○ 개수로 100점 만점", () => {
    expect(scoreOf(["o", "x", "o", null])).toBe(50);
    expect(scoreOf([])).toBe(0);
  });

  it("○/× 표시, 같은 표시를 다시 누르면 지움 (원본은 그대로)", () => {
    const items = buildGradingItems({
      category: "국어 · 맞춤법",
      score: 0,
      status: "검토 필요",
    });
    const marked = toggleMark(items, 0, "x");
    expect(marked[0].mark).toBe("x");
    expect(items[0].mark).toBeNull();
    expect(toggleMark(marked, 0, "x")[0].mark).toBeNull();
    expect(toggleMark(marked, 0, "o")[0].mark).toBe("o");
  });

  it("선택 인쇄 3종: 원본(표시·점수 없음) / 자동채점 / 수동채점", () => {
    const items = toggleMark(
      buildGradingItems({
        category: "고1 영어 · 단어",
        score: 60,
        status: "검토 필요",
      }),
      1,
      "o",
    );
    const [original, auto, manual] = gradeVariants(items);
    expect(original).toMatchObject({
      key: "original",
      marks: [null, null, null, null, null],
      score: null,
    });
    expect(auto).toMatchObject({ key: "auto", score: 40 });
    expect(manual).toMatchObject({
      key: "manual",
      marks: ["o", "o", "o", null, null],
      score: 60,
    });
  });
});

describe("기록 변환", () => {
  it("키는 채점일 + 학생", () => {
    expect(recordKey({ date: "06.01 16:42", student: "유재혁" })).toBe(
      "06.01 16:42-유재혁",
    );
  });

  it("채점 기록이 없는 학생은 빈 기록", () => {
    expect(emptyRecordFor("김의수")).toMatchObject({
      student: "김의수",
      paper: "최근 시험지",
      score: 0,
      status: "검토 필요",
    });
  });

  it("내 시험지 → 채점 기록 모양", () => {
    const record = paperToRecord(
      {
        id: 2,
        title: "영어 단어 주간 테스트",
        category: "고1 영어 · 단어",
        uploaded: "05.31 19:20",
        date: "2026-05-31",
        status: "채점 완료",
        score: 80,
      },
      "유재혁",
    );
    expect(record).toMatchObject({
      student: "유재혁",
      paper: "영어 단어 주간 테스트",
      score: 80,
      status: "채점 완료",
    });
    expect(
      paperToRecord(
        {
          id: 1,
          title: "t",
          category: "c",
          uploaded: "u",
          date: "d",
          status: "업로드 완료",
        },
        "유재혁",
      ),
    ).toMatchObject({ score: 0, status: "검토 필요" });
  });
});
