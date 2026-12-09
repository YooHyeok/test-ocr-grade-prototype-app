import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { suggestJudgeRule } from "@shared/answer-judge.ts";
import { findPublishProblem, findSaveProblem } from "@shared/sheet-rules.ts";
import {
  useCopyExamSheet,
  usePublishExamSheet,
  useRemoveExamSheet,
  useSaveExamSheet,
  useVoidExamSheetItem,
} from "@/hooks/mutations/exam-sheets/use-exam-sheet-mutations";
import {
  useExamSheetData,
  useExamSheetsData,
} from "@/hooks/queries/use-exam-sheets-data";
import type {
  ExamSheetInput,
  ExamSheetItem,
  JudgeRule,
  SheetStatus,
  SheetType,
} from "@/lib/backend/types";
import { getErrorMessage } from "@/lib/error";

/** 편집 중인 양식 (id가 null이면 새 양식) */
export type SheetDraft<Q> = {
  id: string | null;
  title: string;
  category: string;
  subject: string;
  choiceCount: number | null;
  /** 주관식 판정 규칙 */
  judgeRule: JudgeRule;
  /** true면 과목을 바꿀 때 판정 규칙도 과목에 맞게 바꾼다. (직접 고르면 false) */
  judgeRuleAuto: boolean;
  questions: Q[];
};

/** 시험지 머리글에 보여줄 정보 (편집 중이면 편집 내용) */
export type SheetHeader = {
  title: string;
  category: string;
  subject: string;
  choiceCount: number | null;
  judgeRule: JudgeRule;
  /** 새 양식이면 null */
  status: SheetStatus | null;
};

/** 머리글에서 고칠 수 있는 칸 */
export type SheetHeaderField = "title" | "category" | "subject";

/** 확인 창을 띄운 일 */
type ConfirmTarget =
  { kind: "publish" } | { kind: "remove" } | { kind: "void"; index: number };

/** 확인 창 문구 */
export type ConfirmView = {
  title: string;
  description: string;
  confirmLabel: string;
  pendingLabel: string;
  destructive: boolean;
};

/** 화면마다 다른 부분 (주관식/객관식). 모듈 상수로 넘겨야 한다. (매번 새로 만들면 다시 계산됨) */
export type WorkspaceConfig<Q> = {
  type: SheetType;
  /** 화면 표시 이름 (주관식/객관식) */
  label: string;
  toQuestions: (items: ExamSheetItem[]) => Q[];
  toItems: (questions: Q[]) => ExamSheetInput["items"];
  blankQuestion: (index: number, choiceCount: number | null) => Q;
  /** 새 양식 보기 수 (객관식 4, 주관식 null) */
  defaultChoiceCount: number | null;
  /** 문항을 지운 뒤 정리 (주관식: OCR 영역 세로 위치 다시 맞춤) */
  afterRemove?: (questions: Q[]) => Q[];
};

const TOAST = { position: "top-center" } as const;
const EDITING_MESSAGE = "편집 중입니다. 저장하거나 취소해주세요.";

/**
 * 오류를 알림으로 보여준다.
 * @param {Error} error - 오류
 * @returns {void}
 */
function showError(error: Error) {
  toast.error(getErrorMessage(error), TOAST);
}

/**
 * 시험지 관리 화면 상태 (주관식·객관식 공통).
 * 목록·선택, 편집(새 양식 포함)·저장, 출제·채점 제외·삭제(확인 창), 복사를 다룬다.
 *   - 작성 중: 편집하기·출제·복사·삭제 / 편집 중: 취소·저장 / 출제: 복사, 문항별 채점 제외
 * @template Q 화면 편집용 문항
 * @param {WorkspaceConfig<Q>} config - 화면마다 다른 부분
 * @returns {object} 상태와 처리 함수
 */
