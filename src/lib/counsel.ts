/**
 * 상담(시험별 피드백·피드백 요청·면담 신청)과 클래스·선생님 일정 계산. 프로토타입 counsel.js와 같은 규칙이다.
 * 면담 가능 시간 = 출강 시간 − 그 학기 수업 시간 − 휴무일, 확정된 면담과 겹치는 시각은 뺀다.
 * 정책(순번 범위, 학기 기준, 예약 기간)은 확정 전 임시다.
 * TODO: 상담 API 연동 시 서버 계산으로 교체
 */
import { termOf } from "@/lib/student-history";

/** 요일 이름 (Date.getDay 순서) */
export const DAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"] as const;
/** 화면에 보여줄 요일 순서 (월 → 일) */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;
/** 면담 시간 단위 (분) */
export const SLOT_STEP = 30;
/** 면담을 고를 수 있는 기간 (내일부터 N일) */
export const BOOKING_DAYS = 14;
/** 고를 수 있는 면담 길이 (분) */
export const MEETING_LENGTHS = [30, 60] as const;

/** 수업 시간 한 칸 */
export type ClassTime = { day: number; start: string; end: string };

/** 클래스 (년도·학기·학년·담당 선생님·수업 시간표·학생) */
export type ClassInfo = {
  id: number;
  name: string;
  year: number;
  term: 1 | 2;
  grade: string;
  teacher: string;
  times: ClassTime[];
  students: string[];
};

/** 출강 시간 */
export type WorkHours = { start: string; end: string };

/** 선생님 출강 일정 (요일별 시간)과 휴무일 */
export type TeacherSchedule = {
  /** 요일(0~6) → 출강 시간. 없으면 출강하지 않는 날 */
  days: Partial<Record<number, WorkHours>>;
  /** YYYY-MM-DD */
  holidays: string[];
};

/** pending: 수락 대기 / confirmed: 확정 / rejected: 거절 / proposed: 선생님이 다른 시간 제안 */
export type MeetingStatus = "pending" | "confirmed" | "rejected" | "proposed";

/** 면담 신청 */
export type Meeting = {
  id: number;
  student: string;
  teacher: string;
  /** 면담을 신청한 시험지 이름 */
  paper: string;
  topic: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM */
  start: string;
  /** 분 */
  length: number;
  /** 신청 시각 (ms). 먼저 신청한 순서를 정한다 */
  createdAt: number;
  status: MeetingStatus;
  proposal: { date: string; start: string } | null;
};

/** 학생이 채점 결과에서 보낸 피드백 요청 */
export type FeedbackRequest = {
  id: number;
  student: string;
  teacher: string;
  paper: string;
  /** 채점 기록 키 (recordKey) */
  recordKey: string;
  /** 궁금한 문항 번호 (1부터) */
  questions: number[];
  /** 내 공부 방식과 고민 */
  body: string;
  createdAt: number;
  answer: { text: string; at: number } | null;
};

/** 면담 시간 계산에 필요한 자료 */
export type ScheduleContext = {
  classes: ClassInfo[];
  schedules: Record<string, TeacherSchedule>;
  meetings: Meeting[];
};

/** 시간 구간 [시작, 끝] (분) */
export type TimeWindow = [number, number];

/**
 * 날짜를 YYYY-MM-DD로
 * @param {Date} date - 날짜
 * @returns {string}
 */
