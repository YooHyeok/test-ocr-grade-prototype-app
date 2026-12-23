import {
  memo,
  useCallback,
  useMemo,
  useState,
  type ChangeEvent,
  type MouseEvent,
} from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  BOOKING_DAYS,
  DAY_LABELS,
  WEEK_ORDER,
  addDays,
  classesOn,
  dateLabel,
  dayOf,
  freeWindows,
  toTime,
  todayIso,
  type WorkHours,
} from "@/lib/counsel";
import { TEACHERS } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { useCounselActions, useSchedules, useClasses } from "@/store/counsel";

const DEFAULT_HOURS: WorkHours = { start: "14:00", end: "21:00" };
const CARD = "surface grid content-start gap-3 px-4 py-3.5";

type DayRowProps = {
  day: number;
  hours: WorkHours | undefined;
  onChange: (day: number, hours: WorkHours | null) => void;
};

/**
 * 출강 요일 한 줄 (켜기/끄기, 시작·끝 시각)
 * @param {DayRowProps} props
 * @returns {JSX.Element}
 */
const WorkDayRow = memo(function WorkDayRow({
  day,
  hours,
  onChange,
}: Readonly<DayRowProps>) {
  const working = Boolean(hours);
  const current = hours ?? DEFAULT_HOURS;
  const handleToggle = useCallback(
    (event: ChangeEvent<HTMLInputElement>) =>
      onChange(day, event.target.checked ? current : null),
    [onChange, day, current],
  );
  const handleTime = useCallback(
    (event: ChangeEvent<HTMLInputElement>) =>
      onChange(day, { ...current, [event.target.name]: event.target.value }),
    [onChange, day, current],
  );
  const label = `${DAY_LABELS[day]}요일`;
  return (
    <div
      className={cn(
        "flex items-center gap-1.5",
        !working && "text-muted-foreground",
      )}
      data-testid="work-day"
    >
      <label className="flex w-[72px] items-center gap-1.5 text-xs font-bold">
        <input
          type="checkbox"
          checked={working}
          onChange={handleToggle}
          className="accent-primary"
        />
        {label}
      </label>
      <input
        type="time"
        name="start"
        value={current.start}
        onChange={handleTime}
        disabled={!working}
        aria-label={`${label} 시작`}
        className="field disabled:opacity-50"
      />
      <span>~</span>
      <input
        type="time"
        name="end"
        value={current.end}
        onChange={handleTime}
        disabled={!working}
        aria-label={`${label} 끝`}
        className="field disabled:opacity-50"
      />
    </div>
  );
});

/**
 * 선생님 일정 탭: 출강 요일·시간, 휴무일, 앞으로 2주 면담 가능 시간 미리보기. 프로토타입 csRenderSchedule
 * @returns {JSX.Element}
 */
