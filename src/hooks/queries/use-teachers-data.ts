import { useQuery } from "@tanstack/react-query";
import { fetchTeachers } from "@/api/users";
import { QUERY_KEYS } from "@/lib/constants";

/**
 * 소속 학원 선생님 계정. 관리자일 때만 조회한다.
 * @param {boolean} enabled - 조회 여부 (관리자)
 * @returns {import("@tanstack/react-query").UseQueryResult<import("@/lib/backend/types").UserSummary[]>}
 */
export function useTeachersData(enabled: boolean) {
  return useQuery({
    queryKey: QUERY_KEYS.users.teachers,
    queryFn: fetchTeachers,
    enabled,
  });
}
