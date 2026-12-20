import { useMemo } from "react";
import { useCurrentProfile } from "@/hooks/use-current-profile";
import { teacherOf, todayIso } from "@/lib/counsel";
import { termOf } from "@/lib/student-history";
import {
  useClasses,
  useFeedbackRequests,
  useMeetings,
  useSchedules,
} from "@/store/counsel";

/** 일정이 등록되지 않은 계정이 볼 데모 선생님 */
const DEMO_TEACHER = "전선생";

/**
 * 상담 요청을 받는 선생님 (로그인한 선생님).
 * 출강 일정이 없는 계정은 데모 선생님 화면을 보여준다. TODO: 선생님 계정과 일정 연동
 * @returns {string}
 */
export function useCounselTeacher() {
  const name = useCurrentProfile()?.name;
  const schedules = useSchedules();
  return name && schedules[name] ? name : DEMO_TEACHER;
}

/**
 * 학생의 담당 선생님 (이번 학기 클래스 기준, 없으면 데모 선생님)
 * @param {string} student - 학생 이름
 * @returns {string}
 */
export function useTeacherOf(student: string) {
  const classes = useClasses();
  return useMemo(
    () => teacherOf(classes, student, termOf(todayIso()), DEMO_TEACHER),
    [classes, student],
  );
}

/**
 * 로그인한 선생님이 아직 처리하지 않은 상담 (답변 대기 피드백 요청, 수락 대기 면담)
 * @returns {{ requests: number, meetings: number, total: number }}
 */
export function useCounselWaiting() {
  const teacher = useCounselTeacher();
  const requests = useFeedbackRequests();
  const meetings = useMeetings();
  return useMemo(() => {
    const waitingRequests = requests.filter(
      (item) => item.teacher === teacher && !item.answer,
    ).length;
    const waitingMeetings = meetings.filter(
      (item) => item.teacher === teacher && item.status === "pending",
    ).length;
    return {
      requests: waitingRequests,
      meetings: waitingMeetings,
      total: waitingRequests + waitingMeetings,
    };
  }, [teacher, requests, meetings]);
}
