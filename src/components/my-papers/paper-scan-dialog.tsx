import { useCallback, useMemo } from "react";
import ResultCounsel from "@/components/counsel/result-counsel";
import GradedSheet from "@/components/grading/graded-sheet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  buildGradingItems,
  currentMarks,
  paperToRecord,
} from "@/lib/graded-sheet";
import type { MyPaper } from "@/type";

/** original: 원본 시험지(채점 표시 없음) / result: 채점 결과 */
export type ScanMode = "original" | "result";

type Props = {
  /** 볼 시험지 (null이면 닫힘) */
  paper: MyPaper | null;
  mode: ScanMode;
  /** 시험지 머리글에 쓸 학생 이름 */
  studentName: string;
  onClose: () => void;
};

const COPY: Record<ScanMode, { title: string; help: string }> = {
  original: {
    title: "원본 시험지",
    help: "학생이 업로드한 사진을 원근 보정한 원본입니다. 채점 표시는 없습니다.",
  },
  result: {
    title: "채점 결과",
    help: "학생이 업로드한 사진을 원근 보정한 뒤, 등록된 좌표 기준으로 정답·오답을 겹쳐 표시합니다.",
  },
};

type BodyProps = {
  paper: MyPaper;
  mode: ScanMode;
  studentName: string;
};

/**
 * 업로드 사진 모양의 시험지 (원본이면 채점 표시 없이)
 * @param {BodyProps} props
 * @returns {JSX.Element}
 */
function PaperScanBody({ paper, mode, studentName }: Readonly<BodyProps>) {
  const record = useMemo(
    () => paperToRecord(paper, studentName),
    [paper, studentName],
  );
  const items = useMemo(() => buildGradingItems(record), [record]);
  const marks = useMemo(
    () => (mode === "result" ? currentMarks(items) : items.map(() => null)),
    [items, mode],
  );
  return (
    <>
      <div>
        <p className="eyebrow">GRADING RESULT</p>
        <DialogTitle className="text-xl">{COPY[mode].title}</DialogTitle>
        {mode === "result" && (
          <p
            className="text-primary mt-1 text-sm font-bold"
            data-testid="scan-score"
          >
            {paper.score ?? 0}점
          </p>
        )}
      </div>
      <GradedSheet
        record={record}
        items={items}
        marks={marks}
        size="panel"
        photo
      />
      {mode === "result" && <ResultCounsel record={record} items={items} />}
      <DialogDescription className="text-[11px] leading-[1.55] text-[#87938f]">
        {COPY[mode].help}
      </DialogDescription>
    </>
  );
}

/**
 * 내 시험지의 원본 보기 / 채점 결과 창 (프로토타입 resultModal)
 * 채점 결과에서는 선생님 피드백을 보고 피드백 요청·면담 신청을 보낼 수 있다.
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function PaperScanDialog({
  paper,
  mode,
  studentName,
  onClose,
}: Readonly<Props>) {
  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (!open) onClose();
    },
    [onClose],
  );
  return (
    <Dialog open={paper !== null} onOpenChange={handleOpenChange}>
      <DialogContent
        className="grid max-h-[92vh] gap-4 overflow-y-auto sm:max-w-[min(820px,96vw)]"
        data-testid="paper-scan-dialog"
      >
        {paper && (
          <PaperScanBody paper={paper} mode={mode} studentName={studentName} />
        )}
      </DialogContent>
    </Dialog>
  );
}
