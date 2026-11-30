import { useQuery } from "@tanstack/react-query";
import { fetchPendingSignups } from "@/api/signups";
import { QUERY_KEYS } from "@/lib/constants";
import type { SignupType } from "@/lib/backend/types";

/**
 * 승인을 기다리는 가입 신청.
 * @param {SignupType} type - 가입 유형
 * @returns {import("@tanstack/react-query").UseQueryResult<import("@/lib/backend/types").SignupRequest[]>}
 */
export function usePendingSignupsData(type: SignupType) {
  return useQuery({
    queryKey: QUERY_KEYS.signups.pending(type),
    queryFn: () => fetchPendingSignups(type),
  });
}
