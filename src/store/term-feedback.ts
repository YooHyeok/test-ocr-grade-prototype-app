import { create } from "zustand";
import { combine, devtools } from "zustand/middleware";
import { DEMO_STUDENT } from "@/lib/mock-data";

/**
 * 학기별 선생님 피드백 (학생 상세 › 학기별 피드백). 학생 본인과 선생님만 보고, 수정은 선생님만.
 * TODO: 피드백 API 연동 시 서버 상태(TanStack Query)로 교체
 */
type State = {
  /** 학생 이름 → 학기 키 → 피드백 글 */
  notes: Record<string, Record<string, string>>;
};

const initialState: State = {
  notes: {
    유재혁: {
      "2026-1":
        "개념 이해가 빠르고 질문을 잘 해요. 시험 막바지에 시간이 부족해 마지막 문항을 비우는 경우가 있으니, 어려운 문항은 표시해 두고 넘어가는 연습을 해 보세요.",
    },
    [DEMO_STUDENT]: {
      "2026-1":
        "단어 시험은 꾸준히 좋아지고 있어요. 서술형에서 맞춤법 실수로 점수를 잃는 일이 있으니, 답을 쓴 뒤 한 번 소리 내어 읽어 보는 습관을 들여 보세요.",
    },
  },
};

const useTermFeedbackStore = create(
  devtools(
    combine(initialState, (set) => ({
      actions: {
        /**
         * 학기 피드백을 저장한다. 빈 글이면 지운다.
         * @param {string} student - 학생 이름
         * @param {string} term - 학기 키
         * @param {string} text - 피드백 글
         * @returns {void}
         */
        save: (student: string, term: string, text: string) =>
          set((state) => {
            const mine = { ...(state.notes[student] ?? {}) };
            const trimmed = text.trim();
            if (trimmed) mine[term] = trimmed;
            else delete mine[term];
            return { notes: { ...state.notes, [student]: mine } };
          }),
      },
    })),
    { name: "TermFeedbackStore" },
  ),
);

/**
 * 학생의 학기별 피드백 (없으면 빈 객체)
 * @param {string} student - 학생 이름
 * @returns {Record<string, string>}
 */
export const useTermFeedback = (student: string) => {
  return useTermFeedbackStore((store) => store.notes[student] ?? EMPTY);
};
const EMPTY: Record<string, string> = {};

/**
 * 학기 피드백 저장 함수
 * @returns {{ save: (student: string, term: string, text: string) => void }}
 */
export const useTermFeedbackActions = () => {
  return useTermFeedbackStore((store) => store.actions);
};
