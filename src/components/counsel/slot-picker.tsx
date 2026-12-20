import { memo, useCallback, type MouseEvent } from "react";
import { dateLabel, toTime } from "@/lib/counsel";
import { cn } from "@/lib/utils";

/** 날짜·시간 칩 공통 모양. 고른 칩은 녹색 글자 + 녹색 테두리 */
const CHIP =
  "rounded-lg border bg-white px-3 py-2 text-xs font-semibold text-[#52605b] hover:border-primary/50 aria-pressed:border-primary aria-pressed:text-primary aria-pressed:ring-1 aria-pressed:ring-primary";

type Props = {
  /** 고를 수 있는 날짜 (YYYY-MM-DD) */
  dates: string[];
  date: string | null;
  onDate: (date: string) => void;
  /** 그날 시작 가능 시각 (분) */
  starts: number[];
  /** 고른 시작 시각 (HH:MM) */
  start: string | null;
  onStart: (start: string) => void;
  /** 시작 시각별 대기 인원 (없으면 표시 안 함) */
  waitingOf?: (start: string) => number;
  /** 시간 칸 제목 옆 안내 */
  startHint?: string;
};

/**
 * 면담 날짜·시작 시간 고르기 (면담 신청·다른 시간 제안 공용)
 * @param {Props} props
 * @returns {JSX.Element}
 */
function SlotPicker({
  dates,
  date,
  onDate,
  starts,
  start,
  onStart,
  waitingOf,
  startHint,
}: Readonly<Props>) {
  const handleDate = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => onDate(event.currentTarget.value),
    [onDate],
  );
  const handleStart = useCallback(
    (event: MouseEvent<HTMLButtonElement>) =>
      onStart(event.currentTarget.value),
    [onStart],
  );
  return (
    <>
      <div className="grid gap-2">
        <span className="text-xs font-bold text-[#404a45]">날짜</span>
        <div className="flex flex-wrap gap-1.5" data-testid="slot-dates">
          {dates.map((iso) => (
            <button
              key={iso}
              type="button"
              value={iso}
              onClick={handleDate}
              aria-pressed={date === iso}
              className={CHIP}
            >
              {dateLabel(iso)}
            </button>
          ))}
          {dates.length === 0 && (
            <span className="text-muted-foreground text-xs">
              2주 안에 면담 가능한 날이 없어요.
            </span>
          )}
        </div>
      </div>
      <div className="grid gap-2">
        <span className="text-xs font-bold text-[#404a45]">
          시작 시간
          {startHint && (
            <small className="text-muted-foreground ml-1.5 font-medium">
              {startHint}
            </small>
          )}
        </span>
        <div
          className="grid grid-cols-[repeat(auto-fill,minmax(76px,1fr))] gap-1.5"
          data-testid="slot-starts"
        >
          {starts.map((minutes) => {
            const time = toTime(minutes);
            const waiting = waitingOf?.(time) ?? 0;
            return (
              <button
                key={time}
                type="button"
                value={time}
                onClick={handleStart}
                aria-pressed={start === time}
                className={cn(
                  CHIP,
                  "grid place-items-center gap-0.5 tabular-nums",
                )}
              >
                {time}
                {waiting > 0 && (
                  <small className="text-coral-strong text-[10.5px] font-bold">
                    대기 {waiting}명
                  </small>
                )}
              </button>
            );
          })}
          {starts.length === 0 && (
            <span className="text-muted-foreground col-span-full text-xs">
              이 날은 빈 시간이 없어요.
            </span>
          )}
        </div>
      </div>
    </>
  );
}

export default memo(SlotPicker);
