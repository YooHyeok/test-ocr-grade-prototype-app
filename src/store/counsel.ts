import { useMemo } from "react";
import { create } from "zustand";
import { combine, devtools } from "zustand/middleware";
import {
  bookableDates,
  freeWindows,
  toIso,
  toMinutes,
  toTime,
  type ClassInfo,
  type FeedbackRequest,
  type Meeting,
  type ScheduleContext,
  type TeacherSchedule,
  type WorkHours,
} from "@/lib/counsel";
import { CLASSES, DEMO_STUDENT, TEACHER_SCHEDULES } from "@/lib/mock-data";

/**
 * 상담 데이터: 시험별 선생님 피드백, 피드백 요청, 면담 신청, 클래스, 선생님 출강 일정.
 * 채점 모달·학생 상세(선생님), 채점 결과·내 상담(학생), 상담 요청, 그룹 관리가 함께 쓴다.
 * 정책(대기 순번 범위, 학기 기준, 예약 기간)은 확정 전 임시다.
 * TODO: 상담 API 연동 시 서버 상태(TanStack Query)로 교체
 */
type State = {
  /** 채점 기록 키 → 시험별 선생님 피드백 (학생 본인과 선생님만 본다) */
  examFeedback: Record<string, string>;
  feedbackRequests: FeedbackRequest[];
  meetings: Meeting[];
  classes: ClassInfo[];
  schedules: Record<string, TeacherSchedule>;
  /** 새 항목 id */
  seq: number;
};

/** 피드백 요청을 보낼 때 받는 값 */
export type FeedbackRequestInput = Omit<
  FeedbackRequest,
  "id" | "createdAt" | "answer"
>;

/** 면담을 신청할 때 받는 값 */
export type MeetingInput = Omit<
  Meeting,
  "id" | "createdAt" | "status" | "proposal"
>;

const DAY_MS = 86_400_000;

/**
 * 데모 상담 데이터 (오늘 날짜 기준으로 면담 날짜를 잡는다). 프로토타입 csSeed와 같은 구성이다.
 * - 허재녕과 데모 학생이 같은 시간에 대기 → 데모 학생은 "내 앞으로 1명"
 * - 허재녕의 확정 면담 1건
 * @returns {State}
 */
function seed(): State {
  const now = Date.now();
  const today = toIso(new Date());
  const ctx = { classes: CLASSES, schedules: TEACHER_SCHEDULES };
  const dates = bookableDates(ctx, "전선생", today);
  const d1 = dates[0] ?? today;
  const d2 = dates[2] ?? dates[1] ?? d1;
  const first = freeWindows(ctx, "전선생", d1)[0]?.[0] ?? toMinutes("15:00");
  return {
    examFeedback: {
      "06.01 16:42-유재혁":
        "산화·환원 개념은 정확하게 알고 있어요. 산화수를 구할 때 부호를 자주 놓치니, 문제를 풀고 나서 원소별 산화수 합이 0인지 꼭 확인해 보세요.",
      [`05.30 19:10-${DEMO_STUDENT}`]:
        "숙어 뜻은 잘 외웠어요. 비슷한 숙어(look for / look after)를 헷갈렸으니 예문과 함께 짝지어 외워 보면 좋겠어요.",
    },
    feedbackRequests: [
      {
        id: 1,
        student: DEMO_STUDENT,
        teacher: "전선생",
        paper: "영어 숙어 쪽지시험",
        recordKey: `05.30 19:10-${DEMO_STUDENT}`,
        questions: [3],
        body: "숙어를 뜻만 외워서 풀고 있어요. 문장 속에 나오면 막히는데 어떻게 공부하면 좋을까요?",
        createdAt: now - 3 * DAY_MS,
        answer: {
          text: "뜻보다 '어떤 문장에서 쓰이는지'를 먼저 익혀 보세요. 숙어마다 예문을 하나씩 소리 내어 읽고, 다음 날 예문만 보고 뜻을 떠올리는 순서로 연습하면 처음 보는 문장에서도 알아볼 수 있어요.",
          at: now - 2 * DAY_MS,
        },
      },
      {
        id: 2,
        student: "허재녕",
        teacher: "전선생",
        paper: "산화 환원 미니테스트",
        recordKey: "06.01 16:31-허재녕",
        questions: [2, 5],
        body: "산화와 환원을 자꾸 반대로 써요. 외우는 요령이 있을까요?",
        createdAt: now - DAY_MS,
        answer: null,
      },
    ],
    meetings: [
      {
        id: 1,
        student: "허재녕",
        teacher: "전선생",
        paper: "산화 환원 미니테스트",
        topic: "산화·환원 구분이 헷갈려요. 공부 순서를 같이 정하고 싶어요.",
        date: d1,
        start: toTime(first + 60),
        length: 30,
        createdAt: now - 2 * DAY_MS,
        status: "pending",
        proposal: null,
      },
      {
        id: 2,
        student: DEMO_STUDENT,
        teacher: "전선생",
        paper: "영어 숙어 쪽지시험",
        topic: "시험 시간 관리가 어려워요. 마지막 문항을 자주 못 풀어요.",
        date: d1,
        start: toTime(first + 60),
        length: 60,
        createdAt: now - DAY_MS,
        status: "pending",
        proposal: null,
      },
      {
        id: 3,
        student: "허재녕",
        teacher: "전선생",
        paper: "영어 단어 주간 테스트",
        topic: "단어 암기 방법 상담",
        date: d2,
        start: toTime(first),
        length: 30,
        createdAt: now - 4 * DAY_MS,
        status: "confirmed",
        proposal: null,
      },
    ],
    classes: CLASSES,
    schedules: TEACHER_SCHEDULES,
    seq: 100,
  };
}

