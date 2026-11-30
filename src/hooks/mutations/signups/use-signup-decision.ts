import { useMutation, useQueryClient } from "@tanstack/react-query";
import { approveSignup, rejectSignup } from "@/api/signups";
import { QUERY_KEYS } from "@/lib/constants";
import type { MutationCallbacks } from "@/type";

/**
 * 가입 신청 처리 mutation 공통 처리. 성공·실패와 관계없이 신청 목록과 학생 명부를 다시 불러온다.
 * (다른 선생님이 먼저 처리한 경우에도 실제 상태가 보이도록)
 * @template TVariables 요청 값 타입
 * @param {(variables: TVariables) => Promise<void>} mutationFn - 백엔드 호출
 * @param {MutationCallbacks} [callbacks]
 * @returns {import("@tanstack/react-query").UseMutationResult<void, Error, TVariables>}
 */
function useSignupMutation<TVariables>(
  mutationFn: (variables: TVariables) => Promise<void>,
  callbacks?: MutationCallbacks,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => callbacks?.onSuccess?.(),
    onError: (error) => callbacks?.onError?.(error),
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.signups.all }),
        queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.academy.students,
        }),
      ]);
      callbacks?.onSettled?.();
    },
  });
}

/**
 * 가입 승인 mutation.
 * @param {MutationCallbacks} [callbacks]
 * @returns {import("@tanstack/react-query").UseMutationResult}
 */
export function useApproveSignup(callbacks?: MutationCallbacks) {
  return useSignupMutation(approveSignup, callbacks);
}

/**
 * 가입 거절 mutation.
 * @param {MutationCallbacks} [callbacks]
 * @returns {import("@tanstack/react-query").UseMutationResult}
 */
export function useRejectSignup(callbacks?: MutationCallbacks) {
  return useSignupMutation(rejectSignup, callbacks);
}
