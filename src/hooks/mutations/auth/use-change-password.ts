import { useMutation, useQueryClient } from "@tanstack/react-query";
import { changePassword } from "@/api/auth";
import { QUERY_KEYS } from "@/lib/constants";
import type { MutationCallbacks } from "@/type";

/**
 * 비밀번호 변경 mutation. (현재 비밀번호 확인 후 변경, 첫 로그인 변경 필요 상태도 풀린다)
 * @param {MutationCallbacks} [callbacks]
 * @returns {import("@tanstack/react-query").UseMutationResult}
 */
export function useChangePassword(callbacks?: MutationCallbacks) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: changePassword,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.profile.all });
      callbacks?.onSuccess?.();
    },
    onError: (error) => callbacks?.onError?.(error),
  });
}