/**
 * id에 맞는 면담만 바꾼다.
 * @param {Meeting[]} meetings - 면담 목록
 * @param {number} id - 면담 id
 * @param {Partial<Meeting> | ((meeting: Meeting) => Partial<Meeting>)} patch - 바꿀 필드
 * @returns {Meeting[]}
 */
function patchMeeting(
  meetings: Meeting[],
  id: number,
  patch: Partial<Meeting> | ((meeting: Meeting) => Partial<Meeting>),
) {
  return meetings.map((item) =>
    item.id === id
      ? { ...item, ...(typeof patch === "function" ? patch(item) : patch) }
      : item,
  );
}

/**
 * 선생님 일정만 바꾼다.
 * @param {Record<string, TeacherSchedule>} schedules - 일정
 * @param {string} teacher - 선생님
 * @param {(schedule: TeacherSchedule) => TeacherSchedule} change - 바꾸는 함수
 * @returns {Record<string, TeacherSchedule>}
 */
function patchSchedule(
  schedules: Record<string, TeacherSchedule>,
  teacher: string,
  change: (schedule: TeacherSchedule) => TeacherSchedule,
) {
  const current = schedules[teacher] ?? { days: {}, holidays: [] };
  return { ...schedules, [teacher]: change(current) };
}

const useCounselStore = create(
  devtools(
    combine(seed(), (set, get) => ({
      actions: {
        /**
         * 시험별 선생님 피드백을 저장한다. 빈 글이면 지운다.
         * @param {string} key - 채점 기록 키
         * @param {string} text - 피드백 글
         * @returns {void}
         */
        saveExamFeedback: (key: string, text: string) =>
          set((state) => {
            const next = { ...state.examFeedback };
            const trimmed = text.trim();
            if (trimmed) next[key] = trimmed;
            else delete next[key];
            return { examFeedback: next };
          }),
        /**
         * 학생이 피드백 요청을 보낸다.
         * @param {FeedbackRequestInput} input - 요청 내용
         * @returns {void}
         */
        sendFeedbackRequest: (input: FeedbackRequestInput) =>
          set((state) => ({
            seq: state.seq + 1,
            feedbackRequests: [
              ...state.feedbackRequests,
              {
                ...input,
                id: state.seq + 1,
                createdAt: Date.now(),
                answer: null,
              },
            ],
          })),
        /**
         * 선생님이 피드백 요청에 답한다.
         * @param {number} id - 요청 id
         * @param {string} text - 답변
         * @returns {void}
         */
        answerFeedbackRequest: (id: number, text: string) =>
          set((state) => ({
            feedbackRequests: state.feedbackRequests.map((item) =>
              item.id === id
                ? { ...item, answer: { text: text.trim(), at: Date.now() } }
                : item,
            ),
          })),
        /**
         * 학생이 면담을 신청한다. (수락 대기로 들어간다)
         * @param {MeetingInput} input - 신청 내용
         * @returns {Meeting} 만든 면담
         */
        requestMeeting: (input: MeetingInput) => {
          const meeting: Meeting = {
            ...input,
            id: get().seq + 1,
            createdAt: Date.now(),
            status: "pending",
            proposal: null,
          };
          set((state) => ({
            seq: meeting.id,
            meetings: [...state.meetings, meeting],
          }));
          return meeting;
        },
        /**
         * 선생님이 면담을 수락한다.
         * @param {number} id - 면담 id
         * @returns {void}
         */
        acceptMeeting: (id: number) =>
          set((state) => ({
            meetings: patchMeeting(state.meetings, id, { status: "confirmed" }),
          })),
        /**
         * 선생님이 면담을 거절한다.
         * @param {number} id - 면담 id
         * @returns {void}
         */
        rejectMeeting: (id: number) =>
          set((state) => ({
            meetings: patchMeeting(state.meetings, id, { status: "rejected" }),
          })),
        /**
         * 선생님이 다른 시간을 제안한다.
         * @param {number} id - 면담 id
         * @param {string} date - 제안 날짜 (YYYY-MM-DD)
         * @param {string} start - 제안 시작 시각 (HH:MM)
         * @returns {void}
         */
        proposeMeeting: (id: number, date: string, start: string) =>
          set((state) => ({
            meetings: patchMeeting(state.meetings, id, {
              status: "proposed",
              proposal: { date, start },
            }),
          })),
        /**
         * 학생이 면담 신청을 취소한다. (목록에서 지운다)
         * @param {number} id - 면담 id
         * @returns {void}
         */
        cancelMeeting: (id: number) =>
          set((state) => ({
            meetings: state.meetings.filter((item) => item.id !== id),
          })),
        /**
         * 학생이 선생님이 제안한 시간으로 확정한다.
         * @param {number} id - 면담 id
         * @returns {void}
         */
        acceptProposal: (id: number) =>
          set((state) => ({
            meetings: patchMeeting(state.meetings, id, (item) =>
              item.proposal
                ? {
                    date: item.proposal.date,
                    start: item.proposal.start,
                    proposal: null,
                    status: "confirmed",
                  }
                : {},
            ),
          })),
        /**
         * 클래스를 저장한다. id가 0이면 새로 추가한다.
         * @param {ClassInfo} draft - 클래스
         * @returns {void}
         */
        saveClass: (draft: ClassInfo) =>
          set((state) => {
            if (draft.id && state.classes.some((item) => item.id === draft.id))
              return {
                classes: state.classes.map((item) =>
                  item.id === draft.id ? draft : item,
                ),
              };
            return {
              seq: state.seq + 1,
              classes: [...state.classes, { ...draft, id: state.seq + 1 }],
            };
          }),
        /**
         * 출강 요일을 켜고 끄거나 시간을 바꾼다.
         * @param {string} teacher - 선생님
         * @param {number} day - 요일 (0: 일요일)
         * @param {WorkHours | null} hours - 출강 시간 (null이면 출강하지 않음)
         * @returns {void}
         */
        setWorkDay: (teacher: string, day: number, hours: WorkHours | null) =>
          set((state) => ({
            schedules: patchSchedule(state.schedules, teacher, (schedule) => {
              const days = { ...schedule.days };
              if (hours) days[day] = hours;
              else delete days[day];
              return { ...schedule, days };
            }),
          })),
        /**
         * 휴무일을 추가한다. (이미 있으면 그대로)
         * @param {string} teacher - 선생님
         * @param {string} iso - YYYY-MM-DD
         * @returns {void}
         */
        addHoliday: (teacher: string, iso: string) =>
          set((state) => ({
            schedules: patchSchedule(state.schedules, teacher, (schedule) =>
              schedule.holidays.includes(iso)
                ? schedule
                : { ...schedule, holidays: [...schedule.holidays, iso].sort() },
            ),
          })),
        /**
         * 휴무일을 지운다.
         * @param {string} teacher - 선생님
         * @param {string} iso - YYYY-MM-DD
         * @returns {void}
         */
        removeHoliday: (teacher: string, iso: string) =>
          set((state) => ({
            schedules: patchSchedule(state.schedules, teacher, (schedule) => ({
              ...schedule,
              holidays: schedule.holidays.filter((item) => item !== iso),
            })),
          })),
      },
    })),
    { name: "CounselStore" },
  ),
);

