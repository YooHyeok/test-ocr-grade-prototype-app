import { create } from "zustand";
import { combine, devtools } from "zustand/middleware";
import {
  buildGradingItems,
  currentMarks,
  recordKey,
  scoreOf,
  toggleMark,
  type GradingItem,
} from "@/lib/graded-sheet";
import { GRADING_RECORDS } from "@/lib/mock-data";
import type { GradingRecord } from "@/type";

/**
 * 채점 관리 기록과 문항별 채점 상태 (채점 관리·학생 관리 화면이 함께 쓴다).
 * TODO: 채점 결과 API 연동 시 서버 상태(TanStack Query)로 교체
 */
type State = {
  /** 채점 관리 목록 */
  records: GradingRecord[];
  /** 목록에 없는 기록 (채점 기록이 없는 학생의 상세 보기) */
  extras: Record<string, GradingRecord>;
  /** 기록별 문항 채점 상태 */
  items: Record<string, GradingItem[]>;
};

const initialState: State = {
  records: GRADING_RECORDS,
  extras: {},
  items: Object.fromEntries(
    GRADING_RECORDS.map((record) => [
      recordKey(record),
      buildGradingItems(record),
    ]),
  ),
};

/**
 * 키에 맞는 기록의 필드를 바꾼다. (목록에 있으면 목록, 없으면 extras)
 * @param {State} state - 지금 상태
 * @param {string} key - 기록 키
 * @param {Partial<GradingRecord>} patch - 바꿀 필드
 * @returns {Pick<State, "records" | "extras">}
 */
function patchRecord(
  state: State,
  key: string,
  patch: Partial<GradingRecord>,
): Pick<State, "records" | "extras"> {
  if (state.extras[key])
    return {
      records: state.records,
      extras: { ...state.extras, [key]: { ...state.extras[key], ...patch } },
    };
  return {
    records: state.records.map((record) =>
      recordKey(record) === key ? { ...record, ...patch } : record,
    ),
    extras: state.extras,
  };
}

/**
 * 키에 맞는 기록 (목록 → extras 순)
 * @param {State} state - 지금 상태
 * @param {string} key - 기록 키
 * @returns {GradingRecord | undefined}
 */
function findRecord(state: State, key: string) {
  return (
    state.records.find((record) => recordKey(record) === key) ??
    state.extras[key]
  );
}

const useGradingStore = create(
  devtools(
    combine(initialState, (set) => ({
      actions: {
        /**
         * 채점 모달을 열 기록을 준비한다. 목록에 없는 기록은 extras에 넣는다.
         * @param {GradingRecord} record - 열 기록
         * @returns {string} 기록 키
         */
        open: (record: GradingRecord) => {
          const key = recordKey(record);
          set((state) => {
            if (state.items[key]) return state;
            const known = findRecord(state, key);
            return {
              extras: known ? state.extras : { ...state.extras, [key]: record },
              items: { ...state.items, [key]: buildGradingItems(record) },
            };
          });
          return key;
        },
        /**
         * 문항에 ○/×를 표시한다. 채점 완료된 기록은 점수도 바로 바꾼다.
         * @param {string} key - 기록 키
         * @param {number} index - 문항 위치
         * @param {"o" | "x"} mark - 표시
         * @returns {void}
         */
        mark: (key: string, index: number, mark: "o" | "x") =>
          set((state) => {
            const items = toggleMark(state.items[key] ?? [], index, mark);
            const next = { items: { ...state.items, [key]: items } };
            if (findRecord(state, key)?.status !== "채점 완료") return next;
            return {
              ...next,
              ...patchRecord(state, key, {
                score: scoreOf(currentMarks(items)),
              }),
            };
          }),
        /**
         * 채점 완료로 바꾸고 지금 표시로 점수를 매긴다.
         * @param {string} key - 기록 키
         * @returns {void}
         */
        complete: (key: string) =>
          set((state) =>
            patchRecord(state, key, {
              status: "채점 완료",
              score: scoreOf(currentMarks(state.items[key] ?? [])),
            }),
          ),
      },
    })),
    { name: "GradingStore" },
  ),
);

/**
 * 채점 관리 목록
 * @returns {GradingRecord[]}
 */
export const useGradingRecords = () => {
  return useGradingStore((store) => store.records);
};

/**
 * 키에 맞는 채점 기록 (없으면 undefined)
 * @param {string | null} key - 기록 키
 * @returns {GradingRecord | undefined}
 */
export const useGradingRecord = (key: string | null) => {
  return useGradingStore((store) =>
    key === null ? undefined : findRecord(store, key),
  );
};

/**
 * 키에 맞는 문항별 채점 상태 (없으면 undefined)
 * @param {string | null} key - 기록 키
 * @returns {GradingItem[] | undefined}
 */
export const useGradingItems = (key: string | null) => {
  return useGradingStore((store) =>
    key === null ? undefined : store.items[key],
  );
};

/**
 * 채점 상태 변경 함수 (open / mark / complete)
 * @returns {{ open: (record: GradingRecord) => string, mark: (key: string, index: number, mark: "o" | "x") => void, complete: (key: string) => void }}
 */
export const useGradingActions = () => {
  return useGradingStore((store) => store.actions);
};
