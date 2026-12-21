import { memo, useCallback, useMemo, useState, type ChangeEvent } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { recordKey } from "@/lib/graded-sheet";
import {
  useCounselActions,
  useExamFeedbacks,
  useFeedbackRequests,
  useMeetings,
} from "@/store/counsel";
import type { GradingRecord } from "@/type";
import SectionHeading from "./section-heading";

type Props = {
  record: GradingRecord;
};

/**
 * 채점 모달 아래 시험별 선생님 피드백 칸 (선택). 저장하면 그 학생만 채점 결과에서 볼 수 있다.
 * 이 시험에 들어온 피드백 요청·면담 신청이 있으면 상담 요청 화면으로 가는 링크를 보여준다.
 * (프로토타입 csRenderGradeFeedback)
 * @param {Props} props
 * @returns {JSX.Element}
 */
function ExamFeedbackBox({ record }: Readonly<Props>) {
  const key = recordKey(record);
  const feedbacks = useExamFeedbacks();
  const requests = useFeedbackRequests();
  const meetings = useMeetings();
  const { saveExamFeedback } = useCounselActions();
  const [draft, setDraft] = useState(feedbacks[key] ?? "");
  const [saved, setSaved] = useState("");

  const counselCount = useMemo(
    () =>
      requests.filter((item) => item.recordKey === key).length +
      meetings.filter(
        (item) =>
          item.student === record.student &&
          item.paper === record.paper &&
          item.status !== "rejected",
      ).length,
    [requests, meetings, key, record.student, record.paper],
  );

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLTextAreaElement>) => {
      setDraft(event.target.value);
      setSaved("");
    },
    [],
  );
  const handleSave = useCallback(() => {
    saveExamFeedback(key, draft);
    setSaved(draft.trim() ? "저장했어요 · 학생에게 보여요" : "지웠어요");
  }, [saveExamFeedback, key, draft]);

  return (
    <section className="grid gap-2" data-testid="exam-feedback">
      <SectionHeading
        title="선생님 피드백"
        hint="선택 · 학생 본인만 볼 수 있어요"
      />
      <textarea
        rows={3}
        value={draft}
        onChange={handleChange}
        aria-label="시험 피드백"
        placeholder="잘한 점, 아쉬운 점, 이렇게 해 보면 좋겠다는 제안을 적어 주세요."
        className="w-full resize-y rounded-lg border px-2.5 py-2 text-[13px] leading-relaxed"
      />
      <div className="flex flex-wrap items-center justify-end gap-2.5">
        {counselCount > 0 && (
          <Link
            to="/counsel"
            className="text-primary mr-auto text-xs font-bold hover:underline"
          >
            이 시험 상담 요청 {counselCount}건 보기 →
          </Link>
        )}
        <small
          className="text-primary text-[11.5px] font-bold"
          aria-live="polite"
        >
          {saved}
        </small>
        <Button variant="outline" size="sm" onClick={handleSave}>
          피드백 저장
        </Button>
      </div>
    </section>
  );
}

export default memo(ExamFeedbackBox);
