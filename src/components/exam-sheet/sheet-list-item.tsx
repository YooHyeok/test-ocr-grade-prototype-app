import { memo, useCallback } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ExamSheet } from "@/type";
import SheetStatusBadge from "./sheet-status-badge";

type Props = {
  sheet: ExamSheet;
  selected: boolean;
  onSelect: (id: string) => void;
  icon: LucideIcon;
};

/**
 * 시험지 양식 목록의 항목 하나. (이름, 분류·문항 수·보기 수, 상태)
 * @param {Props} props
 * @returns {JSX.Element}
 */
function SheetListItem({
  sheet,
  selected,
  onSelect,
  icon: Icon,
}: Readonly<Props>) {
  const handleClick = useCallback(
    () => onSelect(sheet.id),
    [onSelect, sheet.id],
  );

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={handleClick}
      data-testid="sheet-item"
      className={cn(
        "hover:text-primary flex w-full items-center gap-2.5 border-b border-[#eef0ee] p-3 text-left text-[#56635e] hover:bg-[#f1f8f4]",
        selected && "text-primary bg-[#f1f8f4]",
      )}
    >
      <Icon className="text-primary size-5 shrink-0" />
      <span className="grid min-w-0 flex-1 gap-1">
        <strong className="text-[13px]">{sheet.title}</strong>
        <small className="text-[10px] text-[#929d99]">
          {sheet.category || "분류 없음"} · {sheet.questionCount}문항
          {sheet.choiceCount ? ` · ${sheet.choiceCount}지선다` : ""}
        </small>
      </span>
      <SheetStatusBadge status={sheet.status} />
    </button>
  );
}

export default memo(SheetListItem);
