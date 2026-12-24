import { useCallback, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import TableHead from "@/components/table-head";
import { Button } from "@/components/ui/button";
import { useCounselTeacher } from "@/hooks/use-counsel-people";
import { categoryOptions } from "@/lib/groups";
import { TEACHERS } from "@/lib/mock-data";
import { useClasses } from "@/store/counsel";
import {
  useAssignments,
  useCategories,
  useGroupsActions,
  type AssignmentInput,
} from "@/store/groups";
import type { TeacherAssignment as Assignment } from "@/type";
import AssignmentFormDialog from "./assignment-form-dialog";
import AssignmentRow from "./assignment-row";

const COLUMNS = ["시험 카테고리", "클래스", "담당 선생님", "역할", ""];

/**
 * 클래스별 담당 선생님 지정 표. 담당 연결 추가, 선생님 변경, 역할 변경, 연결 해제를 한다.
 * @returns {JSX.Element}
 */
export default function TeacherAssignment() {
  const assignments = useAssignments();
  const categories = useCategories();
  const classes = useClasses();
  const me = useCounselTeacher();
  const { addAssignment, updateAssignment, removeAssignment } =
    useGroupsActions();
  const [adding, setAdding] = useState(false);

  /** 시험 카테고리 선택지 */
  const categoryNames = useMemo(
    () => categoryOptions(categories),
    [categories],
  );
  /** 클래스 이름 선택지 (학기마다 같은 이름이 있어 한 번만) */
  const classNames = useMemo(
    () => [...new Set(classes.map((item) => item.name))],
    [classes],
  );

  const handleOpen = useCallback(() => setAdding(true), []);
  const handleClose = useCallback(() => setAdding(false), []);
  const handleSave = useCallback(
    (input: AssignmentInput) => {
      addAssignment(input);
      setAdding(false);
      toast.success(`${input.className} ${input.category} 담당을 연결했어요.`);
    },
    [addAssignment],
  );
  const handleTeacher = useCallback(
    (assignment: Assignment, teacher: string) => {
      updateAssignment(assignment.id, { teacher });
      toast.success(
        `${assignment.className} 담당을 ${teacher}님으로 바꿨어요.`,
      );
    },
    [updateAssignment],
  );
  const handleRole = useCallback(
    (assignment: Assignment) =>
      updateAssignment(assignment.id, {
        role: assignment.role === "주 담당" ? "보조" : "주 담당",
      }),
    [updateAssignment],
  );
  const handleRemove = useCallback(
    (assignment: Assignment) => {
      removeAssignment(assignment.id);
      toast.success(
        `${assignment.className} ${assignment.category} 연결을 해제했어요.`,
      );
    },
    [removeAssignment],
  );

  return (
    <section className="bg-card mt-5.5 overflow-hidden rounded-xl border">
      <div className="flex items-center justify-between gap-3 border-b p-4">
        <div>
          <h3 className="mb-1 text-[15px] font-bold">클래스별 담당 선생님</h3>
          <p className="text-muted-foreground text-xs">
            시험 카테고리와 클래스를 기준으로 담당 선생님을 지정합니다.
          </p>
        </div>
        <Button variant="secondary" onClick={handleOpen}>
          <Plus />
          담당 연결
        </Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-xs whitespace-nowrap text-[#596660]">
          <TableHead columns={COLUMNS} />
          <tbody>
            {assignments.map((assignment) => (
              <AssignmentRow
                key={assignment.id}
                assignment={assignment}
                teachers={TEACHERS}
                onTeacherChange={handleTeacher}
                onRoleToggle={handleRole}
                onRemove={handleRemove}
              />
            ))}
            {assignments.length === 0 && (
              <tr>
                <td
                  colSpan={COLUMNS.length}
                  className="text-muted-foreground px-4 py-8 text-center"
                >
                  연결된 담당 선생님이 없어요. 담당 연결로 추가해 주세요.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <AssignmentFormDialog
        open={adding}
        categories={categoryNames}
        classNames={classNames}
        teachers={TEACHERS}
        assignments={assignments}
        defaultTeacher={me}
        onSave={handleSave}
        onClose={handleClose}
      />
    </section>
  );
}
