import {
  memo,
  useCallback,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { DAY_LABELS, type ClassInfo, type ClassTime } from "@/lib/counsel";
import { TEACHERS } from "@/lib/mock-data";

type Props = {
  /** 고칠 클래스 (id 0이면 새 클래스, null이면 닫힘) */
  draft: ClassInfo | null;
  /** 배정할 수 있는 학생 이름 */
  students: string[];
  onSave: (item: ClassInfo) => void;
  onClose: () => void;
};

const YEARS = [2025, 2026, 2027];
const NEW_TIME: ClassTime = { day: 1, start: "18:00", end: "19:30" };
const LABEL = "grid gap-1.5 text-xs font-bold text-[#404a45]";

type TimeRowProps = {
  index: number;
  time: ClassTime;
  onChange: (index: number, time: ClassTime) => void;
  onRemove: (index: number) => void;
};

/**
 * 수업 시간 한 줄 (요일, 시작, 끝, 삭제)
 * @param {TimeRowProps} props
 * @returns {JSX.Element}
 */
const TimeRow = memo(function TimeRow({
  index,
  time,
  onChange,
  onRemove,
}: Readonly<TimeRowProps>) {
  const handleChange = useCallback(
    (event: ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
      const { name, value } = event.target;
      onChange(index, {
        ...time,
        [name]: name === "day" ? Number(value) : value,
      });
    },
    [onChange, index, time],
  );
  const handleRemove = useCallback(() => onRemove(index), [onRemove, index]);
  return (
    <div className="flex flex-wrap items-center gap-1.5" data-testid="time-row">
      <select
        name="day"
        value={time.day}
        onChange={handleChange}
        aria-label={`${index + 1}번째 수업 요일`}
        className="field w-auto"
      >
        {DAY_LABELS.map((label, day) => (
          <option key={label} value={day}>
            {label}요일
          </option>
        ))}
      </select>
      <input
        type="time"
        name="start"
        value={time.start}
        onChange={handleChange}
        aria-label={`${index + 1}번째 수업 시작`}
        className="field"
      />
      <span className="text-muted-foreground">~</span>
      <input
        type="time"
        name="end"
        value={time.end}
        onChange={handleChange}
        aria-label={`${index + 1}번째 수업 끝`}
        className="field"
      />
      <button
        type="button"
        onClick={handleRemove}
        aria-label={`${index + 1}번째 수업 시간 지우기`}
        className="text-muted-foreground hover:text-coral-strong text-xs font-bold"
      >
        삭제
      </button>
    </div>
  );
});

type BodyProps = Omit<Props, "draft"> & { draft: ClassInfo };

/**
 * 클래스 폼 내용: 이름·학년·년도·학기·담당 선생님, 수업 시간표, 학생 배정
 * @param {BodyProps} props
 * @returns {JSX.Element}
 */
function ClassFormBody({
  draft: initial,
  students,
  onSave,
  onClose,
}: Readonly<BodyProps>) {
  const [draft, setDraft] = useState<ClassInfo>(initial);
  const [error, setError] = useState("");

  const handleField = useCallback(
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value } = event.target;
      setDraft((prev) => ({
        ...prev,
        [name]: name === "year" || name === "term" ? Number(value) : value,
      }));
      setError("");
    },
    [],
  );
  const handleTime = useCallback(
    (index: number, time: ClassTime) =>
      setDraft((prev) => ({
        ...prev,
        times: prev.times.map((item, i) => (i === index ? time : item)),
      })),
    [],
  );
  const handleRemoveTime = useCallback(
    (index: number) =>
      setDraft((prev) => ({
        ...prev,
        times: prev.times.filter((_, i) => i !== index),
      })),
    [],
  );
  const handleAddTime = useCallback(
    () => setDraft((prev) => ({ ...prev, times: [...prev.times, NEW_TIME] })),
    [],
  );
  const handleStudent = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const { value, checked } = event.target;
    setDraft((prev) => ({
      ...prev,
      students: checked
        ? [...prev.students, value]
        : prev.students.filter((name) => name !== value),
    }));
  }, []);
  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const name = draft.name.trim();
      if (!name) {
        setError("클래스 이름을 적어 주세요.");
        return;
      }
      onSave({ ...draft, name, grade: draft.grade.trim() });
    },
    [draft, onSave],
  );

  return (
    <form className="grid gap-4" onSubmit={handleSubmit}>
      <div>
        <p className="eyebrow">CLASS</p>
        <DialogTitle className="text-xl">
          {initial.id ? "클래스 수정" : "클래스 추가"}
        </DialogTitle>
        <DialogDescription className="mt-1 text-[13px]">
          수업 시간은 선생님 면담 가능 시간 계산에서 빠집니다.
        </DialogDescription>
      </div>
      <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
        <label className={LABEL}>
          클래스 이름
          <input
            name="name"
            value={draft.name}
            onChange={handleField}
            placeholder="예: 고2 과학"
            className="field font-normal"
          />
        </label>
        <label className={LABEL}>
          학년
          <input
            name="grade"
            value={draft.grade}
            onChange={handleField}
            placeholder="예: 고2"
            className="field font-normal"
          />
        </label>
        <label className={LABEL}>
          년도
          <select
            name="year"
            value={draft.year}
            onChange={handleField}
            className="field font-normal"
          >
            {YEARS.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </label>
        <label className={LABEL}>
          학기
          <select
            name="term"
            value={draft.term}
            onChange={handleField}
            className="field font-normal"
          >
            <option value={1}>1학기</option>
            <option value={2}>2학기</option>
          </select>
        </label>
        <label className={`${LABEL} col-span-full`}>
          담당 선생님
          <select
            name="teacher"
            value={draft.teacher}
            onChange={handleField}
            className="field font-normal"
          >
            {TEACHERS.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <fieldset className="grid gap-2 rounded-[11px] border px-3.5 py-3">
        <legend className="px-1 text-xs font-bold text-[#404a45]">
          수업 시간표
        </legend>
        {draft.times.map((time, index) => (
          <TimeRow
            // 같은 시간 두 줄도 있을 수 있어 순서로 구분한다
            key={index}
            index={index}
            time={time}
            onChange={handleTime}
            onRemove={handleRemoveTime}
          />
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={handleAddTime}
        >
          ＋ 수업 시간 추가
        </Button>
      </fieldset>
      <fieldset className="grid gap-2 rounded-[11px] border px-3.5 py-3">
        <legend className="px-1 text-xs font-bold text-[#404a45]">
          학생 배정
          <small className="text-muted-foreground ml-1.5 font-medium">
            {draft.students.length}명
          </small>
        </legend>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-1.5">
          {students.map((name) => (
            <label
              key={name}
              className="flex items-center gap-1.5 text-xs text-[#52605b]"
            >
              <input
                type="checkbox"
                value={name}
                checked={draft.students.includes(name)}
                onChange={handleStudent}
                className="accent-primary"
              />
              {name}
            </label>
          ))}
        </div>
      </fieldset>
      {error && (
        <p className="text-destructive text-xs font-bold" role="alert">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onClose}>
          취소
        </Button>
        <Button type="submit">저장</Button>
      </div>
    </form>
  );
}

/**
 * 클래스 추가·수정 창 (그룹 관리 › 클래스). 프로토타입 csOpenClassForm
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function ClassFormDialog({ draft, ...props }: Readonly<Props>) {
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
        className="max-h-[92vh] overflow-y-auto sm:max-w-[min(640px,96vw)]"
        data-testid="class-form-dialog"
      >
        {draft && <ClassFormBody draft={draft} {...props} />}
      </DialogContent>
    </Dialog>
  );
}
