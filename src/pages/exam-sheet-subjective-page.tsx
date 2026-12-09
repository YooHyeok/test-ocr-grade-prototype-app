import { useCallback, useMemo, useState } from "react";
import { FileText, Plus } from "lucide-react";
import ConfirmActionDialog from "@/components/confirm-action-dialog";
import { Button } from "@/components/ui/button";
import SegmentedTabs, { type TabOption } from "@/components/segmented-tabs";
import SheetWorkspace from "@/components/exam-sheet/sheet-workspace";
import SheetList from "@/components/exam-sheet/sheet-list";
import SheetActions from "@/components/exam-sheet/sheet-actions";
import SheetPrintArea from "@/components/exam-sheet/sheet-print-area";
import { usePrintSheet } from "@/hooks/use-print-sheet";
import { sheetPreviewText } from "@/components/exam-sheet/sheet-preview-text";
import PreviewCard from "@/components/exam-sheet/preview-card";
import QuestionSummary from "@/components/exam-sheet/subjective/question-summary";
import SubjectivePaper from "@/components/exam-sheet/subjective/subjective-paper";
import AnswerOverview from "@/components/exam-sheet/subjective/answer-overview";
import {
  useExamSheetWorkspace,
  type WorkspaceConfig,
} from "@/hooks/use-exam-sheet-workspace";
import {
  blankSubjectiveQuestion,
  relayoutRegions,
  subjectiveToItems,
  toSubjectiveQuestions,
} from "@/lib/exam-sheet";
import type { SubjectiveQuestion } from "@/type";

type SheetView = "editor" | "answers";

const VIEW_TABS: TabOption<SheetView>[] = [
  { value: "editor", label: "양식 편집" },
  { value: "answers", label: "답안만 보기" },
];

/** 주관식 화면 설정 (모듈 상수: 매 렌더마다 새로 만들지 않는다) */
const SUBJECTIVE_CONFIG: WorkspaceConfig<SubjectiveQuestion> = {
  type: "subjective",
  label: "주관식",
  toQuestions: toSubjectiveQuestions,
  toItems: subjectiveToItems,
  blankQuestion: blankSubjectiveQuestion,
  defaultChoiceCount: null,
  afterRemove: relayoutRegions,
};

const EDIT_HINT =
  "문항 질문과 기준 답안을 바로 고치고, 답 영역 오른쪽 아래 모서리를 끌어 OCR 영역 크기를 조절하세요.";

/**
 * 시험지 관리 · 주관식 페이지. 양식을 만들고(작성 중) 출제하며, 출제 후에는 잘못 낸 문항만 채점 제외한다.
 * @returns {JSX.Element}
 */
export default function ExamSheetSubjectivePage() {
  const [view, setView] = useState<SheetView>("editor");
  const workspace = useExamSheetWorkspace(SUBJECTIVE_CONFIG);
  const {
    header,
    questions,
    selectedIndex,
    editing,
    isNew,
    draft,
    startNew,
    setDraftQuestions,
  } = workspace;
  const status = header?.status ?? null;
  const printSheet = usePrintSheet();
  const preview = useMemo(
    () =>
      sheetPreviewText({
        label: "주관식",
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

  const handleNew = useCallback(() => {
    setView("editor");
    startNew();
  }, [startNew]);
  // 모서리를 끄는 동안 계속 호출된다. (요약 패널 W·H도 함께 바뀜)
  const handleResize = useCallback(
    (index: number, width: number, height: number) =>
      setDraftQuestions((list) =>
        list.map((item, i) =>
          i === index
            ? { ...item, region: { ...item.region, w: width, h: height } }
            : item,
        ),
      ),
    [setDraftQuestions],
  );

  const showEditor = view === "editor" || editing;

  return (
    <>
      {/* 새 양식 버튼은 헤더가 아니라 보기 탭 줄 오른쪽 (눈에 잘 띄도록) */}
      <div className="flex items-center justify-between gap-4 max-sm:flex-col max-sm:items-start">
        <SegmentedTabs
          options={VIEW_TABS}
          value={showEditor ? "editor" : "answers"}
          onChange={setView}
          ariaLabel="시험지 관리 보기"
        />
        <Button className="max-sm:hidden" onClick={handleNew}>
          <Plus />새 주관식 양식
        </Button>
      </div>
      <SheetWorkspace
        side={
          <>
            <SheetList
              title="등록된 주관식 시험지"
              sheets={workspace.sheets}
              selectedId={workspace.selectedId}
              onSelect={workspace.selectSheet}
              icon={FileText}
              loading={workspace.loadingList}
              newDraft={newDraft}
              newLabel="새 주관식 양식"
            />
            {showEditor && header && (
              <QuestionSummary
                index={selectedIndex}
                question={questions[selectedIndex]}
                editing={editing}
                published={status === "published"}
                judgeRule={header.judgeRule}
                onChange={workspace.updateQuestion}
                onVoid={workspace.requestVoid}
              />
            )}
          </>
        }
      >
        {showEditor ? (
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
              <SubjectivePaper
                header={header}
                questions={questions}
                selectedIndex={selectedIndex}
                editing={editing}
                onSelect={workspace.selectQuestion}
                onChangeHeader={workspace.updateHeader}
                onJudgeRule={workspace.setJudgeRule}
                onChangeQuestion={workspace.updateQuestion}
                onRemoveQuestion={workspace.removeQuestion}
                onResizeRegion={handleResize}
                onAddQuestion={workspace.addQuestion}
              />
            ) : (
              <p className="text-muted-foreground mt-10 text-center text-sm">
                {workspace.loadingList || workspace.loadingDetail
                  ? "시험지를 불러오는 중..."
                  : "등록된 주관식 시험지가 없습니다. 새 주관식 양식을 만들어주세요."}
              </p>
            )}
          </PreviewCard>
        ) : (
          <AnswerOverview questions={questions} />
        )}
      </SheetWorkspace>
      {/* 인쇄용 시험지 (화면에는 안 보임, 편집 중에는 저장한 내용만 인쇄하므로 두지 않음) */}
      {header && !editing && (
        <SheetPrintArea
          kind="subjective"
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
