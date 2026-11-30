import { backend } from "@/lib/backend";
import type { SignUpInput } from "@/lib/backend/types";

/**
 * 이메일·비밀번호로 로그인한다. (실제 처리는 설정된 백엔드 구현체가 담당)
 * 승인 대기·거절·잠긴 계정도 로그인은 되고, 화면에서 계정 상태 안내를 보여준다.
 * @param {object} params
 * @param {string} params.email - 이메일
 * @param {string} params.password - 비밀번호
 * @returns {Promise<import("@/lib/backend/types").AuthSession>}
 */
export function signInWithPassword({
  email,
  password,
}: {
  email: string;
  password: string;
}) {
  return backend.auth.signInWithPassword({ email, password });
}

/**
 * 로그아웃한다. 서버 요청이 실패해도 로컬 세션은 지운다.
 * @returns {Promise<void>}
 */
export function signOut() {
  return backend.auth.signOut();
}

/**
 * 회원가입(가입 신청). 승인 전까지는 학원 데이터에 접근할 수 없다. 로그인 상태로 바꾸지 않는다.
 * @param {SignUpInput} input - 가입 정보
 * @returns {Promise<void>}
 */
export function signUp(input: SignUpInput) {
  return backend.auth.signUp(input);
}

/**
 * 현재 비밀번호를 확인한 뒤 새 비밀번호로 바꾼다.
 * @param {{ currentPassword: string, newPassword: string }} input
 * @returns {Promise<void>}
 */
export function changePassword(input: {
  currentPassword: string;
  newPassword: string;
}) {
  return backend.auth.changePassword(input);
}
