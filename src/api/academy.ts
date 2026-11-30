import { backend } from "@/lib/backend";

/*
 * 학원 (학원 코드 확인, 클래스, 학생 명부). 실제 처리는 설정된 백엔드 구현체가 담당한다.
 */

/**
 * 학원 코드로 학원명을 찾는다. (로그인 전 회원가입 화면)
 * @param {string} code - 학원 코드
 * @returns {Promise<string | null>} 학원명, 없으면 null
 */
export function findAcademyByCode(code: string) {
  return backend.academy.findByCode(code);
}

/**
 * 소속 학원의 클래스 목록을 조회한다.
 * @returns {Promise<import("@/lib/backend/types").ClassInfo[]>}
 */
export function fetchClasses() {
  return backend.academy.listClasses();
}

/**
 * 소속 학원의 학생 명부를 조회한다.
 * @returns {Promise<import("@/lib/backend/types").StudentSummary[]>}
 */
export function fetchStudents() {
  return backend.academy.listStudents();
}
