import { memo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { dateLabel, type Meeting } from "@/lib/counsel";
import MeetingStatus from "./meeting-status";

type Props = {
  meeting: Meeting;
  /** 먼저 신청한 순서 (1부터) */
  order: number;
  /** 확정된 면담과 겹쳐 수락할 수 없음 */
  clash: boolean;
  /** 같은 시간에 대기 중인 다른 신청 수 */
  sameTime: number;
  onAccept: (id: number) => void;
  onReject: (id: number) => void;
  onPropose: (meeting: Meeting) => void;
};

/**
 * 선생님 상담 요청 › 면담 신청 표의 한 줄. 수락 대기면 수락·다른 시간·거절 버튼을 보여준다.
 * @param {Props} props
 * @returns {JSX.Element}
 */
function MeetingRequestRow({
  meeting,
  order,
  clash,
  sameTime,
  onAccept,
  onReject,
  onPropose,
}: Readonly<Props>) {
  const handleAccept = useCallback(
    () => onAccept(meeting.id),
    [onAccept, meeting.id],
  );
  const handleReject = useCallback(
    () => onReject(meeting.id),
    [onReject, meeting.id],
  );
  const handlePropose = useCallback(
    () => onPropose(meeting),
    [onPropose, meeting],
  );
  const pending = meeting.status === "pending";

  return (
    <tr data-testid="meeting-row">
      <td className="text-right tabular-nums">{order}</td>
      <td>
        <strong className="block text-[13px]">{meeting.student}</strong>
        <small className="text-muted-foreground">{meeting.paper}</small>
      </td>
      <td className="whitespace-nowrap">
        {dateLabel(meeting.date)} {meeting.start}
        <small className="text-muted-foreground block">
          {meeting.length}분
        </small>
        {meeting.proposal && (
          <small className="text-primary block font-bold">
            제안: {dateLabel(meeting.proposal.date)} {meeting.proposal.start}
          </small>
        )}
      </td>
      <td className="min-w-[180px] whitespace-pre-line">{meeting.topic}</td>
      <td>
        <div className="grid justify-items-start gap-1">
          <MeetingStatus status={meeting.status} />
          {clash && (
            <b className="bg-coral-soft text-coral-strong rounded-full px-2 py-0.5 text-[10.5px]">
              확정된 면담과 겹침
            </b>
          )}
          {sameTime > 0 && (
            <small className="text-muted-foreground">
              같은 시간 대기 {sameTime + 1}명
            </small>
          )}
        </div>
      </td>
      <td>
        {pending && (
          <div className="flex flex-wrap justify-end gap-1.5">
            <Button size="sm" onClick={handleAccept} disabled={clash}>
              수락
            </Button>
            <Button size="sm" variant="outline" onClick={handlePropose}>
              다른 시간
            </Button>
            <Button size="sm" variant="ghost" onClick={handleReject}>
              거절
            </Button>
          </div>
        )}
      </td>
    </tr>
  );
}

export default memo(MeetingRequestRow);
