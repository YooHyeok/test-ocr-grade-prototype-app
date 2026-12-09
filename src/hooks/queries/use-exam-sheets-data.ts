import { useQuery } from "@tanstack/react-query";
import { fetchExamSheet, fetchExamSheets } from "@/api/exam-sheets";
import { QUERY_KEYS } from "@/lib/constants";
import type { SheetType } from "@/lib/backend/types";

/**
 * 소속 학원 시험지 양식 목록 (최근 수정 순, 학생은 출제한 것만)
 * @param {SheetType} type - 주관식/객관식
 * @returns {import("@tanstack/react-query").UseQueryResult<import("@/lib/backend/types").ExamSheetSummary[]>}
 */
export function useExamSheetsData(type: SheetType) {
  return useQuery({
    queryKey: QUERY_KEYS.examSheets.list(type),
    queryFn: () => fetchExamSheets(type),
  });
}

/**
 * 시험지 양식과 문항 (선생님). id가 없으면 조회하지 않는다.
 * @param {string | null} id - 양식 id
 * @returns {import("@tanstack/react-query").UseQueryResult<import("@/lib/backend/types").ExamSheetDetail>}
 */
export function useExamSheetData(id: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.examSheets.detail(id ?? ""),
    queryFn: () => fetchExamSheet(id ?? ""),
    enabled: Boolean(id),
  });
}
