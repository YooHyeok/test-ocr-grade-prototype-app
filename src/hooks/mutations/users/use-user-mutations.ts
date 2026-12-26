import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createUser, resetUserPassword, unlockUser } from "@/api/users";
import { QUERY_KEYS } from "@/lib/constants";

/**
 * 사용자 관리 변경 뒤 학생 명부·선생님 목록을 다시 불러온다.
 * @returns {() => Promise<void>}
 */
function useRefreshUsers() {
  const queryClient = useQueryClient();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.academy.students }),
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.users.teachers }),
    ]);
  };
}

/**
 * 계정 직접 추가 mutation. 성공하면 임시 비밀번호를 돌려준다.
 * @returns {import("@tanstack/react-query").UseMutationResult<{ tempPassword: string }, Error, import("@/lib/backend/types").CreateUserInput>}
 */
export function useCreateUser() {
  const refresh = useRefreshUsers();
  return useMutation({ mutationFn: createUser, onSuccess: refresh });
}

/**
 * 로그인 잠금 해제 mutation.
 * @returns {import("@tanstack/react-query").UseMutationResult<void, Error, string>}
 */
export function useUnlockUser() {
  const refresh = useRefreshUsers();
  return useMutation({ mutationFn: unlockUser, onSettled: refresh });
}

/**
 * 비밀번호 재설정 mutation. 성공하면 새 임시 비밀번호를 돌려준다.
 * @returns {import("@tanstack/react-query").UseMutationResult<{ tempPassword: string }, Error, string>}
 */
export function useResetUserPassword() {
  const refresh = useRefreshUsers();
  return useMutation({ mutationFn: resetUserPassword, onSettled: refresh });
}
