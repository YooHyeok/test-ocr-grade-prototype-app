import SheetHeadingFields from "@/components/exam-sheet/sheet-heading-fields";
import type {
  SheetHeader,
  SheetHeaderField,
} from "@/hooks/use-exam-sheet-workspace";

type Props = {
  header: SheetHeader;
  editing: boolean;
  onChange: (field: SheetHeaderField, value: string) => void;
};

/**
 * 객관식 시험지 머리글 (시험지명, 카테고리·과목, 보기 수, 이름 칸).
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function ObjectiveHeading({
  header,
  editing,
  onChange,
}: Readonly<Props>) {
  return (
    <div className="mb-4.5 flex items-end justify-between gap-3.5 border-b-2 border-[#625d54] pb-3.5 max-sm:flex-col max-sm:items-start">
      <SheetHeadingFields
        header={header}
        editing={editing}
        onChange={onChange}
      />
      <span className="shrink-0 text-xs text-[#8a857c]">
        {header.choiceCount ? `${header.choiceCount}지선다 · ` : ""}이름
        ____________
      </span>
    </div>
  );
}
