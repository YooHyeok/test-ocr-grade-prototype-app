import {
  memo,
  useCallback,
  useMemo,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";
import { X } from "lucide-react";
import { joinChips, splitChips, validateNewChip } from "@/lib/system-settings";
import { cn } from "@/lib/utils";

type Props = {
  /** 저장 값 (칩을 줄바꿈으로 이음) */
  value: string;
  onChange: (value: string) => void;
  /** 화면 낭독기용 이름 */
  label: string;
  id?: string;
  disabled?: boolean;
  placeholder?: string;
};

/**
 * 칩 목록 입력 (Chips 유형). 입력 칸에 쓰고 엔터를 누를 때마다 칩이 하나씩 추가되고, 칩 오른쪽 ×로 지운다.
 * 칩 목록은 필터링 등 다른 기능의 설정값으로 쓴다. 빈 값·이미 있는 값은 추가하지 않는다.
 * (한글 조합 중 엔터는 무시한다)
 * @param {Props} props
 * @returns {JSX.Element}
 */
function ChipsInput({
  value,
  onChange,
  label,
  id,
  disabled,
  placeholder,
}: Readonly<Props>) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const chips = useMemo(() => splitChips(value), [value]);

  const handleDraft = useCallback((event: ChangeEvent<HTMLTextAreaElement>) => {
    setDraft(event.target.value.replace(/\n/g, ""));
    setError(null);
  }, []);
  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
      event.preventDefault();
      const chip = draft.trim();
      const problem = validateNewChip(chips, chip);
      if (problem) {
        setError(problem);
        return;
      }
      onChange(joinChips([...chips, chip]));
      setDraft("");
      setError(null);
    },
    [chips, draft, onChange],
  );
  const handleRemove = useCallback(
    (index: number) => onChange(joinChips(chips.filter((_, i) => i !== index))),
    [chips, onChange],
  );

  return (
    <div className="grid gap-1">
      <div
        className={cn(
          "border-input bg-background focus-within:border-primary flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border px-2 py-1.5",
          disabled && "bg-muted",
        )}
      >
        {chips.map((chip, index) => (
          <ChipItem
            key={`${chip}-${index}`}
            chip={chip}
            index={index}
            disabled={disabled}
            onRemove={handleRemove}
          />
        ))}
        {!disabled && (
          <textarea
            id={id}
            rows={1}
            value={draft}
            onChange={handleDraft}
            onKeyDown={handleKeyDown}
            placeholder={placeholder ?? "입력 후 엔터"}
            aria-label={`${label} 추가`}
            className="h-6 min-w-[120px] flex-1 resize-none bg-transparent py-0.5 text-[13px] leading-5 outline-none"
          />
        )}
        {disabled && chips.length === 0 && (
          <span className="text-muted-foreground text-xs">값 없음</span>
        )}
      </div>
      {error && <p className="text-destructive text-[11px]">{error}</p>}
    </div>
  );
}

type ChipProps = {
  chip: string;
  index: number;
  disabled?: boolean;
  onRemove: (index: number) => void;
};

/**
 * 칩 하나 (오른쪽 ×로 지운다)
 * @param {ChipProps} props
 * @returns {JSX.Element}
 */
const ChipItem = memo(function ChipItem({
  chip,
  index,
  disabled,
  onRemove,
}: Readonly<ChipProps>) {
  const handleRemove = useCallback(() => onRemove(index), [onRemove, index]);
  return (
    <span
      data-testid="setting-chip"
      className="bg-mint-soft text-primary inline-flex max-w-full items-center gap-1 rounded-full py-0.5 pr-1 pl-2.5 text-xs font-semibold"
    >
      <span className="truncate">{chip}</span>
      {!disabled && (
        <button
          type="button"
          onClick={handleRemove}
          aria-label={`${chip} 지우기`}
          className="grid size-4 place-items-center rounded-full hover:bg-white/70"
        >
          <X className="size-3" />
        </button>
      )}
    </span>
  );
});

export default memo(ChipsInput);
