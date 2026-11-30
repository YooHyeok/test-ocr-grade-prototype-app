import { useQuery } from "@tanstack/react-query";
import { fetchStudents } from "@/api/academy";
import { QUERY_KEYS } from "@/lib/constants";

/**
 * 소속 학원의 학생 명부.
 * @param {boolean} [enabled] - 조회 여부 (기본 true)
 * @returns {import("@tanstack/react-query").UseQueryResult<import("@/lib/backend/types").StudentSummary[]>}
 */
export function useStudentsData(enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.academy.students,
    queryFn: fetchStudents,
    enabled,
  });
}
