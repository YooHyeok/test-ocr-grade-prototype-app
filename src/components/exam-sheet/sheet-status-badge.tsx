import { sheetStatusLabel } from "@/lib/exam-sheet";
import { cn } from "@/lib/utils";
import type { SheetStatus } from "@/type";

type Props = {
  status: SheetStatus;
  className?: string;
};

/**
 * 시험지 상태 배지. 작성 중(노랑) / 출제(초록)
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function SheetStatusBadge({
  status,
  className,
}: Readonly<Props>) {
  return (
    <span
      data-testid="sheet-status"
      className={cn(
        "inline-flex shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold whitespace-nowrap",
        status === "published"
          ? "bg-mint-soft text-primary"
          : "bg-[#fff1cc] text-[#8a6100]",
        className,
      )}
    >
      {sheetStatusLabel(status)}
    </span>
  );
}
