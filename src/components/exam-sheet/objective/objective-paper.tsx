import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type {
  SheetHeader,
  SheetHeaderField,
} from "@/hooks/use-exam-sheet-workspace";
import type { ObjectiveQuestion as Question } from "@/type";
import ObjectiveHeading from "./objective-heading";
import ObjectiveQuestion from "./objective-question";

type Props = {
  header: SheetHeader;
  questions: Question[];
  selectedIndex: number;
  editing: boolean;
  onSelect: (index: number) => void;
  onChangeHeader: (field: SheetHeaderField, value: string) => void;
  onChangeQuestion: (index: number, value: string) => void;
  onChangeChoice: (questionIndex: number, index: number, value: string) => void;
  onToggleAnswer: (questionIndex: number, index: number) => void;
  onRemoveQuestion: (index: number) => void;
  onAddQuestion: () => void;
};

/**
 * 객관식 시험지 종이 (머리글 + 안내 문구 + 문항 목록). 편집 모드에서는 맨 아래에 문항 추가.
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function ObjectivePaper({
  header,
  questions,
  selectedIndex,
  editing,
  onSelect,
  onChangeHeader,
  onChangeQuestion,
  onChangeChoice,
  onToggleAnswer,
  onRemoveQuestion,
  onAddQuestion,
}: Readonly<Props>) {
  return (
    <>
      <ObjectiveHeading
        header={header}
        editing={editing}
        onChange={onChangeHeader}
      />
      <p className="mb-4.5 text-[13px] text-[#6a655c]">
        다음 문항에서 알맞은 답을 고르세요.
      </p>
      {questions.map((question, index) => (
        <ObjectiveQuestion
          key={question.id}
          index={index}
          question={question}
          selected={index === selectedIndex}
          editing={editing}
          onSelect={onSelect}
          onChangeQuestion={onChangeQuestion}
          onChangeChoice={onChangeChoice}
          onToggleAnswer={onToggleAnswer}
          onRemove={onRemoveQuestion}
        />
      ))}
      {editing && (
        <Button
          variant="outline"
          className="mt-2 w-full border-dashed"
          onClick={onAddQuestion}
        >
          <Plus />
          문항 추가
        </Button>
      )}
    </>
  );
}