function TeacherSchedulePanel() {
  const schedules = useSchedules();
  const classes = useClasses();
  const { setWorkDay, addHoliday, removeHoliday } = useCounselActions();
  const [teacher, setTeacher] = useState(TEACHERS[0]);
  const [holiday, setHoliday] = useState("");
  const schedule = useMemo(
    () => schedules[teacher] ?? { days: {}, holidays: [] },
    [schedules, teacher],
  );
  const today = useMemo(() => todayIso(), []);

  /** 앞으로 2주 출강일별 빈 시간·수업 */
  const preview = useMemo(() => {
    const ctx = { classes, schedules };
    return Array.from({ length: BOOKING_DAYS }, (_, i) => addDays(today, i + 1))
      .filter((iso) => schedule.days[dayOf(iso)])
      .map((iso) => ({
        iso,
        holiday: schedule.holidays.includes(iso),
        windows: freeWindows(ctx, teacher, iso),
        lessons: classesOn(classes, teacher, iso),
      }));
  }, [classes, schedules, schedule, teacher, today]);

  const handleTeacher = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => setTeacher(event.target.value),
    [],
  );
  const handleWorkDay = useCallback(
    (day: number, hours: WorkHours | null) => setWorkDay(teacher, day, hours),
    [setWorkDay, teacher],
  );
  const handleHolidayInput = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => setHoliday(event.target.value),
    [],
  );
  const handleAddHoliday = useCallback(() => {
    if (!holiday) return;
    addHoliday(teacher, holiday);
    setHoliday("");
  }, [addHoliday, teacher, holiday]);
  const handleRemoveHoliday = useCallback(
    (event: MouseEvent<HTMLButtonElement>) =>
      removeHoliday(teacher, event.currentTarget.value),
    [removeHoliday, teacher],
  );

  return (
    <div className="mt-4 grid gap-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <label className="flex items-center gap-2 text-xs font-bold text-[#404a45]">
          선생님
          <select
            value={teacher}
            onChange={handleTeacher}
            aria-label="선생님"
            className="field w-auto font-normal"
          >
            {TEACHERS.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <p className="text-muted-foreground text-xs">
          출강일 중 수업이 없는 시간이 학생 면담 가능 시간이 됩니다.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 max-md:grid-cols-1">
        <article className={CARD}>
          <div>
            <h3 className="text-sm font-bold">출강 요일·시간</h3>
            <p className="text-muted-foreground text-xs">
              학원에 나오는 요일과 시간
            </p>
          </div>
          <div className="grid gap-1.5">
            {WEEK_ORDER.map((day) => (
              <WorkDayRow
                key={day}
                day={day}
                hours={schedule.days[day]}
                onChange={handleWorkDay}
              />
            ))}
          </div>
        </article>
        <article className={CARD}>
          <div>
            <h3 className="text-sm font-bold">휴무일</h3>
            <p className="text-muted-foreground text-xs">
              이 날은 면담을 받지 않아요
            </p>
          </div>
          <div className="flex gap-1.5">
            <input
              type="date"
              value={holiday}
              onChange={handleHolidayInput}
              aria-label="휴무일"
              className="field"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-[38px]"
              onClick={handleAddHoliday}
            >
              추가
            </Button>
          </div>
          <div className="flex flex-wrap gap-1.5" data-testid="holiday-list">
            {schedule.holidays.map((iso) => (
              <span
                key={iso}
                className="inline-flex items-center gap-1 rounded-full bg-[#eef1ee] py-1 pr-1 pl-2.5 text-xs text-[#404a45]"
              >
                {dateLabel(iso)}
                <button
                  type="button"
                  value={iso}
                  onClick={handleRemoveHoliday}
                  aria-label={`${iso} 휴무일 지우기`}
                  className="grid size-4.5 place-items-center rounded-full hover:bg-white"
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
            {schedule.holidays.length === 0 && (
              <span className="text-muted-foreground text-xs">
                등록된 휴무일이 없습니다.
              </span>
            )}
          </div>
        </article>
        <article className={cn(CARD, "col-span-full")}>
          <div>
            <h3 className="text-sm font-bold">앞으로 2주 면담 가능 시간</h3>
            <p className="text-muted-foreground text-xs">
              출강 시간 − 수업 시간 − 휴무일
            </p>
          </div>
          <ul className="grid gap-1" data-testid="free-preview">
            {preview.map((row) => (
              <li
                key={row.iso}
                className="grid grid-cols-[92px_1fr] items-start gap-x-3 gap-y-0.5 border-b border-[#eef0ee] py-2 text-xs last:border-0 sm:grid-cols-[92px_1fr_auto]"
              >
                <strong className="text-[#404a45]">{dateLabel(row.iso)}</strong>
                <span className="flex flex-wrap gap-1">
                  {row.holiday ? (
                    <b className="bg-coral-soft text-coral-strong rounded-full px-2 py-0.5 text-[11px]">
                      휴무
                    </b>
                  ) : (
                    row.windows.map(([a, b]) => (
                      <b
                        key={a}
                        className="text-primary rounded-full bg-[#eef1ee] px-2 py-0.5 text-[11px] tabular-nums"
                      >
                        {toTime(a)}~{toTime(b)}
                      </b>
                    ))
                  )}
                  {!row.holiday && row.windows.length === 0 && (
                    <span className="text-muted-foreground">빈 시간 없음</span>
                  )}
                </span>
                <small className="text-muted-foreground col-start-2 sm:col-start-auto">
                  {row.lessons.length > 0 &&
                    `수업: ${row.lessons
                      .map(
                        (lesson) =>
                          `${lesson.name} ${lesson.start}~${lesson.end}`,
                      )
                      .join(", ")}`}
                </small>
              </li>
            ))}
            {preview.length === 0 && (
              <li className="text-muted-foreground text-xs">
                출강일이 없습니다.
              </li>
            )}
          </ul>
        </article>
      </div>
    </div>
  );
}

export default memo(TeacherSchedulePanel);
