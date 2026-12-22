import { memo } from "react";
import StatusBadge from "@/components/status-badge";
import type { MeetingStatus as Status } from "@/lib/counsel";

type Props = {
  status: Status;
  /** 학생이 보는 문구 (거절됨 / 다른 시간 제안) */
  forStudent?: boolean;
};

/** 회색 태그 (거절, 제안) */
const TAG =
  "inline-flex rounded-full bg-[#eef1ee] px-2 py-1 text-[11px] font-bold";

/**
 * 면담 상태 배지: 수락 대기 / 확정 / 거절 / 다른 시간 제안
 * @param {Props} props
 * @returns {JSX.Element}
 */
function MeetingStatus({ status, forStudent = false }: Readonly<Props>) {
  if (status === "pending")
    return <StatusBadge tone="review">수락 대기</StatusBadge>;
  if (status === "confirmed")
    return <StatusBadge tone="done">확정</StatusBadge>;
  if (status === "rejected")
    return (
      <span className={`${TAG} text-[#7b8984]`}>
        {forStudent ? "거절됨" : "거절"}
      </span>
    );
  return (
    <span className={`${TAG} text-primary`}>
      {forStudent ? "다른 시간 제안" : "다른 시간 제안함"}
    </span>
  );
}

export default memo(MeetingStatus);
