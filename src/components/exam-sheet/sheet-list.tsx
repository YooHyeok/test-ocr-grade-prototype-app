import { Plus, type LucideIcon } from "lucide-react";
import type { ExamSheet } from "@/type";
import SheetListItem from "./sheet-list-item";

type Props = {
  title: string;
  sheets: ExamSheet[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  icon: LucideIcon;
  loading: boolean;
  /** 새 양식을 만드는 중이면 목록 맨 위에 보여줄 항목 (이름·문항 수) */
  newDraft?: { title: string; questionCount: number } | null;
  /** 새 양식 기본 이름 (예: 새 주관식 양식) */
  newLabel: string;
};

/**
 * 등록된 시험지 양식 목록. (주관식/객관식 공통) 새 양식을 만드는 중이면 맨 위에 작성 중 항목을 둔다.
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function SheetList({
  title,
  sheets,
  selectedId,
  onSelect,
  icon,
  loading,
  newDraft,
  newLabel,
}: Readonly<Props>) {
  return (
    // 문항 요약이 길어도 목록이 찌그러지지 않게 최소 높이(머리글 + 항목 2개)를 둔다.
    <aside
      data-testid="sheet-list"
      className="bg-card min-h-44 overflow-y-auto rounded-xl border"
    >
      <div className="flex items-baseline justify-between gap-2 border-b p-3.5">
        <strong className="text-sm">{title}</strong>
        <small className="text-muted-foreground shrink-0 text-[11px]">
          총 {sheets.length}개
        </small>
      </div>
      {newDraft && (
        <div
          aria-current="true"
          data-testid="sheet-new-draft"
          className="text-primary flex items-center gap-2.5 border-b border-[#eef0ee] bg-[#f1f8f4] p-3"
        >
          <Plus className="size-5 shrink-0" />
          <span className="grid gap-1">
            <strong className="text-[13px]">
              {newDraft.title.trim() || newLabel}
            </strong>
            <small className="text-[10px] text-[#929d99]">
              작성 중 · {newDraft.questionCount}문항
            </small>
          </span>
        </div>
      )}
      {loading && (
        <p className="text-muted-foreground p-3.5 text-xs">
          시험지 목록을 불러오는 중...
        </p>
      )}
      {!loading && sheets.length === 0 && !newDraft && (
        <p className="text-muted-foreground p-3.5 text-xs">
          등록된 시험지가 없습니다. 새 양식을 만들어주세요.
        </p>
      )}
      {sheets.map((sheet) => (
        <SheetListItem
          key={sheet.id}
          sheet={sheet}
          selected={!newDraft && sheet.id === selectedId}
          onSelect={onSelect}
          icon={icon}
        />
      ))}
    </aside>
  );
}
