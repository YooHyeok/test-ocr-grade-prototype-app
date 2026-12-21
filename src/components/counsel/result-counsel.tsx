import { memo, useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { useTeacherOf } from "@/hooks/use-counsel-people";
import { recordKey, type GradingItem } from "@/lib/graded-sheet";
import { useExamFeedbacks } from "@/store/counsel";
import type { GradingRecord } from "@/type";
import FeedbackRequestDialog from "./feedback-request-dialog";
import MeetingDialog from "./meeting-dialog";
import SectionHeading from "./section-heading";

type Props = {
  record: GradingRecord;
  items: GradingItem[];
};

/**
 * 학생 채점 결과 아래: 이 시험의 선생님 피드백과 피드백 요청·면담 신청 버튼.
 * (프로토타입 csRenderResultExtras)
 * @param {Props} props
 * @returns {JSX.Element}
 */
function ResultCounsel({ record, items }: Readonly<Props>) {
  const teacher = useTeacherOf(record.student);
  const feedback = useExamFeedbacks()[recordKey(record)];
  const [opened, setOpened] = useState<"request" | "meeting" | null>(null);
  const questions = useMemo(() => items.map((item) => item.question), [items]);

  const handleRequest = useCallback(() => setOpened("request"), []);
  const handleMeeting = useCallback(() => setOpened("meeting"), []);
  const handleClose = useCallback(() => setOpened(null), []);

  return (
    <>
      <section
        className="grid gap-1.5 rounded-[11px] border px-3.5 py-3"
        data-testid="result-feedback"
      >
        <SectionHeading title="선생님 피드백" />
        {feedback ? (
          <>
            <p className="text-[13px] leading-relaxed whitespace-pre-line text-[#404a45]">
              {feedback}
            </p>
            <small className="text-muted-foreground">{teacher}</small>
          </>
        ) : (
          <p className="text-muted-foreground text-xs">
            아직 선생님 피드백이 없어요.
          </p>
        )}
      </section>
      <div className="flex flex-wrap items-center justify-end gap-2">
        <span className="text-muted-foreground mr-auto text-xs">
          이 시험에 대해 선생님께
        </span>
        <Button variant="outline" onClick={handleRequest}>
          피드백 요청
        </Button>
        <Button onClick={handleMeeting}>면담 신청</Button>
      </div>
      <FeedbackRequestDialog
        open={opened === "request"}
        onClose={handleClose}
        record={record}
        teacher={teacher}
        questions={questions}
      />
      <MeetingDialog
        open={opened === "meeting"}
        onClose={handleClose}
        record={record}
        teacher={teacher}
      />
    </>
  );
}

export default memo(ResultCounsel);
