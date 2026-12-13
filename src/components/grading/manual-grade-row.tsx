import { memo, useCallback } from "react";
import type { GradingItem } from "@/lib/graded-sheet";
import { cn } from "@/lib/utils";

type Props = {
  index: number;
  item: GradingItem;
  onMark: (index: number, mark: "o" | "x") => void;
};

const MARK_BUTTON =
  "size-9 rounded-lg border bg-white text-[19px] font-bold text-[#b8bfba] hover:border-[#b7c2bd] aria-pressed:border-[#e7b4af] aria-pressed:text-[#d83f36]";

/**
 * 수동채점 문항 한 줄: 문항, 인식 답안(명확 인식/확인 필요), ○/× 버튼.
 * 같은 버튼을 다시 누르면 표시를 지운다.
 * @param {Props} props
 * @returns {JSX.Element}
 */
function ManualGradeRow({ index, item, onMark }: Readonly<Props>) {
  const handleCorrect = useCallback(() => onMark(index, "o"), [onMark, index]);
  const handleWrong = useCallback(() => onMark(index, "x"), [onMark, index]);
  return (
    <div
      className="flex items-center justify-between gap-2.5 rounded-[9px] border px-3 py-2.5"
      data-testid="manual-grade-row"
    >
      <div className="flex min-w-0 items-start gap-2.25">
        <span className="grid size-5.5 flex-none place-items-center rounded-full bg-[#eef2ef] text-[11px] font-bold text-[#56635e]">
          {index + 1}
        </span>
        <div>
          <p className="mb-0.5 text-[12.5px] text-[#404a45]">{item.question}</p>
          <small className="text-muted-foreground text-[11px]">
            인식 답안: <b className="text-[#2c4a8c]">{item.studentAnswer}</b>
            <em
              className={cn(
                "ml-1 rounded px-1.5 py-px text-[9px] font-bold not-italic",
                item.recognized
                  ? "text-primary bg-[#e2f1ea]"
                  : "bg-[#fdebdb] text-[#b4541d]",
              )}
            >
              {item.recognized ? "명확 인식" : "확인 필요"}
            </em>
          </small>
        </div>
      </div>
      <div className="flex flex-none gap-1.5">
        <button
          type="button"
          className={MARK_BUTTON}
          aria-pressed={item.mark === "o"}
          aria-label={`${index + 1}번 정답`}
          onClick={handleCorrect}
        >
          ○
        </button>
        <button
          type="button"
          className={MARK_BUTTON}
          aria-pressed={item.mark === "x"}
          aria-label={`${index + 1}번 오답`}
          onClick={handleWrong}
        >
          ×
        </button>
      </div>
    </div>
  );
}

export default memo(ManualGradeRow);
