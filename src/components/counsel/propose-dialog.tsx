import { useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  bookableDates,
  dateLabel,
  slotStarts,
  todayIso,
  type Meeting,
} from "@/lib/counsel";
import { useCounselActions, useScheduleContext } from "@/store/counsel";
import SlotPicker from "./slot-picker";

type Props = {
  /** 다른 시간을 제안할 면담 (null이면 닫힘) */
  meeting: Meeting | null;
  onClose: () => void;
};

type BodyProps = { meeting: Meeting; onClose: () => void };

/**
 * 다른 시간 제안 내용: 날짜를 고르고 시작 시간을 누르면 바로 제안한다.
 * @param {BodyProps} props
 * @returns {JSX.Element}
 */
function ProposeBody({ meeting, onClose }: Readonly<BodyProps>) {
  const ctx = useScheduleContext();
  const { proposeMeeting } = useCounselActions();
  const today = useMemo(() => todayIso(), []);
  const dates = useMemo(
    () => bookableDates(ctx, meeting.teacher, today),
    [ctx, meeting.teacher, today],
  );
  const [date, setDate] = useState<string | null>(dates[0] ?? null);
  const starts = useMemo(
    () => (date ? slotStarts(ctx, meeting.teacher, date, meeting.length) : []),
    [ctx, meeting.teacher, meeting.length, date],
  );
  const handleStart = useCallback(
    (start: string) => {
      if (!date) return;
      proposeMeeting(meeting.id, date, start);
      onClose();
    },
    [proposeMeeting, meeting.id, date, onClose],
  );

  return (
    <>
      <div>
        <p className="eyebrow">PROPOSE</p>
        <DialogTitle className="text-xl">다른 시간 제안</DialogTitle>
        <DialogDescription className="mt-1 text-[13px]">
          {meeting.student} · 신청 {dateLabel(meeting.date)} {meeting.start} (
          {meeting.length}분)
        </DialogDescription>
      </div>
      <SlotPicker
        dates={dates}
        date={date}
        onDate={setDate}
        starts={starts}
        start={null}
        onStart={handleStart}
        startHint="누르면 학생에게 제안해요"
      />
      <div className="flex justify-end">
        <Button type="button" variant="secondary" onClick={onClose}>
          취소
        </Button>
      </div>
    </>
  );
}

/**
 * 다른 시간 제안 창 (선생님 상담 요청 › 면담 신청). 프로토타입 csOpenPropose
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function ProposeDialog({ meeting, onClose }: Readonly<Props>) {
  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!next) onClose();
    },
    [onClose],
  );
  return (
    <Dialog open={meeting !== null} onOpenChange={handleOpenChange}>
      <DialogContent
        className="grid max-h-[92vh] gap-4 overflow-y-auto sm:max-w-[min(600px,96vw)]"
        data-testid="propose-dialog"
      >
        {meeting && <ProposeBody meeting={meeting} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}
