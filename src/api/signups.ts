import { backend } from "@/lib/backend";
import type { SignupType } from "@/lib/backend/types";

/*
 * 가입 신청 승인·거절. 권한(학생 신청: 선생님·관리자 / 선생님 신청: 관리자)은 백엔드가 검사한다.
 */

/**
 * 승인을 기다리는 가입 신청을 조회한다.
 * @param {SignupType} type - 가입 유형
 * @returns {Promise<import("@/lib/backend/types").SignupRequest[]>}
 */
export function fetchPendingSignups(type: SignupType) {
  return backend.signups.listPending(type);
}

/**
 * 가입 신청을 승인한다. 학생은 클래스를 배정한다.
 * @param {{ id: string, classId: string | null }} params
 * @returns {Promise<void>}
 */
export function approveSignup({
  id,
  classId,
}: {
  id: string;
  classId: string | null;
}) {
  return backend.signups.approve(id, classId);
}

/**
 * 가입 신청을 사유와 함께 거절한다.
 * @param {{ id: string, reason: string }} params
 * @returns {Promise<void>}
 */
export function rejectSignup({ id, reason }: { id: string; reason: string }) {
  return backend.signups.reject(id, reason);
}