/**
 * 시험별 선생님 피드백 전체 (채점 기록 키 → 글)
 * @returns {Record<string, string>}
 */
export const useExamFeedbacks = () => {
  return useCounselStore((store) => store.examFeedback);
};

/**
 * 피드백 요청 목록
 * @returns {FeedbackRequest[]}
 */
export const useFeedbackRequests = () => {
  return useCounselStore((store) => store.feedbackRequests);
};

/**
 * 면담 신청 목록
 * @returns {Meeting[]}
 */
export const useMeetings = () => {
  return useCounselStore((store) => store.meetings);
};

/**
 * 클래스 목록
 * @returns {ClassInfo[]}
 */
export const useClasses = () => {
  return useCounselStore((store) => store.classes);
};

/**
 * 선생님별 출강 일정
 * @returns {Record<string, TeacherSchedule>}
 */
export const useSchedules = () => {
  return useCounselStore((store) => store.schedules);
};

/**
 * 면담 가능 시간 계산에 필요한 자료 (클래스·일정·면담)
 * @returns {ScheduleContext}
 */
export const useScheduleContext = (): ScheduleContext => {
  const classes = useClasses();
  const schedules = useSchedules();
  const meetings = useMeetings();
  return useMemo(
    () => ({ classes, schedules, meetings }),
    [classes, schedules, meetings],
  );
};

/**
 * 상담 데이터 변경 함수
 * @returns {ReturnType<typeof useCounselStore.getState>["actions"]}
 */
export const useCounselActions = () => {
  return useCounselStore((store) => store.actions);
};
