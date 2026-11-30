import { backend } from "@/lib/backend";
import type { NotifyPrefs } from "@/lib/backend/types";

/**
 * 내 알림 받는 방법 설정을 조회한다. 저장한 적이 없으면 null.
 * @returns {Promise<NotifyPrefs | null>}
 */
export function fetchNotifyPrefs() {
  return backend.notifications.getPrefs();
}

/**
 * 내 알림 받는 방법 설정을 저장한다.
 * @param {NotifyPrefs} prefs - 알림 설정
 * @returns {Promise<void>}
 */
export function saveNotifyPrefs(prefs: NotifyPrefs) {
  return backend.notifications.savePrefs(prefs);
}
