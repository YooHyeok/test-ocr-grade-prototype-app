import { describe, expect, it } from "vitest";
import type { CategoryGroup, TeacherAssignment } from "@/type";
import {
  categoryError,
  categoryName,
  categoryOptions,
  cleanUnits,
  hasAssignment,
  renameAssignments,
} from "./groups";

const GROUPS: CategoryGroup[] = [
  { title: "국어", units: ["맞춤법", "고전 문학"] },
  { title: "과학", units: ["산화 환원"] },
];

const ASSIGNMENTS: TeacherAssignment[] = [
  {
    id: 1,
    category: "과학 · 산화 환원",
    className: "고2 과학",
    teacher: "전선생",
    role: "주 담당",
  },
  {
    id: 2,
    category: "국어 · 맞춤법",
    className: "중1 국어",
    teacher: "이선생",
    role: "보조",
  },
];

describe("카테고리 이름", () => {
  it("과목과 단원을 가운뎃점으로 잇는다", () => {
    expect(categoryName("과학", "산화 환원")).toBe("과학 · 산화 환원");
  });

  it("모든 그룹의 단원을 선택지로 펼친다", () => {
    expect(categoryOptions(GROUPS)).toEqual([
      "국어 · 맞춤법",
      "국어 · 고전 문학",
      "과학 · 산화 환원",
    ]);
  });

  it("단원의 공백·빈 값·중복을 정리한다", () => {
    expect(cleanUnits([" 단어 ", "", "숙어", "단어", "  "])).toEqual([
      "단어",
      "숙어",
    ]);
  });
});

describe("카테고리 저장 확인", () => {
  it("과목 이름이 비면 막는다", () => {
    expect(categoryError(GROUPS, { title: " ", units: ["a"] }, null)).toBe(
      "과목 이름을 적어 주세요.",
    );
  });

  it("다른 그룹과 과목 이름이 같으면 막는다", () => {
    expect(categoryError(GROUPS, { title: "국어", units: ["a"] }, null)).toBe(
      "이미 있는 과목이에요.",
    );
    expect(categoryError(GROUPS, { title: "국어", units: ["a"] }, "과학")).toBe(
      "이미 있는 과목이에요.",
    );
  });

  it("자기 자신을 고칠 때는 같은 이름이어도 된다", () => {
    expect(
      categoryError(GROUPS, { title: "국어", units: ["문법"] }, "국어"),
    ).toBe("");
  });

  it("단원이 하나도 없으면 막는다", () => {
    expect(categoryError(GROUPS, { title: "영어", units: [" "] }, null)).toBe(
      "단원을 하나 이상 넣어 주세요.",
    );
  });
});

describe("담당 연결", () => {
  it("같은 카테고리·클래스 연결을 찾는다", () => {
    expect(hasAssignment(ASSIGNMENTS, "과학 · 산화 환원", "고2 과학")).toBe(
      true,
    );
    expect(hasAssignment(ASSIGNMENTS, "과학 · 산화 환원", "중1 국어")).toBe(
      false,
    );
  });

  it("과목 이름을 바꾸면 그 과목 연결만 따라 바뀐다", () => {
    const renamed = renameAssignments(ASSIGNMENTS, "과학", "통합과학");
    expect(renamed.map((item) => item.category)).toEqual([
      "통합과학 · 산화 환원",
      "국어 · 맞춤법",
    ]);
  });

  it("과목 이름이 그대로면 같은 배열을 돌려준다", () => {
    expect(renameAssignments(ASSIGNMENTS, "과학", "과학")).toBe(ASSIGNMENTS);
  });
});
