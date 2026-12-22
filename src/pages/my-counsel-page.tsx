import { useMemo, type ReactNode } from "react";
import FeedbackRequestCard from "@/components/counsel/feedback-request-card";
import MyMeetingCard from "@/components/counsel/my-meeting-card";
import { useTeacherOf } from "@/hooks/use-counsel-people";
import { useCurrentProfile } from "@/hooks/use-current-profile";
import { queueText } from "@/lib/counsel";
import { termLabel } from "@/lib/student-history";
import {
  useCounselActions,
  useFeedbackRequests,
  useMeetings,
} from "@/store/counsel";
import { useTermFeedback } from "@/store/term-feedback";

/**
 * 내 상담의 구역 (제목 + 목록)
 * @param {{ title: string, testId: string, children: ReactNode }} props
 * @returns {JSX.Element}
 */
function MySection({
  title,
  testId,
  children,
}: Readonly<{ title: string; testId: string; children: ReactNode }>) {
  return (
    <section className="mt-6" data-testid={testId}>
      <h3 className="mb-3 text-[15px] font-bold text-[#24332d]">{title}</h3>
      <div className="grid gap-3">{children}</div>
    </section>
  );
}

/**
 * 비었을 때 안내
 * @param {{ children: ReactNode }} props
 * @returns {JSX.Element}
 */
function Empty({ children }: Readonly<{ children: ReactNode }>) {
  return <p className="text-muted-foreground text-xs">{children}</p>;
}

/**
 * 학생 내 상담 페이지: 학기별 선생님 피드백(읽기 전용), 면담 신청, 피드백 요청.
 * 새 요청은 내 시험지 › 채점 결과에서 보낸다. (프로토타입 csRenderMyCounsel)
 * TODO: 상담 API 연동
 * @returns {JSX.Element}
 */
export default function MyCounselPage() {
  const student = useCurrentProfile()?.name ?? "학생";
  const teacher = useTeacherOf(student);
  const termNotes = useTermFeedback(student);
  const allRequests = useFeedbackRequests();
  const allMeetings = useMeetings();
  const { cancelMeeting, acceptProposal } = useCounselActions();

  const notes = useMemo(
    () => Object.entries(termNotes).sort((a, b) => b[0].localeCompare(a[0])),
    [termNotes],
  );
  const requests = useMemo(
    () =>
      allRequests
        .filter((item) => item.student === student)
        .sort((a, b) => b.createdAt - a.createdAt),
    [allRequests, student],
  );
  const meetings = useMemo(
    () =>
      allMeetings
        .filter((item) => item.student === student)
        .sort((a, b) => b.createdAt - a.createdAt)
        .map((meeting) => ({
          meeting,
          queue:
            meeting.status === "pending" ? queueText(allMeetings, meeting) : "",
        })),
    [allMeetings, student],
  );

  return (
    <>
      <p className="text-muted-foreground mt-4 text-xs">
        새 피드백 요청과 면담 신청은 내 시험지 › 채점 결과에서 보낼 수 있어요.
      </p>
      <MySection title="학기별 선생님 피드백" testId="my-term-feedback">
        {notes.map(([term, text]) => (
          <article key={term} className="surface grid gap-1.5 px-4 py-3.5">
            <header className="flex items-center justify-between gap-2">
              <strong className="text-[13.5px]">{termLabel(term)}</strong>
              <small className="text-muted-foreground">{teacher}</small>
            </header>
            <p className="text-[13px] leading-relaxed whitespace-pre-line text-[#404a45]">
              {text}
            </p>
          </article>
        ))}
        {notes.length === 0 && <Empty>아직 학기 피드백이 없어요.</Empty>}
      </MySection>
      <MySection title="면담 신청" testId="my-meetings">
        {meetings.map(({ meeting, queue }) => (
          <MyMeetingCard
            key={meeting.id}
            meeting={meeting}
            queue={queue}
            onCancel={cancelMeeting}
            onAcceptProposal={acceptProposal}
          />
        ))}
        {meetings.length === 0 && <Empty>신청한 면담이 없어요.</Empty>}
      </MySection>
      <MySection title="피드백 요청" testId="my-feedback-requests">
        {requests.map((request) => (
          <FeedbackRequestCard key={request.id} request={request} />
        ))}
        {requests.length === 0 && <Empty>보낸 피드백 요청이 없어요.</Empty>}
      </MySection>
    </>
  );
}
