import { useCallback, useMemo } from "react";
import { ListChecks, Plus } from "lucide-react";
import { toast } from "sonner";
import ConfirmActionDialog from "@/components/confirm-action-dialog";
import { Button } from "@/components/ui/button";
import SheetWorkspace from "@/components/exam-sheet/sheet-workspace";
import SheetList from "@/components/exam-sheet/sheet-list";
import SheetActions from "@/components/exam-sheet/sheet-actions";
import SheetPrintArea from "@/components/exam-sheet/sheet-print-area";
import { usePrintSheet } from "@/hooks/use-print-sheet";
import { sheetPreviewText } from "@/components/exam-sheet/sheet-preview-text";
import PreviewCard from "@/components/exam-sheet/preview-card";
import ChoiceSummary from "@/components/exam-sheet/objective/choice-summary";
import ObjectivePaper from "@/components/exam-sheet/objective/objective-paper";
import {
  useExamSheetWorkspace,
  type WorkspaceConfig,
} from "@/hooks/use-exam-sheet-workspace";
import {
  blankObjectiveQuestion,
  CHOICE_MARKS,
  objectiveToItems,
  resizeChoices,
  toObjectiveQuestions,
} from "@/lib/exam-sheet";
import type { ObjectiveQuestion } from "@/type";

/** 새 객관식 양식 보기 수 */
const DEFAULT_CHOICE_COUNT = 4;

/** 객관식 화면 설정 (모듈 상수: 매 렌더마다 새로 만들지 않는다) */
const OBJECTIVE_CONFIG: WorkspaceConfig<ObjectiveQuestion> = {
  type: "objective",
  label: "객관식",
  toQuestions: toObjectiveQuestions,
  toItems: objectiveToItems,
  blankQuestion: (_index, choiceCount) =>
    blankObjectiveQuestion(choiceCount ?? DEFAULT_CHOICE_COUNT),
  defaultChoiceCount: DEFAULT_CHOICE_COUNT,
};

const EDIT_HINT =
  "문항 질문과 보기를 바로 고치고, 보기 번호를 눌러 정답을 지정하세요. (여러 개 가능)";

/**
 * 시험지 관리 · 객관식 페이지. 양식마다 보기 수(4지·5지)를 고정하고, 정답은 여러 개 지정할 수 있다.
 * 작성 중에 고치고 출제하며, 출제 후에는 잘못 낸 문항만 채점 제외한다.
 * @returns {JSX.Element}
 */
export default function ExamSheetObjectivePage() {
  const workspace = useExamSheetWorkspace(OBJECTIVE_CONFIG);
  const {
    header,
    questions,
    selectedIndex,
    editing,
    isNew,
    draft,
    setDraftQuestions,
    updateQuestion,
  } = workspace;
  const status = header?.status ?? null;
  const printSheet = usePrintSheet();
  const preview = useMemo(
    () =>
      sheetPreviewText({
        label: "객관식",
        editing,
        isNew,
        status,
        editHint: EDIT_HINT,
      }),
    [editing, isNew, status],
  );
  const newDraft = useMemo(
    () =>
      isNew && draft
        ? { title: draft.title, questionCount: draft.questions.length }
        : null,
    [draft, isNew],
  );

  const handleQuestion = useCallback(
    (index: number, value: string) =>
      updateQuestion(index, { question: value }),
    [updateQuestion],
  );
  const handleChoice = useCallback(
    (questionIndex: number, index: number, value: string) =>
      setDraftQuestions((list) =>
        list.map((item, i) =>
          i === questionIndex
            ? {
                ...item,
                choices: item.choices.map((choice, ci) =>
                  ci === index ? value : choice,
                ),
              }
            : item,
        ),
      ),
    [setDraftQuestions],
  );
  const handleToggleAnswer = useCallback(
    (questionIndex: number, index: number) =>
      setDraftQuestions((list) =>
        list.map((item, i) => {
          if (i !== questionIndex) return item;
          const answers = item.answers.includes(index)
            ? item.answers.filter((answer) => answer !== index)
            : [...item.answers, index].sort((a, b) => a - b);
          return { ...item, answers };
        }),
      ),
    [setDraftQuestions],
  );
  // 보기 수를 줄이면 뒤 보기와 그 정답을 지운다. (취소하면 되돌아감)
  const handleChoiceCount = useCallback(
    (count: number) => {
      if (!draft || draft.choiceCount === count) return;
      const { questions: next, removed } = resizeChoices(
        draft.questions,
        count,
      );
      setDraftQuestions(() => next, count);
      if (removed)
        toast(
          `${removed}개 문항의 ${CHOICE_MARKS[count]} 보기를 지웠습니다. 취소하면 되돌아갑니다.`,
          { position: "top-center" },
        );
    },
    [draft, setDraftQuestions],
  );

  return (
    <>
      {/* 새 양식 버튼은 헤더가 아니라 화면 위 도구 줄 오른쪽 */}
      <div className="flex justify-end max-sm:hidden">
        <Button onClick={workspace.startNew}>
          <Plus />새 객관식 양식
        </Button>
      </div>
      <SheetWorkspace
        side={
          <>
            <SheetList
              title="등록된 객관식 시험지"
              sheets={workspace.sheets}
              selectedId={workspace.selectedId}
              onSelect={workspace.selectSheet}
              icon={ListChecks}
              loading={workspace.loadingList}
              newDraft={newDraft}
              newLabel="새 객관식 양식"
            />
            {header && (
              <ChoiceSummary
                index={selectedIndex}
                question={questions[selectedIndex]}
                editing={editing}
                published={status === "published"}
                choiceCount={header.choiceCount}
                onChoiceCount={handleChoiceCount}
                onVoid={workspace.requestVoid}
              />
            )}
          </>
        }
      >
        <PreviewCard
          title={preview.title}
          description={preview.description}
          actions={
            <SheetActions
              editing={editing}
              status={status}
              saving={workspace.saving}
              copying={workspace.copying}
              onEdit={workspace.startEdit}
              onCancel={workspace.cancelEdit}
              onSave={workspace.saveDraft}
              onPublish={workspace.requestPublish}
              onCopy={workspace.copySheet}
              onRemove={workspace.requestRemove}
              onPrint={printSheet}
            />
          }
        >
          {header ? (
            <ObjectivePaper
              header={header}
              questions={questions}
              selectedIndex={selectedIndex}
              editing={editing}
              onSelect={workspace.selectQuestion}
              onChangeHeader={workspace.updateHeader}
              onChangeQuestion={handleQuestion}
              onChangeChoice={handleChoice}
              onToggleAnswer={handleToggleAnswer}
              onRemoveQuestion={workspace.removeQuestion}
              onAddQuestion={workspace.addQuestion}
            />
          ) : (
            <p className="text-muted-foreground mt-10 text-center text-sm">
              {workspace.loadingList || workspace.loadingDetail
                ? "시험지를 불러오는 중..."
                : "등록된 객관식 시험지가 없습니다. 새 객관식 양식을 만들어주세요."}
            </p>
          )}
        </PreviewCard>
      </SheetWorkspace>
      {/* 인쇄용 시험지 (화면에는 안 보임, 편집 중에는 저장한 내용만 인쇄하므로 두지 않음) */}
      {header && !editing && (
        <SheetPrintArea
          kind="objective"
          header={header}
          questions={questions}
        />
      )}
      {workspace.confirmView && (
        <ConfirmActionDialog
          {...workspace.confirmView}
          isPending={workspace.confirmPending}
          onConfirm={workspace.runConfirm}
          onOpenChange={workspace.closeConfirm}
        />
      )}
    </>
  );
}