export function toIso(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/**
 * 오늘 날짜 (YYYY-MM-DD)
 * @returns {string}
 */
export function todayIso() {
  return toIso(new Date());
}

/**
 * 날짜에 N일을 더한다.
 * @param {string} iso - YYYY-MM-DD
 * @param {number} days - 더할 일수
 * @returns {string} YYYY-MM-DD
 */
export function addDays(iso: string, days: number) {
  const date = new Date(`${iso}T00:00:00`);
  date.setDate(date.getDate() + days);
  return toIso(date);
}

/**
 * 날짜의 요일 (0: 일요일)
 * @param {string} iso - YYYY-MM-DD
 * @returns {number}
 */
export function dayOf(iso: string) {
  return new Date(`${iso}T00:00:00`).getDay();
}

/**
 * "HH:MM" → 분
 * @param {string} time - 시각
 * @returns {number}
 */
export function toMinutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/**
 * 분 → "HH:MM"
 * @param {number} minutes - 분
 * @returns {string}
 */
export function toTime(minutes: number) {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

/**
 * 날짜를 "12.16 (수)"처럼 보여준다.
 * @param {string} iso - YYYY-MM-DD
 * @returns {string}
 */
export function dateLabel(iso: string) {
  return `${iso.slice(5, 7)}.${iso.slice(8, 10)} (${DAY_LABELS[dayOf(iso)]})`;
}

/**
 * 두 시간 구간이 겹치는지
 * @param {number} aStart - 시작(분)
 * @param {number} aEnd - 끝(분)
 * @param {number} bStart - 시작(분)
 * @param {number} bEnd - 끝(분)
 * @returns {boolean}
 */
export function overlaps(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number,
) {
  return aStart < bEnd && bStart < aEnd;
}

/**
 * 면담이 차지하는 시간 구간
 * @param {Pick<Meeting, "start" | "length">} meeting - 면담
 * @returns {TimeWindow}
 */
function spanOf(meeting: Pick<Meeting, "start" | "length">): TimeWindow {
  const start = toMinutes(meeting.start);
  return [start, start + meeting.length];
}

/**
 * 학기 키의 클래스인지 ("2026-2")
 * @param {ClassInfo} item - 클래스
 * @param {string} term - 학기 키
 * @returns {boolean}
 */
export function isClassInTerm(item: ClassInfo, term: string) {
  return `${item.year}-${item.term}` === term;
}

/**
 * 학생의 담당 선생님 (그 학기 클래스 기준, 없으면 기본 선생님)
 * @param {ClassInfo[]} classes - 클래스 목록
 * @param {string} student - 학생 이름
 * @param {string} term - 학기 키
 * @param {string} fallback - 클래스가 없을 때 선생님
 * @returns {string}
 */
export function teacherOf(
  classes: ClassInfo[],
  student: string,
  term: string,
  fallback: string,
) {
  return (
    classes.find(
      (item) => isClassInTerm(item, term) && item.students.includes(student),
    )?.teacher ?? fallback
  );
}

/**
 * 그날 선생님의 수업 (시작 시각 순)
 * @param {ClassInfo[]} classes - 클래스 목록
 * @param {string} teacher - 선생님
 * @param {string} iso - YYYY-MM-DD
 * @returns {{ name: string, start: string, end: string }[]}
 */
export function classesOn(classes: ClassInfo[], teacher: string, iso: string) {
  const day = dayOf(iso);
  const term = termOf(iso);
  return classes
    .filter((item) => item.teacher === teacher && isClassInTerm(item, term))
    .flatMap((item) =>
      item.times
        .filter((time) => time.day === day)
        .map((time) => ({ name: item.name, start: time.start, end: time.end })),
    )
    .sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
}

/**
 * 선생님의 하루 면담 가능 구간 (출강 시간 − 수업 시간, 휴무일이면 없음)
 * @param {Pick<ScheduleContext, "classes" | "schedules">} ctx - 클래스·일정
 * @param {string} teacher - 선생님
 * @param {string} iso - YYYY-MM-DD
 * @returns {TimeWindow[]}
 */
export function freeWindows(
  ctx: Pick<ScheduleContext, "classes" | "schedules">,
  teacher: string,
  iso: string,
): TimeWindow[] {
  const schedule = ctx.schedules[teacher];
  if (!schedule || schedule.holidays.includes(iso)) return [];
  const work = schedule.days[dayOf(iso)];
  if (!work) return [];
  const end = toMinutes(work.end);
  const windows: TimeWindow[] = [];
  let cursor = toMinutes(work.start);
  for (const busy of classesOn(ctx.classes, teacher, iso)) {
    const busyStart = toMinutes(busy.start);
    if (busyStart > cursor) windows.push([cursor, Math.min(busyStart, end)]);
    cursor = Math.max(cursor, toMinutes(busy.end));
  }
  if (cursor < end) windows.push([cursor, end]);
  return windows.filter(([a, b]) => b > a);
}

/**
 * 면담 시작 가능 시각 (길이만큼 빈 시간이 이어지고, 확정된 면담과 안 겹치는 시각)
 * @param {ScheduleContext} ctx - 클래스·일정·면담
 * @param {string} teacher - 선생님
 * @param {string} iso - YYYY-MM-DD
 * @param {number} length - 면담 길이(분)
 * @returns {number[]} 시작 시각(분)
 */
export function slotStarts(
  ctx: ScheduleContext,
  teacher: string,
  iso: string,
  length: number,
) {
  const confirmed = ctx.meetings
    .filter(
      (m) =>
        m.teacher === teacher && m.status === "confirmed" && m.date === iso,
    )
    .map(spanOf);
  return freeWindows(ctx, teacher, iso).flatMap(([start, end]) => {
    const starts: number[] = [];
    for (let at = start; at + length <= end; at += SLOT_STEP) {
      if (!confirmed.some(([a, b]) => overlaps(at, at + length, a, b)))
        starts.push(at);
    }
    return starts;
  });
}

/**
 * 면담을 고를 수 있는 날짜 (내일부터 N일 중 빈 시간이 있는 출강일)
 * @param {Pick<ScheduleContext, "classes" | "schedules">} ctx - 클래스·일정
 * @param {string} teacher - 선생님
 * @param {string} today - 오늘 (YYYY-MM-DD)
 * @returns {string[]} YYYY-MM-DD
 */
export function bookableDates(
  ctx: Pick<ScheduleContext, "classes" | "schedules">,
  teacher: string,
  today: string,
) {
  const dates: string[] = [];
  for (let i = 1; i <= BOOKING_DAYS; i += 1) {
    const iso = addDays(today, i);
    if (freeWindows(ctx, teacher, iso).length > 0) dates.push(iso);
  }
  return dates;
}

/**
 * 수락 대기 중인 면담 중 시간이 겹치는 것 (같은 선생님·같은 날)
 * @param {Meeting[]} meetings - 면담 목록
 * @param {Pick<Meeting, "teacher" | "date" | "start" | "length">} meeting - 기준 면담
 * @param {number} [excludeId] - 뺄 면담 id
 * @returns {Meeting[]}
 */
export function pendingOverlaps(
  meetings: Meeting[],
  meeting: Pick<Meeting, "teacher" | "date" | "start" | "length">,
  excludeId?: number,
) {
  const [start, end] = spanOf(meeting);
  return meetings.filter(
    (m) =>
      m.id !== excludeId &&
      m.teacher === meeting.teacher &&
      m.date === meeting.date &&
      m.status === "pending" &&
      overlaps(start, end, ...spanOf(m)),
  );
}

/**
 * 내 면담 대기 순번 문구: 먼저 신청한 사람이 있으면 "내 앞으로", 없으면 "내 뒤로"
 * @param {Meeting[]} meetings - 면담 목록
 * @param {Meeting} meeting - 내 면담
 * @returns {string}
 */
export function queueText(meetings: Meeting[], meeting: Meeting) {
  const others = pendingOverlaps(meetings, meeting, meeting.id);
  const ahead = others.filter((m) => m.createdAt < meeting.createdAt).length;
  const behind = others.length - ahead;
  if (ahead) return `내 앞으로 ${ahead}명 예약 대기 중`;
  if (behind) return `내 뒤로 ${behind}명 예약 대기 중`;
  return "같은 시간에 대기 중인 신청이 없어요";
}

/**
 * 수락 대기 면담이 이미 확정된 면담과 겹치는지 (겹치면 수락할 수 없다)
 * @param {Meeting[]} meetings - 면담 목록
 * @param {Meeting} meeting - 볼 면담
 * @returns {boolean}
 */
export function clashesWithConfirmed(meetings: Meeting[], meeting: Meeting) {
  if (meeting.status !== "pending") return false;
  const [start, end] = spanOf(meeting);
  return meetings.some(
    (other) =>
      other.id !== meeting.id &&
      other.status === "confirmed" &&
      other.teacher === meeting.teacher &&
      other.date === meeting.date &&
      overlaps(start, end, ...spanOf(other)),
  );
}

/**
 * 클래스 수업 시간을 "월 18:00~19:30" 목록으로
 * @param {ClassTime[]} times - 수업 시간
 * @returns {string[]}
 */
export function timeLabels(times: ClassTime[]) {
  return times.map(
    (time) => `${DAY_LABELS[time.day]} ${time.start}~${time.end}`,
  );
}
