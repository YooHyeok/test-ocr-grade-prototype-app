import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type {
  SheetHeader,
  SheetHeaderField,
} from "@/hooks/use-exam-sheet-workspace";
import type { JudgeRule } from "@/lib/backend/types";
import type { SubjectiveQuestion as Question } from "@/type";
import SubjectiveHeading from "./subjective-heading";
import SubjectiveQuestion from "./subjective-question";

type Props = {
  header: SheetHeader;
  questions: Question[];
  selectedIndex: number;
  editing: boolean;
  onSelect: (index: number) => void;
  onChangeHeader: (field: SheetHeaderField, value: string) => void;
  onJudgeRule: (rule: JudgeRule) => void;
  onChangeQuestion: (index: number, patch: Partial<Question>) => void;
  onRemoveQuestion: (index: number) => void;
  onResizeRegion: (index: number, width: number, height: number) => void;
  onAddQuestion: () => void;
};

/**
 * 주관식 시험지 종이 (머리글 + 안내 문구 + 문항 목록). 편집 모드에서는 맨 아래에 문항 추가.
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function SubjectivePaper({
  header,
  questions,
  selectedIndex,
  editing,
  onSelect,
  onChangeHeader,
  onJudgeRule,
  onChangeQuestion,
  onRemoveQuestion,
  onResizeRegion,
  onAddQuestion,
}: Readonly<Props>) {
  return (
    <>
      <SubjectiveHeading
        header={header}
        editing={editing}
        onChange={onChangeHeader}
        onJudgeRule={onJudgeRule}
      />
      <p>다음 문항의 답을 빈칸에 작성하세요.</p>
      {questions.map((question, index) => (
        <SubjectiveQuestion
          key={question.id}
          index={index}
          question={question}
          selected={index === selectedIndex}
          editing={editing}
          onSelect={onSelect}
          onChange={onChangeQuestion}
          onRemove={onRemoveQuestion}
          onResize={onResizeRegion}
        />
      ))}
      {editing && (
        <Button
          variant="outline"
          className="mt-6 w-full border-dashed"
          onClick={onAddQuestion}
        >
          <Plus />
          문항 추가
        </Button>
      )}
    </>
  );
}
