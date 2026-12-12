import { createPortal } from "react-dom";
import type { GradeMark, GradingItem } from "@/lib/graded-sheet";
import type { GradingRecord } from "@/type";
import GradedSheet from "./graded-sheet";

type Props = {
  record: Pick<GradingRecord, "paper" | "category" | "student">;
  items: GradingItem[];
  marks: GradeMark[];
};

/**
 * 인쇄용 채점 시험지. 화면에는 보이지 않고, 인쇄할 때만 이것만 찍힌다. (index.css .sheet-print-area)
 * @param {Props} props
 * @returns {import("react").ReactPortal}
 */
export default function GradedPrintArea({
  record,
  items,
  marks,
}: Readonly<Props>) {
  return createPortal(
    <div className="sheet-print-area" data-testid="graded-print-area">
      <GradedSheet record={record} items={items} marks={marks} size="print" />
    </div>,
    document.body,
  );
}
