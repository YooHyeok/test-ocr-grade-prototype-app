import { memo, useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { usePrintSheet } from "@/hooks/use-print-sheet";
import {
  gradeVariants,
  type GradeVariant,
  type GradingItem,
} from "@/lib/graded-sheet";
import { cn } from "@/lib/utils";
import type { GradingRecord } from "@/type";
import GradedPrintArea from "./graded-print-area";
import GradedSheet from "./graded-sheet";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record: GradingRecord;
  items: GradingItem[];
};

/** 처음 고른 종류: 수동채점까지 완료된 시험지 */
const DEFAULT_INDEX = 2;

type OptionProps = {
  index: number;
  variant: GradeVariant;
  selected: boolean;
  record: GradingRecord;
  items: GradingItem[];
  onSelect: (index: number) => void;
};

/**
 * 인쇄할 시험지 종류 하나 (번호·이름·미리보기)
 * @param {OptionProps} props
 * @returns {JSX.Element}
 */
const PrintOption = memo(function PrintOption({
  index,
  variant,
  selected,
  record,
  items,
  onSelect,
}: Readonly<OptionProps>) {
  const handleClick = useCallback(() => onSelect(index), [onSelect, index]);
  return (
    <button
      type="button"
      aria-pressed={selected}
      data-testid="print-option"
      onClick={handleClick}
      className={cn(
        "flex flex-col gap-2.25 rounded-xl border-2 bg-white p-3 text-left hover:border-[#b7c2bd]",
        selected &&
          "border-primary hover:border-primary shadow-[0_0_0_3px_rgba(29,118,88,.12)]",
      )}
    >
      <span className="text-xs font-bold text-[#404a45]">
        <b className="bg-primary mr-1 inline-grid size-4.5 place-items-center rounded-full align-middle text-[11px] text-white">
          {index + 1}
        </b>
        {variant.label}
      </span>
      <div className="pointer-events-none overflow-hidden rounded-lg border border-[#e6e2d8]">
        <GradedSheet
          record={record}
          items={items}
          marks={variant.marks}
          size="thumb"
        />
      </div>
    </button>
  );
});

type BodyProps = Omit<Props, "open">;

/**
 * 선택 인쇄 창 내용. 창을 닫으면 사라지므로 다시 열면 기본 종류로 돌아간다.
 * @param {BodyProps} props
 * @returns {JSX.Element}
 */
function PrintSelectBody({ onOpenChange, record, items }: Readonly<BodyProps>) {
  const [selected, setSelected] = useState(DEFAULT_INDEX);
  const variants = useMemo(() => gradeVariants(items), [items]);
  const print = usePrintSheet();
  const handleCancel = useCallback(() => onOpenChange(false), [onOpenChange]);

  return (
    <>
      <div>
        <p className="eyebrow">PRINT PREVIEW</p>
        <DialogTitle className="text-xl">인쇄 미리보기</DialogTitle>
        <DialogDescription className="mt-1 text-xs">
          인쇄할 시험지를 선택한 뒤 인쇄하세요. 선택한 한 종류만 출력됩니다.
        </DialogDescription>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3.5">
        {variants.map((variant, index) => (
          <PrintOption
            key={variant.key}
            index={index}
            variant={variant}
            selected={index === selected}
            record={record}
            items={items}
            onSelect={setSelected}
          />
        ))}
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={handleCancel}>
          취소
        </Button>
        <Button onClick={print}>선택 인쇄</Button>
      </div>
      <GradedPrintArea
        record={record}
        items={items}
        marks={variants[selected].marks}
      />
    </>
  );
}

/**
 * 선택 인쇄 창: 원본 / 자동채점 / 수동채점까지 완료된 시험지 중 하나를 골라 인쇄한다. (프로토타입 printPreviewModal)
 * 인쇄 창을 닫거나 취소해도 이 창은 그대로 둔다. (인쇄할 때는 인쇄용 시험지만 찍힌다)
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function PrintSelectDialog({
  open,
  onOpenChange,
  record,
  items,
}: Readonly<Props>) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[94vh] overflow-y-auto sm:max-w-[min(1100px,96vw)]"
        data-testid="print-select-dialog"
      >
        <PrintSelectBody
          onOpenChange={onOpenChange}
          record={record}
          items={items}
        />
      </DialogContent>
    </Dialog>
  );
}
