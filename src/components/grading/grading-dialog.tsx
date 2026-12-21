import { useCallback, useMemo, useState, type ReactNode } from "react";
import { Printer } from "lucide-react";
import ExamFeedbackBox from "@/components/counsel/exam-feedback-box";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { autoMarks, currentMarks, type GradingItem } from "@/lib/graded-sheet";
import { cn } from "@/lib/utils";
import {
  useGradingActions,
  useGradingItems,
  useGradingRecord,
} from "@/store/grading";
import type { GradingRecord } from "@/type";
import GradedSheet from "./graded-sheet";
import ManualGradeRow from "./manual-grade-row";
import PrintSelectDialog from "./print-select-dialog";

type Props = {
  /** 열 채점 기록 키 (null이면 닫힘) */
  recordKey: string | null;
  onClose: () => void;
};

/** 머리글 정보 칩 (학생, 클래스, 카테고리) */
const META_CHIP = "rounded-full bg-[#f1f4f1] px-2.5 py-1.25 text-[#56635e]";

/**
 * 채점 모달 칸 하나 (제목 + 내용)
 * @param {{ title: string, children: ReactNode }} props
 * @returns {JSX.Element}
 */
function GradeColumn({
  title,
  children,
}: Readonly<{ title: string; children: ReactNode }>) {
  return (
    <section className="flex min-w-0 flex-col">
      <h4 className="border-primary mb-2.75 border-l-[3px] pl-2.25 text-[12.5px] leading-[1.1] font-bold tracking-[.2px] text-[#404a45]">
        {title}
      </h4>
      <div className="flex flex-1 flex-col gap-2.75">{children}</div>
    </section>
  );
}

type BodyProps = {
  recordKey: string;
  record: GradingRecord;
  items: GradingItem[];
};

/**
 * 채점 모달 내용: 자동채점 결과 / 수동채점 / 수동채점 결과, 인쇄·채점 완료
 * @param {BodyProps} props
 * @returns {JSX.Element}
 */
function GradingBody({ recordKey, record, items }: Readonly<BodyProps>) {
  const actions = useGradingActions();
  const [printOpen, setPrintOpen] = useState(false);
  const auto = useMemo(() => autoMarks(items), [items]);
  const manual = useMemo(() => currentMarks(items), [items]);
  const autoCount = useMemo(
    () => auto.filter((mark) => mark === "o").length,
    [auto],
  );
  const notDone = useMemo(
    () => manual.filter((mark) => mark === null).length,
    [manual],
  );
  const done = record.status === "채점 완료";

  const handleMark = useCallback(
    (index: number, mark: "o" | "x") => actions.mark(recordKey, index, mark),
    [actions, recordKey],
  );
  const handleComplete = useCallback(
    () => actions.complete(recordKey),
    [actions, recordKey],
  );
  const handleOpenPrint = useCallback(() => setPrintOpen(true), []);

  return (
    <>
      <div className="pr-6">
        <p className="eyebrow">GRADING RESULT</p>
        <DialogTitle className="text-xl">{record.paper}</DialogTitle>
        <DialogDescription asChild>
          <div className="mt-2.5 flex flex-wrap gap-1.75 text-xs">
            <span className={META_CHIP}>
              {record.student} · {record.grade}
            </span>
            <span className={META_CHIP}>
              {record.academy} · {record.className}
            </span>
            <span className={META_CHIP}>{record.category}</span>
            <span
              data-testid="grading-status"
              className={cn(
                "rounded-full px-2.5 py-1.25",
                done
                  ? "text-primary bg-[#e2f1ea]"
                  : "bg-[#fdebdb] text-[#b4541d]",
              )}
            >
              {record.status}
            </span>
          </div>
        </DialogDescription>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(255px,1fr))] items-stretch gap-3.5">
        <GradeColumn title="자동채점 결과">
          <GradedSheet
            record={record}
            items={items}
            marks={auto}
            size="panel"
          />
          <p
            className="text-muted-foreground text-[11.5px]"
            data-testid="auto-summary"
          >
            명확히 인식된 정답 <b className="text-[#404a45]">{autoCount}</b>
            {"문항을 자동으로 ○ 처리했어요."}
            <br />
            {notDone > 0 ? (
              <>
                채점이 완료되지 않은 <b className="text-[#404a45]">{notDone}</b>
                {"문항은 가운데에서 수동으로 채점해 주세요."}
              </>
            ) : (
              "모든 문항 채점이 완료되었어요."
            )}
          </p>
        </GradeColumn>
        <GradeColumn title="수동채점">
          <div className="grid flex-1 content-start gap-2 rounded-xl border px-3.5 py-3.25">
            {items.map((item, index) => (
              <ManualGradeRow
                key={item.question}
                index={index}
                item={item}
                onMark={handleMark}
              />
            ))}
          </div>
        </GradeColumn>
        <GradeColumn title="수동채점 결과">
          <div data-testid="manual-result" className="flex flex-1 flex-col">
            <GradedSheet
              record={record}
              items={items}
              marks={manual}
              size="panel"
            />
          </div>
        </GradeColumn>
      </div>

      <ExamFeedbackBox key={recordKey} record={record} />

      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t pt-3">
        <span className="text-muted-foreground text-[11px]">
          {done
            ? "채점 완료됨 · 언제든 수정 가능"
            : "평가자가 완료를 눌러야 채점 완료됩니다"}
        </span>
        <div className="flex flex-none items-center gap-2">
          <Button variant="secondary" onClick={handleOpenPrint}>
            <Printer />
            인쇄
          </Button>
          <Button onClick={handleComplete}>
            {done ? "다시 완료" : "채점 완료"}
          </Button>
        </div>
      </div>
      <p className="text-[11px] leading-[1.55] text-[#87938f]">
        원본 시험지 이미지는 유지하고, 정답·오답 표시는 별도 좌표 데이터로 화면
        위에 겹쳐 표시합니다.
      </p>

      <PrintSelectDialog
        open={printOpen}
        onOpenChange={setPrintOpen}
        record={record}
        items={items}
      />
    </>
  );
}

/**
 * 채점 모달 (프로토타입 examDetailModal). 채점 관리 행·학생 상세 보기에서 연다.
 * 자동채점(명확히 인식한 정답만 ○)을 보고 가운데에서 ○/×로 수동채점한 뒤 채점 완료를 누른다.
 * 완료 후에도 고칠 수 있고, 고치면 점수가 바로 바뀐다. 인쇄는 선택 인쇄 창으로 연다.
 * 아래에 시험별 선생님 피드백(선택)을 쓸 수 있다.
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function GradingDialog({ recordKey, onClose }: Readonly<Props>) {
  const record = useGradingRecord(recordKey);
  const items = useGradingItems(recordKey);
  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (!open) onClose();
    },
    [onClose],
  );

  return (
    <Dialog open={recordKey !== null} onOpenChange={handleOpenChange}>
      <DialogContent
        className="max-h-[97vh] max-w-[98vw] overflow-y-auto sm:max-w-[min(1800px,98vw)]"
        data-testid="grading-dialog"
      >
        {recordKey && record && items && (
          <GradingBody recordKey={recordKey} record={record} items={items} />
        )}
      </DialogContent>
    </Dialog>
  );
}
