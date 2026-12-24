import { create } from "zustand";
import { combine, devtools } from "zustand/middleware";
import { cleanUnits, renameAssignments } from "@/lib/groups";
import { CATEGORY_GROUPS, TEACHER_ASSIGNMENTS } from "@/lib/mock-data";
import type { CategoryGroup, TeacherAssignment } from "@/type";

/**
 * 그룹 관리 › 카테고리 탭 데이터: 시험 카테고리 그룹과 클래스별 담당 선생님 연결.
 * TODO: 카테고리·담당 API 연동 시 서버 상태(TanStack Query)로 교체
 */
type State = {
  categories: CategoryGroup[];
  assignments: TeacherAssignment[];
  /** 새 담당 연결 id */
  seq: number;
};

/** 담당 연결을 만들 때 받는 값 */
export type AssignmentInput = Omit<TeacherAssignment, "id">;

const useGroupsStore = create(
  devtools(
    combine(
      {
        categories: CATEGORY_GROUPS,
        assignments: TEACHER_ASSIGNMENTS,
        seq: 100,
      } as State,
      (set) => ({
        actions: {
          /**
           * 카테고리 그룹 추가·수정. 과목 이름이 바뀌면 담당 연결 이름도 따라 바꾼다.
           * @param {string | null} original - 고치는 그룹의 원래 과목 이름 (새 그룹이면 null)
           * @param {CategoryGroup} group - 저장할 그룹
           * @returns {void}
           */
          saveCategory: (original: string | null, group: CategoryGroup) =>
            set((state) => {
              const next = {
                title: group.title.trim(),
                units: cleanUnits(group.units),
              };
              if (original === null)
                return { categories: [...state.categories, next] };
              return {
                categories: state.categories.map((item) =>
                  item.title === original ? next : item,
                ),
                assignments: renameAssignments(
                  state.assignments,
                  original,
                  next.title,
                ),
              };
            }),
          /**
           * 카테고리 그룹 삭제 (담당 연결은 남긴다)
           * @param {string} title - 과목 이름
           * @returns {void}
           */
          removeCategory: (title: string) =>
            set((state) => ({
              categories: state.categories.filter(
                (item) => item.title !== title,
              ),
            })),
          /**
           * 담당 연결 추가
           * @param {AssignmentInput} input - 카테고리·클래스·선생님·역할
           * @returns {void}
           */
          addAssignment: (input: AssignmentInput) =>
            set((state) => ({
              assignments: [...state.assignments, { ...input, id: state.seq }],
              seq: state.seq + 1,
            })),
          /**
           * 담당 연결 한 건의 선생님·역할 변경
           * @param {number} id - 담당 연결 id
           * @param {Partial<AssignmentInput>} patch - 바꿀 값
           * @returns {void}
           */
          updateAssignment: (id: number, patch: Partial<AssignmentInput>) =>
            set((state) => ({
              assignments: state.assignments.map((item) =>
                item.id === id ? { ...item, ...patch } : item,
              ),
            })),
          /**
           * 담당 연결 해제
           * @param {number} id - 담당 연결 id
           * @returns {void}
           */
          removeAssignment: (id: number) =>
            set((state) => ({
              assignments: state.assignments.filter((item) => item.id !== id),
            })),
        },
      }),
    ),
    { name: "groups" },
  ),
);

/**
 * 시험 카테고리 그룹 목록
 * @returns {CategoryGroup[]}
 */
export const useCategories = () => useGroupsStore((state) => state.categories);

/**
 * 클래스별 담당 선생님 연결 목록
 * @returns {TeacherAssignment[]}
 */
export const useAssignments = () =>
  useGroupsStore((state) => state.assignments);

/**
 * 카테고리·담당 연결 변경 함수 모음
 * @returns {object} actions
 */
export const useGroupsActions = () => useGroupsStore((state) => state.actions);
