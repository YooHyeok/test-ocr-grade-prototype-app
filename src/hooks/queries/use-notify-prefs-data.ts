import { useQuery } from "@tanstack/react-query";
import { fetchNotifyPrefs } from "@/api/notifications";
import { QUERY_KEYS } from "@/lib/constants";

/**
 * 내 알림 받는 방법 설정. 저장한 적이 없으면 data가 null이다.
 * @returns {import("@tanstack/react-query").UseQueryResult<import("@/lib/backend/types").NotifyPrefs | null>}
 */
export function useNotifyPrefsData() {
  return useQuery({
    queryKey: QUERY_KEYS.notifications.prefs,
    queryFn: fetchNotifyPrefs,
  });
}
