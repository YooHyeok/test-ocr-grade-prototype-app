import { useMutation } from "@tanstack/react-query";
import { findAcademyByCode } from "@/api/academy";

/**
 * 학원 코드 확인 mutation. (회원가입 화면의 확인 버튼)
 * @returns {import("@tanstack/react-query").UseMutationResult<string | null, Error, string>}
 */
export function useFindAcademy() {
  return useMutation({ mutationFn: findAcademyByCode });
}
