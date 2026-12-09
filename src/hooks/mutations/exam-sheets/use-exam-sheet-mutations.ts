import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  copyExamSheet,
  publishExamSheet,
  removeExamSheet,
  saveExamSheet,
  voidExamSheetItem,
} from "@/api/exam-sheets";
import { QUERY_KEYS } from "@/lib/constants";

/**
 * 시험지 변경 뒤 목록·상세를 다시 불러온다.
 * @returns {() => Promise<void>}
 */
function useRefreshExamSheets() {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.examSheets.all });
}

/**
 * 작성 중 양식 저장 mutation. 성공하면 양식 id를 돌려준다.
 * @returns {import("@tanstack/react-query").UseMutationResult<string, Error, import("@/lib/backend/types").ExamSheetInput>}
 */
export function useSaveExamSheet() {
  const refresh = useRefreshExamSheets();
  return useMutation({ mutationFn: saveExamSheet, onSuccess: refresh });
}

/**
 * 출제 mutation. (되돌릴 수 없음)
 * @returns {import("@tanstack/react-query").UseMutationResult<void, Error, string>}
 */
export function usePublishExamSheet() {
  const refresh = useRefreshExamSheets();
  return useMutation({ mutationFn: publishExamSheet, onSettled: refresh });
}

/**
 * 문항 채점 제외 mutation. (되돌릴 수 없음)
 * @returns {import("@tanstack/react-query").UseMutationResult<void, Error, { id: string, questionNo: number }>}
 */
export function useVoidExamSheetItem() {
  const refresh = useRefreshExamSheets();
  return useMutation({ mutationFn: voidExamSheetItem, onSettled: refresh });
}

/**
 * 양식 복사 mutation. 성공하면 새 양식 id를 돌려준다.
 * @returns {import("@tanstack/react-query").UseMutationResult<string, Error, string>}
 */
export function useCopyExamSheet() {
  const refresh = useRefreshExamSheets();
  return useMutation({ mutationFn: copyExamSheet, onSuccess: refresh });
}

/**
 * 작성 중 양식 삭제 mutation.
 * @returns {import("@tanstack/react-query").UseMutationResult<void, Error, string>}
 */
export function useRemoveExamSheet() {
  const refresh = useRefreshExamSheets();
  return useMutation({ mutationFn: removeExamSheet, onSuccess: refresh });
}