export function useExamSheetWorkspace<Q extends { voided: boolean }>(
  config: WorkspaceConfig<Q>,
) {
  const {
    type,
    label,
    toQuestions,
    toItems,
    blankQuestion,
    defaultChoiceCount,
    afterRemove,
  } = config;
  const { data: sheets = [], isLoading: loadingList } = useExamSheetsData(type);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<SheetDraft<Q> | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [confirm, setConfirm] = useState<ConfirmTarget | null>(null);

  // 고른 양식이 목록에 없으면(처음 들어올 때·삭제 뒤) 첫 양식을 보여준다.
  const selectedId = useMemo(() => {
    if (pickedId && sheets.some((sheet) => sheet.id === pickedId))
      return pickedId;
    return sheets[0]?.id ?? null;
  }, [pickedId, sheets]);
  const { data: detail, isLoading: loadingDetail } =
    useExamSheetData(selectedId);

  const { mutate: save, isPending: saving } = useSaveExamSheet();
  const { mutate: publish, isPending: publishing } = usePublishExamSheet();
  const { mutate: voidItem, isPending: voiding } = useVoidExamSheetItem();
  const { mutate: copy, isPending: copying } = useCopyExamSheet();
  const { mutate: remove, isPending: removing } = useRemoveExamSheet();

  const detailQuestions = useMemo(
    () => (detail ? toQuestions(detail.items) : []),
    [detail, toQuestions],
  );
  const editing = draft !== null;
  const isNew = draft?.id === null;
  const questions = draft ? draft.questions : detailQuestions;

  const header = useMemo<SheetHeader | null>(() => {
    if (draft)
      return {
        title: draft.title,
        category: draft.category,
        subject: draft.subject,
        choiceCount: draft.choiceCount,
        judgeRule: draft.judgeRule,
        status: draft.id ? "draft" : null,
      };
    if (!detail) return null;
    return {
      title: detail.title,
      category: detail.category,
      subject: detail.subject,
      choiceCount: detail.choiceCount,
      judgeRule: detail.judgeRule,
      status: detail.status,
    };
  }, [detail, draft]);

  const selectSheet = useCallback(
    (id: string) => {
      if (draft) {
        toast.error(EDITING_MESSAGE, TOAST);
        return;
      }
      setPickedId(id);
      setSelectedIndex(0);
    },
    [draft],
  );

  const startNew = useCallback(() => {
    if (draft) {
      toast.error(EDITING_MESSAGE, TOAST);
      return;
    }
    setDraft({
      id: null,
      title: "",
      category: "",
      subject: "",
      choiceCount: defaultChoiceCount,
      judgeRule: "general",
      judgeRuleAuto: true,
      questions: [blankQuestion(0, defaultChoiceCount)],
    });
    setSelectedIndex(0);
  }, [blankQuestion, defaultChoiceCount, draft]);

  const startEdit = useCallback(() => {
    if (!detail || detail.status === "published") return;
    setDraft({
      id: detail.id,
      title: detail.title,
      category: detail.category,
      subject: detail.subject,
      choiceCount: detail.choiceCount,
      judgeRule: detail.judgeRule,
      judgeRuleAuto: false,
      questions: structuredClone(detailQuestions),
    });
  }, [detail, detailQuestions]);

  const cancelEdit = useCallback(() => {
    setDraft(null);
    setSelectedIndex(0);
  }, []);

  // 과목을 바꾸면 판정 규칙을 과목에 맞게 고른다. (판정 규칙을 직접 고른 뒤에는 그대로 둔다)
  const updateHeader = useCallback(
    (field: SheetHeaderField, value: string) =>
      setDraft((prev) => {
        if (!prev) return prev;
        const next = { ...prev, [field]: value };
        if (field === "subject" && prev.judgeRuleAuto)
          next.judgeRule = suggestJudgeRule(value);
        return next;
      }),
    [],
  );

  const setJudgeRule = useCallback(
    (judgeRule: JudgeRule) =>
      setDraft((prev) => prev && { ...prev, judgeRule, judgeRuleAuto: false }),
    [],
  );

  /** 편집 중 문항 전체를 바꾼다. (보기 수 변경 등) */
  const setDraftQuestions = useCallback(
    (update: (questions: Q[]) => Q[], choiceCount?: number) =>
      setDraft(
        (prev) =>
          prev && {
            ...prev,
            choiceCount: choiceCount ?? prev.choiceCount,
            questions: update(prev.questions),
          },
      ),
    [],
  );

  const updateQuestion = useCallback(
    (index: number, patch: Partial<Q>) =>
      setDraftQuestions((list) =>
        list.map((item, i) => (i === index ? { ...item, ...patch } : item)),
      ),
    [setDraftQuestions],
  );

  const addQuestion = useCallback(() => {
    if (!draft) return;
    const index = draft.questions.length;
    setDraftQuestions((list) => [
      ...list,
      blankQuestion(list.length, draft.choiceCount),
    ]);
    setSelectedIndex(index);
  }, [blankQuestion, draft, setDraftQuestions]);

  const removeQuestion = useCallback(
    (index: number) => {
      if (!draft) return;
      if (draft.questions.length === 1) {
        toast.error("문항이 하나 이상 있어야 합니다.", TOAST);
        return;
      }
      setDraftQuestions((list) => {
        const next = list.filter((_, i) => i !== index);
        return afterRemove ? afterRemove(next) : next;
      });
      setSelectedIndex((current) =>
        Math.min(
          current > index ? current - 1 : current,
          draft.questions.length - 2,
        ),
      );
    },
    [afterRemove, draft, setDraftQuestions],
  );

  const saveDraft = useCallback(() => {
    if (!draft) return;
    const items = toItems(draft.questions);
    const problem = findSaveProblem({
      type,
      title: draft.title,
      choiceCount: draft.choiceCount,
      items,
    });
    if (problem) {
      toast.error(problem.message, TOAST);
      if (problem.index !== null) setSelectedIndex(problem.index);
      return;
    }
    save(
      {
        id: draft.id,
        type,
        title: draft.title,
        category: draft.category,
        subject: draft.subject,
        choiceCount: draft.choiceCount,
        judgeRule: draft.judgeRule,
        items,
      },
      {
        onSuccess: (id) => {
          setPickedId(id);
          setDraft(null);
          toast.success(
            draft.id
              ? "저장했습니다."
              : `새 ${label} 양식을 저장했습니다. 다 만들면 출제해주세요.`,
            TOAST,
          );
        },
        onError: showError,
      },
    );
  }, [draft, label, save, toItems, type]);

  const requestPublish = useCallback(() => {
    if (draft) {
      toast.error("편집 중입니다. 먼저 저장해주세요.", TOAST);
      return;
    }
    if (!detail) return;
    const problem = findPublishProblem(type, detail.items);
    if (problem) {
      toast.error(problem.message, TOAST);
      if (problem.index !== null) setSelectedIndex(problem.index);
      return;
    }
    setConfirm({ kind: "publish" });
  }, [detail, draft, type]);

  const requestVoid = useCallback(
    (index: number) => setConfirm({ kind: "void", index }),
    [],
  );
  const requestRemove = useCallback(() => setConfirm({ kind: "remove" }), []);

  const copySheet = useCallback(() => {
    if (!detail) return;
    copy(detail.id, {
      onSuccess: (id) => {
        setPickedId(id);
        setSelectedIndex(0);
        toast.success(
          "복사본을 만들었습니다. 작성 중 상태라 고칠 수 있습니다.",
          TOAST,
        );
      },
      onError: showError,
    });
  }, [copy, detail]);

  const confirmPending = publishing || voiding || removing;

  const runConfirm = useCallback(() => {
    if (!confirm || !detail) return;
    const fail = (error: Error) => {
      setConfirm(null);
      showError(error);
    };
    if (confirm.kind === "publish") {
      publish(detail.id, {
        onSuccess: () => {
          setConfirm(null);
          toast.success(
            "출제했습니다. 이제 학생에게 보이고, 더 이상 고칠 수 없습니다.",
            TOAST,
          );
        },
        onError: fail,
      });
    } else if (confirm.kind === "void") {
      const no = confirm.index + 1;
      voidItem(
        { id: detail.id, questionNo: no },
        {
          onSuccess: () => {
            setConfirm(null);
            toast.success(
              `${no}번 문항을 채점 제외했습니다. 모두 정답으로 처리합니다.`,
              TOAST,
            );
          },
          onError: fail,
        },
      );
    } else {
      remove(detail.id, {
        onSuccess: () => {
          setConfirm(null);
          setPickedId(null);
          setSelectedIndex(0);
          toast.success("시험지를 삭제했습니다.", TOAST);
        },
        onError: fail,
      });
    }
  }, [confirm, detail, publish, remove, voidItem]);

  const closeConfirm = useCallback(
    (open: boolean) => {
      if (!open && !confirmPending) setConfirm(null);
    },
    [confirmPending],
  );

  const confirmView = useMemo<ConfirmView | null>(() => {
    if (!confirm || !detail) return null;
    if (confirm.kind === "publish")
      return {
        title: "출제할까요?",
        description: `"${detail.title}"을(를) 출제하면 학생에게 보이고 업로드할 수 있습니다.\n출제한 뒤에는 문항·정답·영역을 고칠 수 없고, 작성 중으로 되돌릴 수 없습니다.`,
        confirmLabel: "출제",
        pendingLabel: "출제 중...",
        destructive: false,
      };
    if (confirm.kind === "void")
      return {
        title: `${confirm.index + 1}번 문항을 채점 제외할까요?`,
        description:
          "모든 학생이 이 문항을 맞은 것으로 처리하고, 이미 채점한 시험지 점수도 다시 계산합니다.\n채점 제외는 되돌릴 수 없습니다.",
        confirmLabel: "채점 제외",
        pendingLabel: "처리 중...",
        destructive: true,
      };
    return {
      title: "시험지를 삭제할까요?",
      description: `"${detail.title}" 양식과 문항을 모두 지웁니다. 되돌릴 수 없습니다.`,
      confirmLabel: "삭제",
      pendingLabel: "삭제 중...",
      destructive: true,
    };
  }, [confirm, detail]);

  return {
    sheets,
    loadingList,
    selectedId,
    selectSheet,
    detail,
    loadingDetail,
    header,
    questions,
    selectedIndex,
    selectQuestion: setSelectedIndex,
    editing,
    isNew,
    draft,
    startNew,
    startEdit,
    cancelEdit,
    updateHeader,
    setJudgeRule,
    updateQuestion,
    setDraftQuestions,
    addQuestion,
    removeQuestion,
    saveDraft,
    saving,
    requestPublish,
    requestVoid,
    requestRemove,
    copySheet,
    copying,
    confirmView,
    confirmPending,
    runConfirm,
    closeConfirm,
  };
}
