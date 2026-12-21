import {
  useCallback,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { toast } from "sonner";
import SegmentedTabs, { type TabOption } from "@/components/segmented-tabs";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  MEETING_LENGTHS,
  bookableDates,
  pendingOverlaps,
  queueText,
  slotStarts,
  todayIso,
} from "@/lib/counsel";
import { useCounselActions, useScheduleContext } from "@/store/counsel";
import type { GradingRecord } from "@/type";
import SlotPicker from "./slot-picker";

type Props = {
  open: boolean;
  onClose: () => void;
  record: GradingRecord;
  /** 면담할 선생님 */
  teacher: string;
};

type BodyProps = Omit<Props, "open">;

type LengthValue = `${(typeof MEETING_LENGTHS)[number]}`;

const LENGTH_OPTIONS: TabOption<LengthValue>[] = MEETING_LENGTHS.map(
  (length) => ({ value: `${length}`, label: `${length}분` }),
);

/**
 * 면담 신청 내용: 주제, 길이(30/60분), 날짜, 빈 시작 시간 (대기 인원 표시)
 * @param {BodyProps} props
 * @returns {JSX.Element}
 */
function MeetingBody({ onClose, record, teacher }: Readonly<BodyProps>) {
  const ctx = useScheduleContext();
  const { requestMeeting } = useCounselActions();
  const today = useMemo(() => todayIso(), []);
  const dates = useMemo(
    () => bookableDates(ctx, teacher, today),
    [ctx, teacher, today],
  );
  const [topic, setTopic] = useState("");
  const [length, setLength] = useState<LengthValue>("30");
  const [date, setDate] = useState<string | null>(dates[0] ?? null);
  const [start, setStart] = useState<string | null>(null);
  const [error, setError] = useState("");
  const minutes = Number(length);

  const starts = useMemo(
    () => (date ? slotStarts(ctx, teacher, date, minutes) : []),
    [ctx, teacher, date, minutes],
  );
  const waitingOf = useCallback(
    (time: string) =>
      date
        ? pendingOverlaps(ctx.meetings, {
            teacher,
            date,
            start: time,
            length: minutes,
          }).length
        : 0,
    [ctx.meetings, teacher, date, minutes],
  );

  const handleTopic = useCallback((event: ChangeEvent<HTMLTextAreaElement>) => {
    setTopic(event.target.value);
    setError("");
  }, []);
  const handleLength = useCallback((value: LengthValue) => {
    setLength(value);
    setStart(null);
  }, []);
  const handleDate = useCallback((value: string) => {
    setDate(value);
    setStart(null);
  }, []);
  const handleStart = useCallback((value: string) => {
    setStart(value);
    setError("");
  }, []);
  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const text = topic.trim();
      if (!text) {
        setError("면담 주제를 적어 주세요.");
        return;
      }
      if (!date || !start) {
        setError("시작 시간을 골라 주세요.");
        return;
      }
      const meeting = requestMeeting({
        student: record.student,
        teacher,
        paper: record.paper,
        topic: text,
        date,
        start,
        length: minutes,
      });
      onClose();
      toast.success(`면담을 신청했어요. ${queueText(ctx.meetings, meeting)}`);
    },
    [
      topic,
      date,
      start,
      minutes,
      record,
      teacher,
      ctx.meetings,
      requestMeeting,
      onClose,
    ],
  );

  return (
    <form className="grid gap-4" onSubmit={handleSubmit}>
      <div>
        <p className="eyebrow">MEETING</p>
        <DialogTitle className="text-xl">면담 신청</DialogTitle>
        <DialogDescription className="mt-1 text-[13px]">
          {record.paper} · <strong>{teacher}</strong> · 출강일 중 수업이 없는
          시간만 보여요
        </DialogDescription>
      </div>
      <label className="grid gap-2 text-xs font-bold text-[#404a45]">
        <span>
          면담 주제
          <small className="text-muted-foreground ml-1.5 font-medium">
            미리 적어 주면 선생님이 준비해요
          </small>
        </span>
        <textarea
          name="topic"
          rows={3}
          value={topic}
          onChange={handleTopic}
          placeholder="예: 시험 시간 관리가 어려워요. 마지막 문항을 자주 못 풀어요."
          className="w-full resize-y rounded-lg border px-2.5 py-2 text-[13px] leading-relaxed font-normal"
        />
      </label>
      <div className="grid gap-2">
        <span className="text-xs font-bold text-[#404a45]">면담 길이</span>
        <SegmentedTabs
          options={LENGTH_OPTIONS}
          value={length}
          onChange={handleLength}
          ariaLabel="면담 길이"
          className="w-fit"
        />
      </div>
      <SlotPicker
        dates={dates}
        date={date}
        onDate={handleDate}
        starts={starts}
        start={start}
        onStart={handleStart}
        waitingOf={waitingOf}
        startHint="대기 N명: 같은 시간에 먼저 신청한 학생 수"
      />
      <p className="text-muted-foreground text-[11.5px] leading-relaxed">
        신청하면 선생님이 수락해야 확정돼요. 같은 시간에 여러 명이 신청할 수
        있고, 먼저 신청한 순서로 선생님이 확인합니다.
      </p>
      {error && (
        <p className="text-destructive text-xs font-bold" role="alert">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onClose}>
          취소
        </Button>
        <Button type="submit">면담 신청</Button>
      </div>
    </form>
  );
}

/**
 * 면담 신청 창 (학생 채점 결과 › 면담 신청). 프로토타입 csOpenMeeting
 * 선생님 출강 시간 − 수업 시간 − 휴무일 안에서, 확정된 면담과 겹치지 않는 시간만 고를 수 있다.
 * 시간을 잠그지 않으므로 같은 시간에 여러 명이 신청할 수 있다. (먼저 신청한 순)
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function MeetingDialog({ open, ...props }: Readonly<Props>) {
  const { onClose } = props;
  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!next) onClose();
    },
    [onClose],
  );
  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="max-h-[92vh] overflow-y-auto sm:max-w-[min(640px,96vw)]"
        data-testid="meeting-dialog"
      >
        {open && <MeetingBody {...props} />}
      </DialogContent>
    </Dialog>
  );
}
