import { memo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import type { MyPaper } from "@/type";
import PaperThumb from "./paper-thumb";
import PaperActions from "./paper-actions";

type Props = {
  paper: MyPaper;
  onOriginal: (paper: MyPaper) => void;
  onResult: (paper: MyPaper) => void;
  onGrade: (paper: MyPaper) => void;
  onDelete: (paper: MyPaper) => void;
};

/**
 * 학생 시험지 이력 카드 하나. 원본 보기 / 채점 결과는 창으로 보여준다.
 * @param {Props} props
 * @returns {JSX.Element}
 */
function PaperCard({
  paper,
  onOriginal,
  onResult,
  onGrade,
  onDelete,
}: Readonly<Props>) {
  const handleOriginal = useCallback(
    () => onOriginal(paper),
    [onOriginal, paper],
  );
  const handleResult = useCallback(() => onResult(paper), [onResult, paper]);
  const handleGrade = useCallback(() => onGrade(paper), [onGrade, paper]);
  const handleDelete = useCallback(() => onDelete(paper), [onDelete, paper]);
  return (
    <article className="surface grid grid-cols-[112px_1fr] gap-4 p-3.5 max-sm:grid-cols-[92px_1fr]">
      <PaperThumb graded={paper.status === "채점 완료"} />
      <div className="relative flex flex-col items-start">
        <Button
          variant="secondary"
          size="sm"
          className="absolute top-0 right-0"
          onClick={handleOriginal}
        >
          원본 보기
        </Button>
        <span className="bg-mint-soft text-primary mb-2 inline-block rounded-full px-2 py-1 text-[10px] font-bold">
          {paper.category}
        </span>
        <h3 className="mb-1 pr-21 text-[15px] font-bold">{paper.title}</h3>
        <p className="text-muted-foreground text-xs">
          {paper.uploaded} · <strong>{paper.status}</strong>
        </p>
        <PaperActions
          status={paper.status}
          onDelete={handleDelete}
          onGrade={handleGrade}
          onResult={handleResult}
        />
      </div>
    </article>
  );
}

export default memo(PaperCard);
