import { useQuery } from "@tanstack/react-query";
import { fetchClasses } from "@/api/academy";
import { QUERY_KEYS } from "@/lib/constants";

/**
 * 소속 학원의 클래스 목록.
 * @returns {import("@tanstack/react-query").UseQueryResult<import("@/lib/backend/types").ClassInfo[]>}
 */
export function useClassesData() {
  return useQuery({
    queryKey: QUERY_KEYS.academy.classes,
    queryFn: fetchClasses,
  });
}
