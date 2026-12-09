import { memo, useCallback, type ChangeEvent } from "react";
import { X } from "lucide-react";
import type { SubjectiveQuestion as Question } from "@/type";
import AnswerRegion from "./answer-region";

type Props = {
  index: number;
  question: Question;
  selected: boolean;
  editing: boolean;
  onSelect: (index: number) => void;
  onChange: (index: number, patch: Partial<Question>) => void;
  onRemove: (index: number) => void;
  onResize: (index: number, width: number, height: number) => void;
};

/**
 * 주관식 문항 하나. 질문, 답 작성 영역(OCR), 채점 기호(○/✕) 영역으로 구성된다.
 * 편집 모드에서는 질문·기준 답안을 바로 고치고, 문항을 지우거나 영역 크기를 조절한다.
 * @param {Props} props
 * @returns {JSX.Element}
 */
function SubjectiveQuestion({
  index,
  question,
  selected,
  editing,
  onSelect,
  onChange,
  onRemove,
  onResize,
}: Readonly<Props>) {
  const no = index + 1;
  const handleSelect = useCallback(() => onSelect(index), [onSelect, index]);
  const handleQuestion = useCallback(
    (event: ChangeEvent<HTMLInputElement>) =>
      onChange(index, { question: event.target.value }),
    [onChange, index],
  );
  const handleAnswer = useCallback(
    (event: ChangeEvent<HTMLTextAreaElement>) =>
      onChange(index, { answer: event.target.value }),
    [onChange, index],
  );
  const handleRemove = useCallback(() => onRemove(index), [onRemove, index]);
  const handleResize = useCallback(
    (width: number, height: number) => onResize(index, width, height),
    [onResize, index],
  );

  return (
    <div className="mt-6 grid gap-2" data-testid="sheet-question">
      {editing ? (
        <div className="flex items-center gap-1.5 px-2">
          <span>{no}.</span>
          <input
            value={question.question}
            onChange={handleQuestion}
            onFocus={handleSelect}
            placeholder="문항 질문을 입력하세요"
            aria-label={`${no}번 문항 질문`}
            className="field h-8 min-w-0 flex-1 rounded-md text-[13px]"
          />
          <button
            type="button"
            onClick={handleRemove}
            aria-label={`${no}번 문항 삭제`}
            className="hover:text-coral-strong grid size-7 shrink-0 place-items-center rounded-md text-[#9aa5a0] hover:bg-[#fbeae6]"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <p className="flex items-center gap-1.5 px-2">
          <span>{no}.</span>
          <span className={question.voided ? "line-through opacity-60" : ""}>
            {question.question}
          </span>
          {question.voided && (
            <em className="bg-coral-soft text-coral-strong rounded-full px-2 py-px text-[10px] font-bold not-italic">
              채점 제외
            </em>
          )}
        </p>
      )}
      <div className="flex items-center gap-3">
        <AnswerRegion
          region={question.region}
          active={selected}
          voided={question.voided}
          onClick={handleSelect}
          onResize={editing ? handleResize : undefined}
        >
          {editing ? (
            <textarea
              value={question.answer}
              onChange={handleAnswer}
              placeholder="기준 답안 입력"
              aria-label={`${no}번 문항 기준 답안`}
              className="h-full w-full resize-none bg-transparent px-2 py-1.5 text-xs outline-none placeholder:text-[#8fb3a6]"
            />
          ) : (
            question.answer
          )}
        </AnswerRegion>
        <span
          title="채점 기호가 표시되는 영역"
          className="grid size-[42px] shrink-0 place-items-center rounded-md border-2 border-dashed border-[#d6c3bf] text-[23px] text-[#d9aaa3]"
        >
          ○
        </span>
      </div>
    </div>
  );
}

export default memo(SubjectiveQuestion);
