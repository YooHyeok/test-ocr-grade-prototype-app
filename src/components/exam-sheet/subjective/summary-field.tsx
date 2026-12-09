import { useCallback, type ChangeEvent } from "react";

type Props = {
  label: string;
  value: string | number;
  placeholder?: string;
  /** 숫자 칸 (좌표) */
  numeric?: boolean;
  /** 없으면 읽기 전용(비활성) */
  onChange?: (value: string) => void;
  /** 칸을 벗어날 때 (좌표 범위 맞추기) */
  onBlur?: () => void;
};

/**
 * 문항 요약 패널의 입력 칸 하나 (허용 표기, X/Y/W/H 좌표). 편집 중에만 입력할 수 있다.
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function SummaryField({
  label,
  value,
  placeholder,
  numeric = false,
  onChange,
  onBlur,
}: Readonly<Props>) {
  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => onChange?.(event.target.value),
    [onChange],
  );

  return (
    <label className="mt-3 grid gap-1 text-[11px] font-bold text-[#68746f]">
      {label}
      <input
        type={numeric ? "number" : "text"}
        inputMode={numeric ? "numeric" : undefined}
        disabled={!onChange}
        value={value}
        placeholder={placeholder}
        onChange={handleChange}
        onBlur={onBlur}
        aria-label={label}
        className="field h-9.5 w-full min-w-0 rounded-md disabled:cursor-not-allowed disabled:bg-[#f3f5f3] disabled:text-[#9aa39e]"
      />
    </label>
  );
}
