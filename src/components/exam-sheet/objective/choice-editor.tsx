import { memo, useCallback, type ChangeEvent } from "react";
import { CHOICE_MARKS } from "@/lib/exam-sheet";
import { cn } from "@/lib/utils";

type Props = {
  /** 문항 위치 (0부터) */
  questionIndex: number;
  /** 보기 위치 (0부터) */
  index: number;
  label: string;
  correct: boolean;
  onChange: (questionIndex: number, index: number, value: string) => void;
  onToggleAnswer: (questionIndex: number, index: number) => void;
};

/**
 * 객관식 보기 하나 편집. 번호를 누르면 정답 지정·해제(여러 개 가능), 오른쪽 칸에 보기 내용.
 * @param {Props} props
 * @returns {JSX.Element}
 */
function ChoiceEditor({
  questionIndex,
  index,
  label,
  correct,
  onChange,
  onToggleAnswer,
}: Readonly<Props>) {
  const no = questionIndex + 1;
  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) =>
      onChange(questionIndex, index, event.target.value),
    [onChange, questionIndex, index],
  );
  const handleToggle = useCallback(
    () => onToggleAnswer(questionIndex, index),
    [onToggleAnswer, questionIndex, index],
  );

  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-[7px] border border-[#e9ece8] px-1.5 py-1",
        correct && "bg-mint/35 border-dashed border-[#85b9a5]",
      )}
    >
      <button
        type="button"
        aria-pressed={correct}
        onClick={handleToggle}
        title={correct ? "정답 해제" : "정답으로 지정"}
        aria-label={`${no}번 문항 ${CHOICE_MARKS[index]} 정답 ${correct ? "해제" : "지정"}`}
        className={cn(
          "grid size-7 shrink-0 place-items-center rounded-md text-sm text-[#97a09b] hover:bg-white",
          correct && "bg-[#85b9a5] text-white hover:bg-[#85b9a5]",
        )}
      >
        {CHOICE_MARKS[index]}
      </button>
      <input
        value={label}
        onChange={handleChange}
        placeholder={`보기 ${index + 1}`}
        aria-label={`${no}번 문항 보기 ${index + 1}`}
        className="h-8 min-w-0 flex-1 rounded-md bg-white px-2 text-[13px] text-[#3c4943] outline-none focus:ring-2 focus:ring-[#cfe6dc]"
      />
    </div>
  );
}

export default memo(ChoiceEditor);
