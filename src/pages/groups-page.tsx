import { useCallback, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import SegmentedTabs, { type TabOption } from "@/components/segmented-tabs";
import { Button } from "@/components/ui/button";
import CategoryBoard from "@/components/groups/category-board";
import CategoryFormDialog, {
  type CategoryDraft,
} from "@/components/groups/category-form-dialog";
import ClassFormDialog from "@/components/groups/class-form-dialog";
import ClassTable, { type ClassFilter } from "@/components/groups/class-table";
import TeacherAssignment from "@/components/groups/teacher-assignment";
import TeacherSchedulePanel from "@/components/groups/teacher-schedule-panel";
import { useCounselTeacher } from "@/hooks/use-counsel-people";
import type { ClassInfo } from "@/lib/counsel";
import { CATEGORY_SEPARATOR } from "@/lib/groups";
import { GRADING_RECORDS, TEACHERS } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { useClasses, useCounselActions } from "@/store/counsel";
import {
  useAssignments,
  useCategories,
  useGroupsActions,
} from "@/store/groups";
import type { CategoryGroup } from "@/type";

type Tab = "classes" | "categories" | "schedule";

const TABS: TabOption<Tab>[] = [
  { value: "classes", label: "클래스" },
  { value: "categories", label: "카테고리" },
  { value: "schedule", label: "선생님 일정" },
];

/**
 * 그룹 관리 페이지: 클래스(수업 시간표·학생 배정) / 카테고리 / 선생님 일정(출강·휴무일) 탭.
 * 클래스 수업 시간과 선생님 일정은 학생 면담 가능 시간 계산에 쓰인다.
 * TODO: 클래스·카테고리·담당·일정 API 연동
 * @returns {JSX.Element}
 */
export default function GroupsPage() {
  const classes = useClasses();
  const { saveClass } = useCounselActions();
  const me = useCounselTeacher();
  const [tab, setTab] = useState<Tab>("classes");
  const [filter, setFilter] = useState<ClassFilter>({
    year: "2026",
    term: "2",
  });
  const [draft, setDraft] = useState<ClassInfo | null>(null);
  const categories = useCategories();
  const assignments = useAssignments();
  const { saveCategory, removeCategory } = useGroupsActions();
  const [categoryDraft, setCategoryDraft] = useState<CategoryDraft | null>(
    null,
  );

  /** 배정할 수 있는 학생 (채점 기록 + 클래스 학생) */
  const students = useMemo(
    () => [
      ...new Set([
        ...GRADING_RECORDS.map((record) => record.student),
        ...classes.flatMap((item) => item.students),
      ]),
    ],
    [classes],
  );

  const handleAdd = useCallback(() => {
    if (tab === "categories") {
      setCategoryDraft({ original: null, group: { title: "", units: [] } });
      return;
    }
    if (tab !== "classes") return;
    setDraft({
      id: 0,
      name: "",
      year: Number(filter.year),
      term: filter.term === "1" ? 1 : 2,
      grade: "",
      teacher: me,
      times: [{ day: 1, start: "18:00", end: "19:30" }],
      students: [],
    });
  }, [tab, filter, me]);
  const handleEdit = useCallback(
    (item: ClassInfo) => setDraft(structuredClone(item)),
    [],
  );
  const handleSave = useCallback(
    (item: ClassInfo) => {
      saveClass(item);
      setFilter({ year: String(item.year), term: String(item.term) });
      setDraft(null);
    },
    [saveClass],
  );
  const handleClose = useCallback(() => setDraft(null), []);

  const handleManageCategory = useCallback(
    (group: CategoryGroup) =>
      setCategoryDraft({
        original: group.title,
        group: structuredClone(group),
      }),
    [],
  );
  /**
   * 과목에 걸린 담당 연결 수 (카테고리 삭제 안내용)
   * @param {string} title - 과목 이름
   * @returns {number}
   */
  const linkedCount = useCallback(
    (title: string) =>
      assignments.filter((item) =>
        item.category.startsWith(`${title}${CATEGORY_SEPARATOR}`),
      ).length,
    [assignments],
  );
  const handleSaveCategory = useCallback(
    (original: string | null, group: CategoryGroup) => {
      saveCategory(original, group);
      setCategoryDraft(null);
      toast.success(
        original === null
          ? `${group.title} 카테고리를 추가했어요.`
          : `${group.title} 카테고리를 저장했어요.`,
      );
    },
    [saveCategory],
  );
  const handleRemoveCategory = useCallback(
    (title: string) => {
      removeCategory(title);
      setCategoryDraft(null);
      toast.success(`${title} 카테고리를 삭제했어요.`);
    },
    [removeCategory],
  );
  const handleCloseCategory = useCallback(() => setCategoryDraft(null), []);

  return (
    <>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <SegmentedTabs
          options={TABS}
          value={tab}
          onChange={setTab}
          ariaLabel="그룹 관리"
        />
        {/* 선생님 일정 탭에는 추가 버튼이 없지만, 탭 줄 높이가 바뀌지 않게 자리는 남긴다 */}
        <Button
          onClick={handleAdd}
          className={cn(tab === "schedule" && "invisible")}
          aria-hidden={tab === "schedule"}
          tabIndex={tab === "schedule" ? -1 : undefined}
        >
          <Plus />
          {tab === "classes" ? "클래스 추가" : "카테고리 추가"}
        </Button>
      </div>
      {tab === "classes" && (
        <ClassTable
          classes={classes}
          filter={filter}
          onFilterChange={setFilter}
          onEdit={handleEdit}
        />
      )}
      {tab === "categories" && (
        <>
          <CategoryBoard groups={categories} onManage={handleManageCategory} />
          <TeacherAssignment assignments={assignments} teachers={TEACHERS} />
        </>
      )}
      {tab === "schedule" && <TeacherSchedulePanel />}
      <ClassFormDialog
        draft={draft}
        students={students}
        onSave={handleSave}
        onClose={handleClose}
      />
      <CategoryFormDialog
        draft={categoryDraft}
        groups={categories}
        linkedCount={linkedCount}
        onSave={handleSaveCategory}
        onRemove={handleRemoveCategory}
        onClose={handleCloseCategory}
      />
    </>
  );
}
