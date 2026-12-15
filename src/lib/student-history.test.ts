import { describe, expect, it } from "vitest";
import { GRADING_RECORDS } from "./mock-data";
import {
  ALL_HISTORY_FILTER,
  buildStudentHistory,
  filterHistory,
  historyOptions,
  summarizeHistory,
  termLabel,
  termOf,
} from "./student-history";

const paperName = (category: string) => `${category} 시험지`;

describe("학기", () => {
  it("3~8월은 1학기, 9~2월은 2학기 (1·2월은 전년도 2학기)", () => {
    expect(termOf("2026-03-17")).toBe("2026-1");
    expect(termOf("2026-08-31")).toBe("2026-1");
    expect(termOf("2026-09-15")).toBe("2026-2");
    expect(termOf("2027-02-10")).toBe("2026-2");
  });

  it("학기 이름", () => {
    expect(termLabel("2026-1")).toBe("2026년 1학기");
  });
});

describe("학생 채점 이력", () => {
  it("지금 기록 + 지난 학기 데모 9건, 최신순, 학기 키 포함", () => {
    const history = buildStudentHistory("유재혁", GRADING_RECORDS, paperName);
    expect(history).toHaveLength(10);
    expect(history[0].iso >= history[1].iso).toBe(true);
    // 유재혁의 실제 채점 기록(06.01)은 지난 학기 데모보다 날짜가 앞서므로 맨 위가 아니다
    const real = history.find((item) => item.iso === "2026-06-01");
    expect(real?.record.paper).toBe("산화 환원 미니테스트");
    expect(real?.record.status).toBe("채점 완료");
    expect(history.every((item) => item.term === termOf(item.iso))).toBe(true);
  });

  it("지난 학기 클래스는 한 학년 아래 (고2 과학 → 고1 과학)", () => {
    const history = buildStudentHistory("유재혁", GRADING_RECORDS, paperName);
    const prev = history.filter((item) => item.term === "2025-2");
    expect(prev).toHaveLength(3);
    expect(prev.every((item) => item.record.className === "고1 과학")).toBe(
      true,
    );
  });

  it("기록 없는 학생도 데모 이력으로 열린다", () => {
    const history = buildStudentHistory("없는학생", GRADING_RECORDS, paperName);
    expect(history).toHaveLength(9);
    expect(history.every((item) => item.record.student === "없는학생")).toBe(
      true,
    );
  });

  it("같은 이름이면 같은 점수 (이름으로 정해지는 데모)", () => {
    const a = buildStudentHistory("김의수", GRADING_RECORDS, paperName);
    const b = buildStudentHistory("김의수", GRADING_RECORDS, paperName);
    expect(a.map((item) => item.record.score)).toEqual(
      b.map((item) => item.record.score),
    );
  });
});

describe("필터·요약", () => {
  const history = buildStudentHistory("유재혁", GRADING_RECORDS, paperName);

  it("년도·학기·클래스로 거른다", () => {
    expect(
      filterHistory(history, { ...ALL_HISTORY_FILTER, year: "2025" }),
    ).toHaveLength(3);
    expect(
      filterHistory(history, { ...ALL_HISTORY_FILTER, term: "2" }).every(
        (item) => item.term.endsWith("-2"),
      ),
    ).toBe(true);
    expect(
      filterHistory(history, { ...ALL_HISTORY_FILTER, className: "고1 과학" }),
    ).toHaveLength(3);
    expect(filterHistory(history, ALL_HISTORY_FILTER)).toHaveLength(10);
  });

  it("횟수·평균·최근 점수", () => {
    const summary = summarizeHistory(history);
    expect(summary.count).toBe(10);
    expect(summary.latest).toBe(history[0].record.score);
    expect(summary.average).toBe(
      Math.round(history.reduce((s, i) => s + i.record.score, 0) / 10),
    );
    expect(summarizeHistory([])).toEqual({
      count: 0,
      average: 0,
      latest: null,
    });
  });

  it("필터 선택지", () => {
    const options = historyOptions(history);
    expect(options.years).toEqual(["2026", "2025"]);
    expect(options.classes).toEqual(["고2 과학", "고1 과학"]);
    expect(options.terms).toContain("2026-1");
  });
});
