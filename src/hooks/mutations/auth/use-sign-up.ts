import { useMutation } from "@tanstack/react-query";
import { signUp } from "@/api/auth";
import type { MutationCallbacks } from "@/type";

/**
 * 회원가입(가입 신청) mutation. 성공해도 로그인 상태로 바뀌지 않는다. (승인 대기)
 * @param {MutationCallbacks} [callbacks]
 * @returns {import("@tanstack/react-query").UseMutationResult}
 */
export function useSignUp(callbacks?: MutationCallbacks) {
  return useMutation({
    mutationFn: signUp,
    onSuccess: () => callbacks?.onSuccess?.(),
    onError: (error) => callbacks?.onError?.(error),
  });
}
