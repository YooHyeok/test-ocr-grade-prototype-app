import { backend } from "@/lib/backend";
import type { CreateUserInput } from "@/lib/backend/types";

/*
 * 사용자 관리 (계정 직접 추가·잠금 해제·비밀번호 재설정). 권한은 백엔드가 검사한다.
 *   관리자: 같은 학원 선생님·학생 / 선생님: 같은 학원 학생
 */

/**
 * 소속 학원 선생님 계정을 조회한다. (관리자용)
 * @returns {Promise<import("@/lib/backend/types").UserSummary[]>}
 */
export function fetchTeachers() {
  return backend.users.listTeachers();
}

/**
 * 계정을 직접 만든다. 임시 비밀번호는 응답에서 한 번만 받는다.
 * @param {CreateUserInput} input - 계정 정보
 * @returns {Promise<{ tempPassword: string }>}
 */
export function createUser(input: CreateUserInput) {
  return backend.users.create(input);
}

/**
 * 로그인 잠금을 푼다.
 * @param {string} profileId - 계정 id
 * @returns {Promise<void>}
 */
export function unlockUser(profileId: string) {
  return backend.users.unlock(profileId);
}

/**
 * 비밀번호를 잊은 사용자에게 새 임시 비밀번호를 발급한다. (잠금도 함께 풀림)
 * @param {string} profileId - 계정 id
 * @returns {Promise<{ tempPassword: string }>}
 */
export function resetUserPassword(profileId: string) {
  return backend.users.resetPassword(profileId);
}
