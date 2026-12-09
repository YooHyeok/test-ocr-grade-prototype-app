import SheetHeadingFields from "@/components/exam-sheet/sheet-heading-fields";
import type {
  SheetHeader,
  SheetHeaderField,
} from "@/hooks/use-exam-sheet-workspace";
import type { JudgeRule } from "@/lib/backend/types";

type Props = {
  header: SheetHeader;
  editing: boolean;
  onChange: (field: SheetHeaderField, value: string) => void;
  onJudgeRule: (rule: JudgeRule) => void;
};

/**
 * 주관식 시험지 머리글. 이름·카테고리·과목·판정 규칙과 학생 이름 OCR 영역을 표시한다.
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function SubjectiveHeading({
  header,
  editing,
  onChange,
  onJudgeRule,
}: Readonly<Props>) {
  return (
    <div className="mb-6 flex items-end justify-between gap-3.5 border-b-2 border-[#625d54] pb-4 max-sm:flex-col max-sm:items-start">
      <SheetHeadingFields
        header={header}
        editing={editing}
        onChange={onChange}
        onJudgeRule={onJudgeRule}
      />
      {/* 학생 이름 OCR 영역 */}
      <div className="grid min-h-11 w-[170px] shrink-0 content-center gap-0.5 rounded border-2 border-dashed border-[#85b9a5] bg-[#d8efe4]/35 px-2 py-1 text-[11px] font-bold text-[#47836d]">
        이름
        <span className="h-[22px] border border-[#b9cfc7] bg-white" />
      </div>
    </div>
  );
}
