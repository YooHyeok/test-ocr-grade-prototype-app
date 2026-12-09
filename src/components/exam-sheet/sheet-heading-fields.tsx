import { memo, useCallback, type ChangeEvent } from "react";
import {
  JUDGE_RULE_HINT,
  JUDGE_RULE_LABEL,
  JUDGE_RULES,
} from "@shared/answer-judge.ts";
import type { JudgeRule } from "@/lib/backend/types";
import type {
  SheetHeader,
  SheetHeaderField,
} from "@/hooks/use-exam-sheet-workspace";

type Props = {
  header: SheetHeader;
  editing: boolean;
  onChange: (field: SheetHeaderField, value: string) => void;
  /** 있으면 판정 규칙 선택을 보여준다. (주관식) */
  onJudgeRule?: (rule: JudgeRule) => void;
};

const FIELDS: { field: "category" | "subject"; label: string; hint: string }[] =
  [
    {
      field: "category",
      label: "시험 카테고리",
      hint: "예: 중2 수학 · 일차방정식",
    },
    { field: "subject", label: "과목", hint: "예: 수학" },
  ];

/**
 * 시험지 머리글의 이름·카테고리·과목(+ 주관식 판정 규칙). 인쇄 시 자동 분류에 쓰인다. 편집 중에만 고칠 수 있다.
 * 판정 규칙은 과목을 적으면 자동으로 맞추고, 직접 고를 수도 있다. (주관식·객관식 공통)
 * @param {Props} props
 * @returns {JSX.Element}
 */
function SheetHeadingFields({
  header,
  editing,
  onChange,
  onJudgeRule,
}: Readonly<Props>) {
  const handleTitle = useCallback(
    (event: ChangeEvent<HTMLInputElement>) =>
      onChange("title", event.target.value),
    [onChange],
  );
  const handleField = useCallback(
    (event: ChangeEvent<HTMLInputElement>) =>
      onChange(
        event.target.dataset.field as SheetHeaderField,
        event.target.value,
      ),
    [onChange],
  );
  const handleJudgeRule = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) =>
      onJudgeRule?.(event.target.value as JudgeRule),
    [onJudgeRule],
  );

  return (
    <div className="grid min-w-0 flex-1 gap-2">
      {editing ? (
        <input
          value={header.title}
          onChange={handleTitle}
          placeholder="시험지 이름을 입력하세요"
          aria-label="시험지 이름"
          className="field text-foreground h-9 w-full max-w-[360px] rounded-md text-[15px] font-bold"
        />
      ) : (
        <strong className="text-foreground block text-[17px]">
          {header.title}
        </strong>
      )}
      <div className="flex flex-wrap gap-2">
        {FIELDS.map(({ field, label, hint }) => (
          <label key={field} className="grid gap-1 text-[10px] text-[#777168]">
            {label}
            <input
              data-field={field}
              disabled={!editing}
              value={header[field]}
              onChange={handleField}
              placeholder={editing ? hint : "-"}
              aria-label={label}
              className="h-[31px] min-w-[130px] border border-[#cfd5d2] px-1.5 text-[11px] disabled:bg-white"
            />
          </label>
        ))}
        {onJudgeRule && (
          <label
            className="grid gap-1 text-[10px] text-[#777168]"
            title={JUDGE_RULE_HINT[header.judgeRule]}
          >
            판정 규칙
            <select
              disabled={!editing}
              value={header.judgeRule}
              onChange={handleJudgeRule}
              aria-label="판정 규칙"
              className="h-[31px] min-w-[150px] border border-[#cfd5d2] px-1 text-[11px] disabled:bg-white disabled:opacity-100"
            >
              {JUDGE_RULES.map((rule) => (
                <option key={rule} value={rule}>
                  {JUDGE_RULE_LABEL[rule]}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
    </div>
  );
}

export default memo(SheetHeadingFields);
