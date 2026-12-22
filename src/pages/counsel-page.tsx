import { useCallback, useMemo, useState } from "react";
import FeedbackRequestCard from "@/components/counsel/feedback-request-card";
import MeetingRequestRow from "@/components/counsel/meeting-request-row";
import ProposeDialog from "@/components/counsel/propose-dialog";
import SegmentedTabs, { type TabOption } from "@/components/segmented-tabs";
import {
  useCounselTeacher,
  useCounselWaiting,
} from "@/hooks/use-counsel-people";
import {
  clashesWithConfirmed,
  pendingOverlaps,
  type Meeting,
} from "@/lib/counsel";
import {
  useCounselActions,
  useFeedbackRequests,
  useMeetings,
} from "@/store/counsel";

type Tab = "feedback" | "meeting";

/**
 * 탭 이름 옆 건수
 * @param {{ label: string, count: number }} props
 * @returns {JSX.Element}
 */
function TabLabel({
  label,
  count,
}: Readonly<{ label: string; count: number }>) {
  return (
    <>
      {label}
      <span className="ml-1.5 inline-grid min-w-[18px] place-items-center rounded-full bg-[#e4e9e5] px-1.5 text-[10.5px] text-[#52605b]">
        {count}
      </span>
    </>
  );
}

/**
 * 선생님 상담 요청 페이지: 학생이 채점 결과에서 보낸 피드백 요청과 면담 신청.
 * 면담은 먼저 신청한 순서로 보여주고, 확정된 면담과 겹치는 신청은 수락할 수 없다.
 * (프로토타입 csRenderTeacherCounsel) TODO: 상담 API 연동
 * @returns {JSX.Element}
 */
export default function CounselPage() {
  const teacher = useCounselTeacher();
  const waiting = useCounselWaiting();
  const allRequests = useFeedbackRequests();
  const allMeetings = useMeetings();
  const { answerFeedbackRequest, acceptMeeting, rejectMeeting } =
    useCounselActions();
  const [tab, setTab] = useState<Tab>("feedback");
  const [proposing, setProposing] = useState<Meeting | null>(null);

  const requests = useMemo(
    () =>
      allRequests
        .filter((item) => item.teacher === teacher)
        .sort((a, b) => a.createdAt - b.createdAt),
    [allRequests, teacher],
  );
  const meetings = useMemo(
    () =>
      allMeetings
        .filter((item) => item.teacher === teacher)
        .sort((a, b) => a.createdAt - b.createdAt),
    [allMeetings, teacher],
  );
  /** 면담 줄마다 확정 면담과 겹침·같은 시간 대기 수 */
  const meetingRows = useMemo(
    () =>
      meetings.map((meeting) => ({
        meeting,
        clash: clashesWithConfirmed(allMeetings, meeting),
        sameTime:
          meeting.status === "pending"
            ? pendingOverlaps(allMeetings, meeting, meeting.id).length
            : 0,
      })),
    [meetings, allMeetings],
  );
  const tabs = useMemo<TabOption<Tab>[]>(
    () => [
      {
        value: "feedback",
        label: <TabLabel label="피드백 요청" count={waiting.requests} />,
      },
      {
        value: "meeting",
        label: <TabLabel label="면담 신청" count={waiting.meetings} />,
      },
    ],
    [waiting.requests, waiting.meetings],
  );

  const handleCloseProposal = useCallback(() => setProposing(null), []);

  return (
    <>
      <SegmentedTabs
        options={tabs}
        value={tab}
        onChange={setTab}
        ariaLabel="상담 요청"
        className="mt-4"
      />
      {tab === "feedback" ? (
        <div className="mt-4 grid gap-3">
          {requests.map((request) => (
            <FeedbackRequestCard
              key={request.id}
              request={request}
              onAnswer={answerFeedbackRequest}
            />
          ))}
          {requests.length === 0 && (
            <p className="text-muted-foreground p-8 text-center text-sm">
              받은 피드백 요청이 없습니다.
            </p>
          )}
        </div>
      ) : (
        <div className="mt-4 grid gap-3">
          <p className="text-muted-foreground text-xs">
            먼저 신청한 순서로 보여요. 같은 시간에 신청한 학생이 여러 명이면 한
            명을 수락하고, 나머지는 거절하거나 다른 시간을 제안하세요.
          </p>
          <div className="surface overflow-x-auto">
            <table className="w-full border-collapse text-xs text-[#4a5752]">
              <thead>
                <tr className="[&>th]:border-b [&>th]:border-[#eef0ee] [&>th]:bg-[#fbfcfa] [&>th]:px-3 [&>th]:py-2.5 [&>th]:text-left [&>th]:text-[11px] [&>th]:font-semibold [&>th]:text-[#86918d]">
                  <th className="text-right!">순서</th>
                  <th>학생</th>
                  <th>면담 시간</th>
                  <th>주제</th>
                  <th>상태</th>
                  <th />
                </tr>
              </thead>
              <tbody className="[&>tr>td]:border-b [&>tr>td]:border-[#eef0ee] [&>tr>td]:px-3 [&>tr>td]:py-2.5 [&>tr>td]:align-top">
                {meetingRows.map(({ meeting, clash, sameTime }, index) => (
                  <MeetingRequestRow
                    key={meeting.id}
                    meeting={meeting}
                    order={index + 1}
                    clash={clash}
                    sameTime={sameTime}
                    onAccept={acceptMeeting}
                    onReject={rejectMeeting}
                    onPropose={setProposing}
                  />
                ))}
                {meetings.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-muted-foreground p-8 text-center text-sm"
                    >
                      받은 면담 신청이 없습니다.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <ProposeDialog meeting={proposing} onClose={handleCloseProposal} />
    </>
  );
}
