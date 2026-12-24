import { useCallback, useState, type ChangeEvent, type FormEvent } from "react";
import SegmentedTabs, { type TabOption } from "@/components/segmented-tabs";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { hasAssignment } from "@/lib/groups";
import type { AssignmentInput } from "@/store/groups";
import type { TeacherAssignment } from "@/type";

type Role = TeacherAssignment["role"];

type Props = {
  open: boolean;
  /** 시험 카테고리 선택지 (과목 · 단원) */
  categories: string[];
  /** 클래스 이름 선택지 */
  classNames: string[];
  teachers: string[];
  /** 지금 있는 담당 연결 (중복 확인용) */
  assignments: TeacherAssignment[];
  /** 처음 고를 선생님 */
  defaultTeacher: string;
  onSave: (input: AssignmentInput) => void;
  onClose: () => void;
};

const ROLES: TabOption<Role>[] = [
  { value: "주 담당", label: "주 담당" },
  { value: "보조", label: "보조" },
];
const LABEL = "grid gap-1.5 text-xs font-bold text-[#404a45]";

type BodyProps = Omit<Props, "open">;

/**
 * 담당 연결 폼 내용: 카테고리·클래스·선생님·역할
 * @param {BodyProps} props
 * @returns {JSX.Element}
 */
function AssignmentFormBody({
  categories,
  classNames,
  teachers,
  assignments,
  defaultTeacher,
  onSave,
  onClose,
}: Readonly<BodyProps>) {
  const [draft, setDraft] = useState<AssignmentInput>(() => ({
    category: categories[0] ?? "",
    className: classNames[0] ?? "",
    teacher: defaultTeacher,
    role: "주 담당",
  }));
  const [error, setError] = useState("");

  const handleField = useCallback((event: ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = event.target;
    setDraft((prev) => ({ ...prev, [name]: value }));
    setError("");
  }, []);
  const handleRole = useCallback(
    (role: Role) => setDraft((prev) => ({ ...prev, role })),
    [],
  );
  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!draft.category || !draft.className) {
        setError("카테고리와 클래스를 먼저 만들어 주세요.");
        return;
      }
      if (hasAssignment(assignments, draft.category, draft.className)) {
        setError(
          "이미 연결된 카테고리·클래스예요. 표에서 선생님을 바꿔 주세요.",
        );
        return;
      }
      onSave(draft);
    },
    [draft, assignments, onSave],
  );

  return (
    <form className="grid gap-4" onSubmit={handleSubmit}>
      <div>
        <p className="eyebrow">ASSIGN</p>
        <DialogTitle className="text-xl">담당 연결</DialogTitle>
        <DialogDescription className="mt-1 text-[13px]">
          시험 카테고리와 클래스를 고르고 담당 선생님을 지정합니다.
        </DialogDescription>
      </div>
      <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
        <label className={LABEL}>
          시험 카테고리
          <select
            name="category"
            value={draft.category}
            onChange={handleField}
            className="field font-normal"
          >
            {categories.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className={LABEL}>
          클래스
          <select
            name="className"
            value={draft.className}
            onChange={handleField}
            className="field font-normal"
          >
            {classNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className={LABEL}>
          담당 선생님
          <select
            name="teacher"
            value={draft.teacher}
            onChange={handleField}
            className="field font-normal"
          >
            {teachers.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <div className={LABEL}>
          역할
          <SegmentedTabs
            options={ROLES}
            value={draft.role}
            onChange={handleRole}
            ariaLabel="역할"
            className="grid grid-cols-2"
          />
        </div>
      </div>
      {error && (
        <p className="text-destructive text-xs font-bold" role="alert">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onClose}>
          취소
        </Button>
        <Button type="submit">연결</Button>
      </div>
    </form>
  );
}

/**
 * 담당 연결 창 (그룹 관리 › 카테고리 › 클래스별 담당 선생님)
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function AssignmentFormDialog({
  open,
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
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="sm:max-w-[min(520px,96vw)]"
        data-testid="assignment-form-dialog"
      >
        {open && <AssignmentFormBody {...props} />}
      </DialogContent>
    </Dialog>
  );
}
