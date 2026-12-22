import { memo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { dateLabel, type Meeting } from "@/lib/counsel";
import MeetingStatus from "./meeting-status";

type Props = {
  meeting: Meeting;
  /** 대기 순번 문구 (수락 대기일 때) */
  queue: string;
  onCancel: (id: number) => void;
  onAcceptProposal: (id: number) => void;
};

/**
 * 학생 내 상담 › 면담 신청 카드. 수락 대기면 대기 순번과 취소, 선생님이 다른 시간을 제안했으면 확정 버튼을 보여준다.
 * @param {Props} props
 * @returns {JSX.Element}
 */
function MyMeetingCard({
  meeting,
  queue,
  onCancel,
  onAcceptProposal,
}: Readonly<Props>) {
  const handleCancel = useCallback(
    () => onCancel(meeting.id),
    [onCancel, meeting.id],
  );
  const handleAccept = useCallback(
    () => onAcceptProposal(meeting.id),
    [onAcceptProposal, meeting.id],
  );
  return (
    <article
      className="surface grid gap-2.5 px-4 py-3.5"
      data-testid="my-meeting-card"
    >
      <header className="flex items-center gap-2.5">
        <div className="min-w-0 flex-1">
          <strong className="block text-[13.5px]">
            {dateLabel(meeting.date)} {meeting.start} · {meeting.length}분
          </strong>
          <small className="text-muted-foreground">
            {meeting.paper} · {meeting.teacher}
          </small>
        </div>
        <MeetingStatus status={meeting.status} forStudent />
      </header>
      <p className="border-l-[3px] border-[#dfe5e1] pl-2.5 text-[13px] leading-relaxed whitespace-pre-line text-[#52605b]">
        {meeting.topic}
      </p>
      {meeting.status === "pending" && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p
            className="text-coral-strong text-xs font-bold"
            data-testid="meeting-queue"
          >
            {queue}
          </p>
          <Button size="sm" variant="ghost" onClick={handleCancel}>
            신청 취소
          </Button>
        </div>
      )}
      {meeting.status === "proposed" && meeting.proposal && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-[#404a45]">
            선생님이{" "}
            <strong>
              {dateLabel(meeting.proposal.date)} {meeting.proposal.start}
            </strong>
            을 제안했어요.
          </p>
          <div className="flex gap-1.5">
            <Button size="sm" variant="ghost" onClick={handleCancel}>
              취소
            </Button>
            <Button size="sm" onClick={handleAccept}>
              이 시간으로 확정
            </Button>
          </div>
        </div>
      )}
      {meeting.status === "confirmed" && (
        <p className="text-primary text-xs font-bold">
          면담이 확정됐어요. 시간에 맞춰 와 주세요.
        </p>
      )}
    </article>
  );
}

export default memo(MyMeetingCard);
