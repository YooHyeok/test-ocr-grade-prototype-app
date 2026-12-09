import { memo, useCallback, type ChangeEvent } from "react";
import { X } from "lucide-react";
import { CHOICE_MARKS } from "@/lib/exam-sheet";
import { cn } from "@/lib/utils";
import type { ObjectiveQuestion as Question } from "@/type";
import ChoiceEditor from "./choice-editor";
import ChoiceOption from "./choice-option";

type Props = {
  index: number;
  question: Question;
  selected: boolean;
  editing: boolean;
  onSelect: (index: number) => void;
  onChangeQuestion: (index: number, value: string) => void;
  onChangeChoice: (questionIndex: number, index: number, value: string) => void;
  onToggleAnswer: (questionIndex: number, index: number) => void;
  onRemove: (index: number) => void;
};

/**
 * 객관식 문항 하나 (질문 + 보기 목록). 누르면 좌측 요약 패널에 표시된다.
 * 편집 모드에서는 질문·보기를 고치고, 번호를 눌러 정답을 지정한다. (여러 개 가능)
 * @param {Props} props
 * @returns {JSX.Element}
 */
function ObjectiveQuestion({
  index,
  question,
  selected,
  editing,
  onSelect,
  onChangeQuestion,
  onChangeChoice,
  onToggleAnswer,
  onRemove,
}: Readonly<Props>) {
  const no = index + 1;
  const handleSelect = useCallback(() => onSelect(index), [onSelect, index]);
  const handleQuestion = useCallback(
    (event: ChangeEvent<HTMLInputElement>) =>
      onChangeQuestion(index, event.target.value),
    [onChangeQuestion, index],
  );
  const handleRemove = useCallback(() => onRemove(index), [onRemove, index]);

  // 선택 표시는 주관식 답 영역과 같은 코랄. (초록은 정답 보기 표시에만 쓴다)
  const frame = cn(
    "mb-2.5 block w-full rounded-[9px] border border-[#ece9e1] px-3.5 py-3 text-left",
    selected &&
      "border-coral bg-coral/5 shadow-[0_0_0_2px_rgba(240,139,114,.18)]",
  );
  const multi = question.answers.length > 1 && (
    <em className="bg-mint-soft text-primary ml-1.5 rounded-full px-2 py-px text-[10px] font-bold not-italic">
      정답 {question.answers.length}개
    </em>
  );

  if (editing)
    return (
      // 문항 안 입력칸에 들어가면 이 문항을 고른 것으로 본다.
      <div
        className={frame}
        onFocus={handleSelect}
        data-testid="sheet-question"
      >
        <div className="mb-2 flex items-center gap-1.5">
          <span className="text-foreground text-sm font-semibold">{no}.</span>
          <input
            value={question.question}
            onChange={handleQuestion}
            placeholder="문항 질문을 입력하세요"
            aria-label={`${no}번 문항 질문`}
            className="field h-8 min-w-0 flex-1 rounded-md text-[13px]"
          />
          {multi}
          <button
            type="button"
            onClick={handleRemove}
            aria-label={`${no}번 문항 삭제`}
            className="hover:text-coral-strong grid size-7 shrink-0 place-items-center rounded-md text-[#9aa5a0] hover:bg-[#fbeae6]"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="grid gap-1.5">
          {question.choices.map((choice, choiceIndex) => (
            <ChoiceEditor
              key={CHOICE_MARKS[choiceIndex]}
              questionIndex={index}
              index={choiceIndex}
              label={choice}
              correct={question.answers.includes(choiceIndex)}
              onChange={onChangeChoice}
              onToggleAnswer={onToggleAnswer}
            />
          ))}
        </div>
      </div>
    );

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={handleSelect}
      data-testid="sheet-question"
      className={cn(frame, !selected && "hover:border-coral/60")}
    >
      <div className="text-foreground mb-2 flex items-center text-sm font-semibold">
        <span className={question.voided ? "line-through opacity-60" : ""}>
          {no}. {question.question}
        </span>
        {multi}
        {question.voided && (
          <em className="bg-coral-soft text-coral-strong ml-1.5 rounded-full px-2 py-px text-[10px] font-bold not-italic">
            채점 제외
          </em>
        )}
      </div>
      <div className="grid gap-1.5">
        {question.choices.map((choice, choiceIndex) => (
          <ChoiceOption
            key={CHOICE_MARKS[choiceIndex]}
            index={choiceIndex}
            label={choice}
            correct={question.answers.includes(choiceIndex)}
          />
        ))}
      </div>
    </button>
  );
}

export default memo(ObjectiveQuestion);
