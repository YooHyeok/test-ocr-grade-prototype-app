import { backend } from "@/lib/backend";
import type { ExamSheetInput, SheetType } from "@/lib/backend/types";

/*
 * 시험지 양식. 관리(저장·출제·채점 제외·복사·삭제)는 선생님만, 권한·잠금은 백엔드가 검사한다.
 *   작성 중: 언제든 저장 / 출제: 학생에게 보이고 수정 불가, 잘못 낸 문항은 채점 제외
 */

/**
 * 소속 학원 양식 목록 (최근 수정 순, 학생은 출제한 것만)
 * @param {SheetType} type - 주관식/객관식
 * @returns {Promise<import("@/lib/backend/types").ExamSheetSummary[]>}
 */
export function fetchExamSheets(type: SheetType) {
  return backend.examSheets.list(type);
}

/**
 * 양식과 문항 (선생님)
 * @param {string} id - 양식 id
 * @returns {Promise<import("@/lib/backend/types").ExamSheetDetail>}
 */
export function fetchExamSheet(id: string) {
  return backend.examSheets.get(id);
}

/**
 * 작성 중 양식을 저장한다. (id가 null이면 새로 만든다)
 * @param {ExamSheetInput} input - 양식과 문항
 * @returns {Promise<string>} 양식 id
 */
export function saveExamSheet(input: ExamSheetInput) {
  return backend.examSheets.save(input);
}

/**
 * 출제한다. (되돌릴 수 없음)
 * @param {string} id - 양식 id
 * @returns {Promise<void>}
 */
export function publishExamSheet(id: string) {
  return backend.examSheets.publish(id);
}

/**
 * 출제한 양식의 문항을 채점 제외한다. (모두 정답 처리, 되돌릴 수 없음)
 * @param {{ id: string, questionNo: number }} target - 양식 id와 문항 번호
 * @returns {Promise<void>}
 */
export function voidExamSheetItem({
  id,
  questionNo,
}: {
  id: string;
  questionNo: number;
}) {
  return backend.examSheets.voidItem(id, questionNo);
}

/**
 * 양식을 복사해 새 양식(작성 중)을 만든다.
 * @param {string} id - 원본 양식 id
 * @returns {Promise<string>} 새 양식 id
 */
export function copyExamSheet(id: string) {
  return backend.examSheets.copy(id);
}

/**
 * 작성 중 양식을 삭제한다.
 * @param {string} id - 양식 id
 * @returns {Promise<void>}
 */
export function removeExamSheet(id: string) {
  return backend.examSheets.remove(id);
}
