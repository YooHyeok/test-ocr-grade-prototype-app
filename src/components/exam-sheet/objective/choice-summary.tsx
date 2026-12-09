import { useCallback, type ChangeEvent } from "react";
import VoidItemPanel from "@/components/exam-sheet/void-item-panel";
import { CHOICE_COUNTS } from "@shared/sheet-rules.ts";
import { CHOICE_MARKS } from "@/lib/exam-sheet";
import type { ObjectiveQuestion } from "@/type";
import ChoiceOption from "./choice-option";

type Props = {
  /** 0부터 시작하는 문항 index */
  index: number;
  question?: ObjectiveQuestion;
  editing: boolean;
  /** 출제한 시험지 (채점 제외 가능) */
  published: boolean;
  /** 양식 보기 수 (4 또는 5) */
  choiceCount: number | null;
  onChoiceCount: (count: number) => void;
  onVoid: (index: number) => void;
};

/**
 * 선택한 객관식 문항의 보기와 정답 요약. 편집 중에는 양식 보기 수(4지·5지)를 바꾸고,
 * 출제한 시험지에서는 채점 제외할 수 있다.
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function ChoiceSummary({
  index,
  question,
  editing,
  published,
  choiceCount,
  onChoiceCount,
  onVoid,
}: Readonly<Props>) {
  const handleCount = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) =>
      onChoiceCount(Number(event.target.value)),
    [onChoiceCount],
  );
  const handleVoid = useCallback(() => onVoid(index), [onVoid, index]);

  return (
    <aside className="bg-card mt-auto shrink-0 rounded-xl border p-4">
      <p className="eyebrow">QUESTION SUMMARY</p>
      <h3 className="mb-4 font-bold">{index + 1}번 문항</h3>
      {editing && (
        <label className="mb-3 grid gap-1 text-[11px] font-bold text-[#68746f]">
          보기 수 (양식 전체)
          <select
            value={choiceCount ?? CHOICE_COUNTS[0]}
            onChange={handleCount}
            aria-label="보기 수"
            className="field h-9 w-full rounded-md"
          >
            {CHOICE_COUNTS.map((count) => (
              <option key={count} value={count}>
                {count}지선다 ({CHOICE_MARKS.slice(0, count).join("")})
              </option>
            ))}
          </select>
        </label>
      )}
      {question && (
        <>
          <p className="text-foreground mb-3 text-[13px] font-semibold">
            {question.question || "(질문 없음)"}
          </p>
          <div className="grid gap-1.5">
            {question.choices.map((choice, choiceIndex) => (
              <ChoiceOption
                key={CHOICE_MARKS[choiceIndex]}
                index={choiceIndex}
                label={choice}
                correct={question.answers.includes(choiceIndex)}
                showBadge
              />
            ))}
          </div>
          {editing && (
            <p className="mt-2.5 text-[11px] leading-[1.55] text-[#87938f]">
              보기 번호를 누르면 정답으로 지정됩니다. 정답이 여러 개면 모두
              누르세요.
            </p>
          )}
          {published && (
            <VoidItemPanel voided={question.voided} onVoid={handleVoid} />
          )}
        </>
      )}
    </aside>
  );
}
