import { describe, expect, it } from "vitest";
import {
  addDays,
  bookableDates,
  classesOn,
  clashesWithConfirmed,
  dateLabel,
  freeWindows,
  pendingOverlaps,
  queueText,
  slotStarts,
  teacherOf,
  toMinutes,
  toTime,
  type ClassInfo,
  type Meeting,
  type ScheduleContext,
} from "./counsel";

/** 2026-12-21은 월요일 (2026년 2학기) */
const MON = "2026-12-21";
const WED = "2026-12-23";

const classes: ClassInfo[] = [
  {
    id: 1,
    name: "고2 과학",
    year: 2026,
    term: 2,
    grade: "고2",
    teacher: "전선생",
    times: [
      { day: 1, start: "18:00", end: "19:30" },
      { day: 3, start: "18:00", end: "19:30" },
    ],
    students: ["유재혁"],
  },
  {
    id: 2,
    name: "고2 과학",
    year: 2026,
    term: 1,
    grade: "고2",
    teacher: "전선생",
    times: [{ day: 1, start: "14:00", end: "21:00" }],
    students: ["유재혁"],
  },
];

const base: ScheduleContext = {
  classes,
  schedules: {
    전선생: {
      days: {
        1: { start: "14:00", end: "21:00" },
        3: { start: "14:00", end: "21:00" },
      },
      holidays: [],
    },
  },
  meetings: [],
};

/**
 * 테스트용 면담
 * @param {Partial<Meeting>} patch - 바꿀 필드
 * @returns {Meeting}
 */
function meeting(patch: Partial<Meeting>): Meeting {
  return {
    id: 1,
    student: "유재혁",
    teacher: "전선생",
    paper: "산화 환원 미니테스트",
    topic: "주제",
    date: MON,
    start: "15:00",
    length: 30,
    createdAt: 1,
    status: "pending",
    proposal: null,
    ...patch,
  };
}

describe("시각·날짜", () => {
  it("분 ↔ HH:MM", () => {
    expect(toMinutes("18:30")).toBe(1110);
    expect(toTime(1110)).toBe("18:30");
    expect(toTime(toMinutes("09:05"))).toBe("09:05");
  });

  it("날짜 더하기는 달을 넘긴다", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
  });

  it("날짜 이름", () => {
    expect(dateLabel(MON)).toBe("12.21 (월)");
  });
});

describe("면담 가능 시간", () => {
  it("출강 시간에서 그 학기 수업만 뺀다 (지난 학기 수업은 무시)", () => {
    expect(freeWindows(base, "전선생", MON)).toEqual([
      [toMinutes("14:00"), toMinutes("18:00")],
      [toMinutes("19:30"), toMinutes("21:00")],
    ]);
    expect(classesOn(classes, "전선생", MON)).toHaveLength(1);
  });

  it("출강하지 않는 요일·휴무일·모르는 선생님은 빈 시간이 없다", () => {
    expect(freeWindows(base, "전선생", "2026-12-22")).toEqual([]);
    const holiday = {
      ...base,
      schedules: { 전선생: { ...base.schedules.전선생, holidays: [MON] } },
    };
    expect(freeWindows(holiday, "전선생", MON)).toEqual([]);
    expect(freeWindows(base, "없는선생", MON)).toEqual([]);
  });

  it("시작 시각은 30분 단위, 길이만큼 빈 시간이 이어져야 한다", () => {
    const starts30 = slotStarts(base, "전선생", MON, 30).map(toTime);
    expect(starts30[0]).toBe("14:00");
    expect(starts30).toContain("17:30");
    expect(starts30).not.toContain("18:00");
    expect(starts30[starts30.length - 1]).toBe("20:30");
    const starts60 = slotStarts(base, "전선생", MON, 60).map(toTime);
    expect(starts60).not.toContain("17:30");
    expect(starts60[starts60.length - 1]).toBe("20:00");
  });

  it("확정된 면담과 겹치는 시각은 빠지고, 대기 중 면담은 빠지지 않는다", () => {
    const ctx = {
      ...base,
      meetings: [
        meeting({ id: 1, start: "15:00", length: 60, status: "confirmed" }),
        meeting({ id: 2, start: "17:00", status: "pending" }),
      ],
    };
    const starts = slotStarts(ctx, "전선생", MON, 30).map(toTime);
    expect(starts).not.toContain("15:00");
    expect(starts).not.toContain("15:30");
    expect(starts).toContain("16:00");
    expect(starts).toContain("17:00");
    expect(slotStarts(ctx, "전선생", MON, 60).map(toTime)).not.toContain(
      "14:30",
    );
  });

  it("고를 수 있는 날짜: 내일부터 14일 중 출강일, 오늘은 빠진다", () => {
    const dates = bookableDates(base, "전선생", MON);
    expect(dates[0]).toBe(WED);
    expect(dates).not.toContain(MON);
    expect(dates).toHaveLength(4);
    expect(dates.every((iso) => iso <= addDays(MON, 14))).toBe(true);
  });
});

describe("대기 순번", () => {
  const first = meeting({ id: 1, student: "허재녕", createdAt: 10 });
  const second = meeting({ id: 2, start: "15:00", length: 60, createdAt: 20 });
  const other = meeting({ id: 3, start: "17:00", createdAt: 5 });
  const meetings = [first, second, other];

  it("같은 선생님·같은 날·겹치는 대기 면담만 센다", () => {
    expect(pendingOverlaps(meetings, second, second.id)).toEqual([first]);
    expect(
      pendingOverlaps(meetings, {
        teacher: "전선생",
        date: MON,
        start: "14:30",
        length: 60,
      }),
    ).toHaveLength(2);
  });

  it("먼저 신청한 사람은 '내 뒤로', 나중 사람은 '내 앞으로'", () => {
    expect(queueText(meetings, first)).toBe("내 뒤로 1명 예약 대기 중");
    expect(queueText(meetings, second)).toBe("내 앞으로 1명 예약 대기 중");
    expect(queueText(meetings, other)).toBe(
      "같은 시간에 대기 중인 신청이 없어요",
    );
  });

  it("확정된 면담과 겹치는 대기 면담은 수락할 수 없다", () => {
    const confirmed = meeting({ id: 9, start: "15:30", status: "confirmed" });
    expect(clashesWithConfirmed([...meetings, confirmed], second)).toBe(true);
    expect(clashesWithConfirmed([...meetings, confirmed], other)).toBe(false);
  });
});

describe("담당 선생님", () => {
  it("그 학기 클래스의 선생님, 없으면 기본 선생님", () => {
    expect(teacherOf(classes, "유재혁", "2026-2", "기본")).toBe("전선생");
    expect(teacherOf(classes, "없는학생", "2026-2", "기본")).toBe("기본");
  });
});
