import { useMutation, useQueryClient } from "@tanstack/react-query";
import { saveNotifyPrefs } from "@/api/notifications";
import { QUERY_KEYS } from "@/lib/constants";
import type { MutationCallbacks } from "@/type";

/**
 * 알림 받는 방법 저장 mutation. 성공하면 저장된 설정을 다시 불러온다.
 * @param {MutationCallbacks} [callbacks]
 * @returns {import("@tanstack/react-query").UseMutationResult}
 */
export function useSaveNotifyPrefs(callbacks?: MutationCallbacks) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveNotifyPrefs,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.notifications.prefs,
      });
      callbacks?.onSuccess?.();
    },
    onError: (error) => callbacks?.onError?.(error),
  });
}
