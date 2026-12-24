import type { CategoryGroup, TeacherAssignment } from "@/type";

/**
 * 그룹 관리(카테고리·담당 연결) 계산 모음. 화면 없이 테스트할 수 있게 순수 함수로 둔다.
 */

/** 과목과 단원을 잇는 구분자 (시험 카테고리 "과학 · 산화 환원") */
export const CATEGORY_SEPARATOR = " · ";

/**
 * 과목·단원으로 시험 카테고리 이름을 만든다.
 * @param {string} title - 과목 (예: 과학)
 * @param {string} unit - 단원 (예: 산화 환원)
 * @returns {string} 예: "과학 · 산화 환원"
 */
export const categoryName = (title: string, unit: string): string =>
  `${title}${CATEGORY_SEPARATOR}${unit}`;

/**
 * 카테고리 그룹 전체의 시험 카테고리 이름 목록 (담당 연결 선택지).
 * @param {CategoryGroup[]} groups - 카테고리 그룹
 * @returns {string[]} 과목 · 단원 이름
 */
export const categoryOptions = (groups: CategoryGroup[]): string[] =>
  groups.flatMap((group) =>
    group.units.map((unit) => categoryName(group.title, unit)),
  );

/**
 * 단원 이름 정리: 앞뒤 공백을 지우고 빈 값과 중복을 뺀다.
 * @param {string[]} units - 입력한 단원
 * @returns {string[]} 정리된 단원
 */
export const cleanUnits = (units: string[]): string[] => [
  ...new Set(units.map((unit) => unit.trim()).filter(Boolean)),
];

/**
 * 카테고리 저장 전 확인. 문제가 없으면 빈 문자열을 돌려준다.
 * @param {CategoryGroup[]} groups - 지금 있는 카테고리 그룹
 * @param {CategoryGroup} draft - 저장할 그룹
 * @param {string | null} original - 고치는 그룹의 원래 과목 이름 (새 그룹이면 null)
 * @returns {string} 오류 문구
 */
export function categoryError(
  groups: CategoryGroup[],
  draft: CategoryGroup,
  original: string | null,
): string {
  const title = draft.title.trim();
  if (!title) return "과목 이름을 적어 주세요.";
  if (groups.some((group) => group.title === title && group.title !== original))
    return "이미 있는 과목이에요.";
  if (cleanUnits(draft.units).length === 0)
    return "단원을 하나 이상 넣어 주세요.";
  return "";
}

/**
 * 같은 카테고리·클래스 담당 연결이 이미 있는지.
 * @param {TeacherAssignment[]} assignments - 지금 있는 담당 연결
 * @param {string} category - 시험 카테고리
 * @param {string} className - 클래스 이름
 * @returns {boolean}
 */
export const hasAssignment = (
  assignments: TeacherAssignment[],
  category: string,
  className: string,
): boolean =>
  assignments.some(
    (item) => item.category === category && item.className === className,
  );

/**
 * 과목 이름이 바뀌면 그 과목의 담당 연결 카테고리 이름도 함께 바꾼다.
 * @param {TeacherAssignment[]} assignments - 담당 연결
 * @param {string} from - 원래 과목 이름
 * @param {string} to - 새 과목 이름
 * @returns {TeacherAssignment[]}
 */
export function renameAssignments(
  assignments: TeacherAssignment[],
  from: string,
  to: string,
): TeacherAssignment[] {
  if (from === to) return assignments;
  const prefix = `${from}${CATEGORY_SEPARATOR}`;
  return assignments.map((item) =>
    item.category.startsWith(prefix)
      ? { ...item, category: `${to}${item.category.slice(from.length)}` }
      : item,
  );
}
