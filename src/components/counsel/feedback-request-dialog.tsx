import {
  useCallback,
  useState,
  type ChangeEvent,
  type FormEvent,
  type MouseEvent,
} from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { recordKey } from "@/lib/graded-sheet";
import { useCounselActions } from "@/store/counsel";
import type { GradingRecord } from "@/type";

type Props = {
  open: boolean;
  onClose: () => void;
  record: GradingRecord;
  /** 받는 선생님 */
  teacher: string;
  /** 문항 글 (번호 순) */
  questions: string[];
};

type BodyProps = Omit<Props, "open">;

/**
 * 피드백 요청 내용: 궁금한 문항(선택, 여러 개) + 내 공부 방식과 고민(필수)
 * @param {BodyProps} props
 * @returns {JSX.Element}
 */
function FeedbackRequestBody({
  onClose,
  record,
  teacher,
  questions,
}: Readonly<BodyProps>) {
  const { sendFeedbackRequest } = useCounselActions();
  const [picked, setPicked] = useState<number[]>([]);
  const [body, setBody] = useState("");
  const [error, setError] = useState("");

  const handlePick = useCallback((event: MouseEvent<HTMLButtonElement>) => {
    const no = Number(event.currentTarget.value);
    setPicked((prev) =>
      prev.includes(no)
        ? prev.filter((item) => item !== no)
        : [...prev, no].sort((a, b) => a - b),
    );
  }, []);
  const handleBody = useCallback((event: ChangeEvent<HTMLTextAreaElement>) => {
    setBody(event.target.value);
    setError("");
  }, []);
  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const text = body.trim();
      if (!text) {
        setError("공부 방식이나 고민을 적어 주세요.");
        return;
      }
      sendFeedbackRequest({
        student: record.student,
        teacher,
        paper: record.paper,
        recordKey: recordKey(record),
        questions: picked,
        body: text,
      });
      onClose();
      toast.success(
        "피드백 요청을 보냈어요. 내 상담에서 답변을 확인할 수 있어요.",
      );
    },
    [body, picked, record, teacher, sendFeedbackRequest, onClose],
  );

  return (
    <form className="grid gap-4" onSubmit={handleSubmit}>
      <div>
        <p className="eyebrow">FEEDBACK REQUEST</p>
        <DialogTitle className="text-xl">피드백 요청</DialogTitle>
        <DialogDescription className="mt-1 text-[13px]">
          {record.paper} · 받는 선생님 <strong>{teacher}</strong>
        </DialogDescription>
      </div>
      <fieldset className="grid gap-2">
        <legend className="mb-2 text-xs font-bold text-[#404a45]">
          궁금한 문항
          <small className="text-muted-foreground ml-1.5 font-medium">
            여러 개 고를 수 있어요 (선택)
          </small>
        </legend>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-1.5">
          {questions.map((question, index) => (
            <button
              key={question}
              type="button"
              value={index + 1}
              onClick={handlePick}
              aria-pressed={picked.includes(index + 1)}
              className="group aria-pressed:border-primary aria-pressed:text-primary flex items-start gap-2 rounded-lg border bg-white px-2.5 py-2 text-left text-xs text-[#52605b]"
            >
              <b className="group-aria-pressed:bg-primary grid size-5 shrink-0 place-items-center rounded-full bg-[#eef1ee] text-[11px] group-aria-pressed:text-white">
                {index + 1}
              </b>
              <span className="line-clamp-2">{question}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <label className="grid gap-2 text-xs font-bold text-[#404a45]">
        내 공부 방식과 고민
        <textarea
          name="body"
          rows={5}
          value={body}
          onChange={handleBody}
          placeholder="예: 저는 이렇게 공부하고 있는데, 이 부분에서 시간이 많이 걸리고 비효율적인 것 같아요. 어떻게 공부하면 좋을까요?"
          className="w-full resize-y rounded-lg border px-2.5 py-2 text-[13px] leading-relaxed font-normal"
        />
      </label>
      {error && (
        <p className="text-destructive text-xs font-bold" role="alert">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onClose}>
          취소
        </Button>
        <Button type="submit">요청 보내기</Button>
      </div>
    </form>
  );
}

/**
 * 피드백 요청 창 (학생 채점 결과 › 피드백 요청). 프로토타입 csOpenFeedbackRequest
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function FeedbackRequestDialog({
  open,
  ...props
}: Readonly<Props>) {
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
        data-testid="feedback-request-dialog"
      >
        {open && <FeedbackRequestBody {...props} />}
      </DialogContent>
    </Dialog>
  );
}
