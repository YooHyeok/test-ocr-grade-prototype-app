import { memo, useCallback, useMemo, type ChangeEvent } from "react";
import { timeLabels, type ClassInfo } from "@/lib/counsel";

/** 클래스 목록 필터 (년도, 학기: "all" | "1" | "2") */
export type ClassFilter = { year: string; term: string };

type Props = {
  classes: ClassInfo[];
  filter: ClassFilter;
  onFilterChange: (filter: ClassFilter) => void;
  onEdit: (item: ClassInfo) => void;
};

const YEARS = ["2025", "2026", "2027"];

type RowProps = { item: ClassInfo; onEdit: (item: ClassInfo) => void };

/**
 * 클래스 한 줄
 * @param {RowProps} props
 * @returns {JSX.Element}
 */
const ClassRow = memo(function ClassRow({ item, onEdit }: Readonly<RowProps>) {
  const handleEdit = useCallback(() => onEdit(item), [onEdit, item]);
  const times = useMemo(() => timeLabels(item.times), [item.times]);
  return (
    <tr data-testid="class-row">
      <td>
        <strong className="text-[13px]">{item.name}</strong>
      </td>
      <td className="whitespace-nowrap">
        {item.year}년 {item.term}학기
      </td>
      <td>{item.grade || "-"}</td>
      <td>{item.teacher}</td>
      <td className="whitespace-nowrap">
        {times.length > 0
          ? times.map((time) => (
              <span key={time} className="block">
                {time}
              </span>
            ))
          : "-"}
      </td>
      <td className="text-right tabular-nums">{item.students.length}명</td>
      <td className="text-right">
        <button
          type="button"
          onClick={handleEdit}
          aria-label={`${item.name} 수정`}
          className="text-primary text-xs font-bold hover:underline"
        >
          수정
        </button>
      </td>
    </tr>
  );
});

/**
 * 클래스 목록 (년도·학기 필터). 프로토타입 csRenderClasses
 * @param {Props} props
 * @returns {JSX.Element}
 */
function ClassTable({
  classes,
  filter,
  onFilterChange,
  onEdit,
}: Readonly<Props>) {
  const list = useMemo(
    () =>
      classes.filter(
        (item) =>
          String(item.year) === filter.year &&
          (filter.term === "all" || String(item.term) === filter.term),
      ),
    [classes, filter],
  );
  const handleFilter = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) =>
      onFilterChange({ ...filter, [event.target.name]: event.target.value }),
    [onFilterChange, filter],
  );

  return (
    <div className="mt-4 grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <select
          name="year"
          value={filter.year}
          onChange={handleFilter}
          aria-label="년도"
          className="field w-auto"
        >
          {YEARS.map((year) => (
            <option key={year} value={year}>
              {year}년
            </option>
          ))}
        </select>
        <select
          name="term"
          value={filter.term}
          onChange={handleFilter}
          aria-label="학기"
          className="field w-auto"
        >
          <option value="all">전체 학기</option>
          <option value="1">1학기</option>
          <option value="2">2학기</option>
        </select>
        <p className="text-muted-foreground ml-auto text-xs">
          총 <strong data-testid="class-count">{list.length}</strong>개 클래스
        </p>
      </div>
      <div className="surface overflow-x-auto">
        <table className="w-full border-collapse text-xs text-[#4a5752]">
          <thead>
            <tr className="[&>th]:border-b [&>th]:border-[#eef0ee] [&>th]:bg-[#fbfcfa] [&>th]:px-3 [&>th]:py-2.5 [&>th]:text-left [&>th]:text-[11px] [&>th]:font-semibold [&>th]:text-[#86918d]">
              <th>클래스</th>
              <th>년도 · 학기</th>
              <th>학년</th>
              <th>담당 선생님</th>
              <th>수업 시간</th>
              <th className="text-right!">학생</th>
              <th />
            </tr>
          </thead>
          <tbody className="[&>tr>td]:border-b [&>tr>td]:border-[#eef0ee] [&>tr>td]:px-3 [&>tr>td]:py-2.5 [&>tr>td]:align-top">
            {list.map((item) => (
              <ClassRow key={item.id} item={item} onEdit={onEdit} />
            ))}
            {list.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="text-muted-foreground p-8 text-center text-sm"
                >
                  이 학기에 등록된 클래스가 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default memo(ClassTable);
