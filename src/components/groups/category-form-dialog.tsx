import {
  memo,
  useCallback,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { categoryError, categoryName, cleanUnits } from "@/lib/groups";
import type { CategoryGroup } from "@/type";

/** 카테고리 창에서 고칠 값 */
export type CategoryDraft = {
  /** 고치는 그룹의 원래 과목 이름 (새 그룹이면 null) */
  original: string | null;
  group: CategoryGroup;
};

type Props = {
  /** 고칠 카테고리 (null이면 닫힘) */
  draft: CategoryDraft | null;
  /** 지금 있는 카테고리 그룹 (중복 확인용) */
  groups: CategoryGroup[];
  /** 과목별 담당 연결 수 (삭제 안내용) */
  linkedCount: (title: string) => number;
  onSave: (original: string | null, group: CategoryGroup) => void;
  onRemove: (title: string) => void;
  onClose: () => void;
};

const LABEL = "grid gap-1.5 text-xs font-bold text-[#404a45]";

type UnitChipProps = {
  unit: string;
  onRemove: (unit: string) => void;
};

/**
 * 단원 칩 하나 (이름 + 지우기)
 * @param {UnitChipProps} props
 * @returns {JSX.Element}
 */
const UnitChip = memo(function UnitChip({
  unit,
  onRemove,
}: Readonly<UnitChipProps>) {
  const handleRemove = useCallback(() => onRemove(unit), [onRemove, unit]);
  return (
    <li
      className="bg-muted flex items-center gap-1 rounded-full py-1 pr-1.5 pl-3 text-xs font-bold text-[#404a45]"
      data-testid="unit-chip"
    >
      {unit}
      <button
        type="button"
        onClick={handleRemove}
        aria-label={`${unit} 단원 지우기`}
        className="text-muted-foreground hover:text-coral-strong grid size-4 place-items-center rounded-full"
      >
        <X className="size-3" />
      </button>
    </li>
  );
});

type BodyProps = Omit<Props, "draft"> & { draft: CategoryDraft };

/**
 * 카테고리 폼 내용: 과목 이름, 단원 칩 목록, 삭제(수정일 때)
 * @param {BodyProps} props
 * @returns {JSX.Element}
 */
function CategoryFormBody({
  draft: initial,
  groups,
  linkedCount,
  onSave,
  onRemove,
  onClose,
}: Readonly<BodyProps>) {
  const { original } = initial;
  const [title, setTitle] = useState(initial.group.title);
  const [units, setUnits] = useState(initial.group.units);
  const [unitText, setUnitText] = useState("");
  const [error, setError] = useState("");
  const [confirmRemove, setConfirmRemove] = useState(false);

  const handleTitle = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setTitle(event.target.value);
    setError("");
  }, []);
  const handleUnitText = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => setUnitText(event.target.value),
    [],
  );
  /** 입력한 단원을 쉼표·가운뎃점 기준으로 나눠 칩에 더한다 */
  const handleAddUnit = useCallback(() => {
    const added = unitText.split(/[,·]/);
    setUnits((prev) => cleanUnits([...prev, ...added]));
    setUnitText("");
    setError("");
  }, [unitText]);
  const handleUnitKey = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
      event.preventDefault();
      handleAddUnit();
    },
    [handleAddUnit],
  );
  const handleRemoveUnit = useCallback(
    (unit: string) => setUnits((prev) => prev.filter((item) => item !== unit)),
    [],
  );
  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      // 칸에 적어 두고 추가를 안 누른 단원도 함께 저장한다
      const group = {
        title: title.trim(),
        units: cleanUnits([...units, ...unitText.split(/[,·]/)]),
      };
      const message = categoryError(groups, group, original);
      if (message) {
        setError(message);
        return;
      }
      onSave(original, group);
    },
    [title, units, unitText, groups, original, onSave],
  );
  const handleRemove = useCallback(() => {
    if (original === null) return;
    if (!confirmRemove) {
      setConfirmRemove(true);
      return;
    }
    onRemove(original);
  }, [original, confirmRemove, onRemove]);

  /** 예시로 보여 줄 첫 시험 카테고리 이름 */
  const preview = useMemo(
    () =>
      title.trim() && units[0] ? categoryName(title.trim(), units[0]) : "",
    [title, units],
  );
  /** 삭제 버튼 문구: 한 번 누르면 확인 문구로 바뀐다 */
  const removeLabel = useMemo(() => {
    if (!confirmRemove) return "카테고리 삭제";
    const linked = original === null ? 0 : linkedCount(original);
    return linked > 0
      ? `담당 연결 ${linked}건은 남아요. 삭제할까요?`
      : "한 번 더 누르면 삭제돼요";
  }, [confirmRemove, original, linkedCount]);

  return (
    <form className="grid gap-4" onSubmit={handleSubmit}>
      <div>
        <p className="eyebrow">CATEGORY</p>
        <DialogTitle className="text-xl">
          {original === null ? "카테고리 추가" : "카테고리 관리"}
        </DialogTitle>
        <DialogDescription className="mt-1 text-[13px]">
          과목 아래 단원이 시험 카테고리가 됩니다.
          {preview && ` 예: ${preview}`}
        </DialogDescription>
      </div>
      <label className={LABEL}>
        과목 이름
        <input
          value={title}
          onChange={handleTitle}
          placeholder="예: 과학"
          className="field font-normal"
        />
      </label>
      <fieldset className="grid gap-2.5 rounded-[11px] border px-3.5 py-3">
        <legend className="px-1 text-xs font-bold text-[#404a45]">
          단원
          <small className="text-muted-foreground ml-1.5 font-medium">
            {units.length}개
          </small>
        </legend>
        {units.length > 0 ? (
          <ul className="flex flex-wrap gap-1.5" data-testid="unit-list">
            {units.map((unit) => (
              <UnitChip key={unit} unit={unit} onRemove={handleRemoveUnit} />
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground text-xs">
            아직 단원이 없어요. 아래에서 추가해 주세요.
          </p>
        )}
        <div className="flex gap-1.5">
          <input
            value={unitText}
            onChange={handleUnitText}
            onKeyDown={handleUnitKey}
            placeholder="단원 이름 (쉼표로 여러 개)"
            aria-label="새 단원"
            className="field min-w-0 flex-1 font-normal"
          />
          <Button
            type="button"
            variant="outline"
            onClick={handleAddUnit}
            disabled={!unitText.trim()}
          >
            추가
          </Button>
        </div>
      </fieldset>
      {error && (
        <p className="text-destructive text-xs font-bold" role="alert">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {original === null ? (
          <span />
        ) : (
          <Button
            type="button"
            variant="ghost"
            onClick={handleRemove}
            className="text-[#c0392b] hover:bg-[#fdecea] hover:text-[#c0392b]"
          >
            {removeLabel}
          </Button>
        )}
        <div className="flex gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            취소
          </Button>
          <Button type="submit">저장</Button>
        </div>
      </div>
    </form>
  );
}

/**
 * 카테고리 추가·관리 창 (그룹 관리 › 카테고리)
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function CategoryFormDialog({
  draft,
  ...props
}: Readonly<Props>) {
  const { onClose } = props;
  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!next) onClose();
    },
    [onClose],
  );
  return (
    <Dialog open={draft !== null} onOpenChange={handleOpenChange}>
      <DialogContent
        className="max-h-[92vh] overflow-y-auto sm:max-w-[min(520px,96vw)]"
        data-testid="category-form-dialog"
      >
        {draft && <CategoryFormBody draft={draft} {...props} />}
      </DialogContent>
    </Dialog>
  );
}
