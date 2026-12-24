import { memo, useCallback, useState, type ChangeEvent } from "react";
import { ArrowLeftRight, Ellipsis, Unlink } from "lucide-react";
import StatusBadge from "@/components/status-badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { TeacherAssignment } from "@/type";

type Props = {
  assignment: TeacherAssignment;
  teachers: string[];
  onTeacherChange: (assignment: TeacherAssignment, teacher: string) => void;
  onRoleToggle: (assignment: TeacherAssignment) => void;
  onRemove: (assignment: TeacherAssignment) => void;
};

const MENU_ITEM =
  "hover:bg-muted flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm";

/**
 * 담당 선생님 표의 한 행 (카테고리, 클래스, 담당 선생님 선택, 역할, 더보기 메뉴).
 * 선생님을 고르면 바로 저장된다.
 * @param {Props} props
 * @returns {JSX.Element}
 */
function AssignmentRow({
  assignment,
  teachers,
  onTeacherChange,
  onRoleToggle,
  onRemove,
}: Readonly<Props>) {
  const [menuOpen, setMenuOpen] = useState(false);
  const label = `${assignment.category} ${assignment.className}`;

  const handleTeacher = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) =>
      onTeacherChange(assignment, event.target.value),
    [onTeacherChange, assignment],
  );
  const handleRole = useCallback(() => {
    setMenuOpen(false);
    onRoleToggle(assignment);
  }, [onRoleToggle, assignment]);
  const handleRemove = useCallback(() => {
    setMenuOpen(false);
    onRemove(assignment);
  }, [onRemove, assignment]);

  return (
    <tr
      className="[&>td]:border-b [&>td]:border-[#eef0ee] [&>td]:px-4 [&>td]:py-3.5 last:[&>td]:border-b-0"
      data-testid="assignment-row"
    >
      <td>{assignment.category}</td>
      <td>{assignment.className}</td>
      <td>
        <select
          value={assignment.teacher}
          onChange={handleTeacher}
          aria-label={`${label} 담당 선생님`}
          className="field min-w-[110px]"
        >
          {teachers.map((teacher) => (
            <option key={teacher}>{teacher}</option>
          ))}
        </select>
      </td>
      <td>
        <StatusBadge tone={assignment.role === "주 담당" ? "done" : "review"}>
          {assignment.role}
        </StatusBadge>
      </td>
      <td>
        <Popover open={menuOpen} onOpenChange={setMenuOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label={`${label} 더보기`}
              className="hover:bg-muted grid size-7 place-items-center rounded-md text-[#81908b]"
            >
              <Ellipsis className="size-4" />
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-44 p-1.5">
            <button type="button" className={MENU_ITEM} onClick={handleRole}>
              <ArrowLeftRight className="size-4" />
              {assignment.role === "주 담당"
                ? "보조로 바꾸기"
                : "주 담당으로 바꾸기"}
            </button>
            <button
              type="button"
              className={`${MENU_ITEM} text-[#c0392b] hover:bg-[#fdecea]`}
              onClick={handleRemove}
            >
              <Unlink className="size-4" />
              연결 해제
            </button>
          </PopoverContent>
        </Popover>
      </td>
    </tr>
  );
}

export default memo(AssignmentRow);
