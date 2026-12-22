import { memo, useCallback, useState, type ChangeEvent } from "react";
import StatusBadge from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import type { FeedbackRequest } from "@/lib/counsel";

type Props = {
  request: FeedbackRequest;
  /** 선생님 화면: 답변 보내기 (없으면 학생 화면) */
  onAnswer?: (id: number, text: string) => void;
};

/**
 * 문항 번호 목록 → "2번, 5번 문항"
 * @param {number[]} questions - 문항 번호
 * @returns {string}
 */
function questionLabel(questions: number[]) {
  return questions.length
    ? `${questions.map((no) => `${no}번`).join(", ")} 문항`
    : "";
}

/**
 * 피드백 요청 카드. 선생님 화면에서는 답변 칸을, 학생 화면에서는 받은 답변을 보여준다.
 * @param {Props} props
 * @returns {JSX.Element}
 */
function FeedbackRequestCard({ request, onAnswer }: Readonly<Props>) {
  const [draft, setDraft] = useState("");
  const teacherView = Boolean(onAnswer);
  const meta = [
    teacherView ? request.paper : "",
    questionLabel(request.questions),
    teacherView ? "" : request.teacher,
    teacherView ? new Date(request.createdAt).toLocaleDateString("ko-KR") : "",
  ].filter(Boolean);

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLTextAreaElement>) => setDraft(event.target.value),
    [],
  );
  const handleSend = useCallback(() => {
    if (draft.trim()) onAnswer?.(request.id, draft);
  }, [onAnswer, request.id, draft]);

  return (
    <article
      className="surface grid gap-2.5 px-4 py-3.5"
      data-testid="feedback-request-card"
    >
      <header className="flex items-center gap-2.5">
        {teacherView && (
          <span className="bg-primary grid size-8 shrink-0 place-items-center rounded-full text-[13px] text-white">
            {request.student[0]}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <strong className="block text-[13.5px]">
            {teacherView ? request.student : request.paper}
          </strong>
          <small className="text-muted-foreground">{meta.join(" · ")}</small>
        </div>
        {request.answer ? (
          <StatusBadge tone="done">답변 완료</StatusBadge>
        ) : (
          <StatusBadge tone="review">답변 대기</StatusBadge>
        )}
      </header>
      <p className="border-l-[3px] border-[#dfe5e1] pl-2.5 text-[13px] leading-relaxed whitespace-pre-line text-[#52605b]">
        {request.body}
      </p>
      {request.answer && (
        <div className="rounded-lg bg-[#f5f7f4] px-3 py-2.5">
          <b className="text-primary text-xs">
            {teacherView ? "내 답변" : `${request.teacher} 답변`}
          </b>
          <p className="mt-1 text-[13px] leading-relaxed whitespace-pre-line text-[#404a45]">
            {request.answer.text}
          </p>
        </div>
      )}
      {teacherView && !request.answer && (
        <>
          <textarea
            rows={3}
            value={draft}
            onChange={handleChange}
            aria-label={`${request.student} 답변`}
            placeholder="학생의 공부 방식을 존중하면서, 구체적인 공부 방법을 제안해 주세요."
            className="w-full resize-y rounded-lg border px-2.5 py-2 text-[13px] leading-relaxed"
          />
          <div className="flex justify-end">
            <Button size="sm" onClick={handleSend} disabled={!draft.trim()}>
              답변 보내기
            </Button>
          </div>
        </>
      )}
    </article>
  );
}

export default memo(FeedbackRequestCard);
