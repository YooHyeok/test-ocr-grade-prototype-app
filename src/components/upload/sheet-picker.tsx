import { useCallback, useMemo, useState, type ChangeEvent } from "react";
import { useExamSheetsData } from "@/hooks/queries/use-exam-sheets-data";

/** 카테고리 전체 */
const ALL = "";

/**
 * 업로드할 시험지의 카테고리와 시험지 선택. 출제한 양식만 고를 수 있다. (주관식·객관식)
 * TODO: 고른 시험지를 업로드(채점 작업 생성)에 연결
 * @returns {JSX.Element}
 */
export default function SheetPicker() {
  const { data: subjective = [], isLoading: loadingSubjective } =
    useExamSheetsData("subjective");
  const { data: objective = [], isLoading: loadingObjective } =
    useExamSheetsData("objective");
  const [category, setCategory] = useState(ALL);
  const [sheetId, setSheetId] = useState("");

  // 선생님은 작성 중 양식도 받으므로 출제한 것만 남긴다.
  const sheets = useMemo(
    () =>
      [...subjective, ...objective].filter(
        (sheet) => sheet.status === "published",
      ),
    [objective, subjective],
  );
  const categories = useMemo(
    () => [...new Set(sheets.map((sheet) => sheet.category).filter(Boolean))],
    [sheets],
  );
  const filtered = useMemo(
    () =>
      category === ALL
        ? sheets
        : sheets.filter((sheet) => sheet.category === category),
    [category, sheets],
  );
  const loading = loadingSubjective || loadingObjective;

  const handleCategory = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      setCategory(event.target.value);
      setSheetId("");
    },
    [],
  );
  const handleSheet = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => setSheetId(event.target.value),
    [],
  );

  let sheetPlaceholder = "시험지 선택";
  if (loading) sheetPlaceholder = "불러오는 중...";
  else if (filtered.length === 0) sheetPlaceholder = "출제된 시험지가 없습니다";

  return (
    <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
      <label className="grid gap-1.5 text-xs font-bold text-[#68746f]">
        시험 카테고리
        <select
          className="field w-full"
          value={category}
          onChange={handleCategory}
        >
          <option value={ALL}>전체</option>
          {categories.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>
      <label className="grid gap-1.5 text-xs font-bold text-[#68746f]">
        시험지
        <select className="field w-full" value={sheetId} onChange={handleSheet}>
          <option value="">{sheetPlaceholder}</option>
          {filtered.map((sheet) => (
            <option key={sheet.id} value={sheet.id}>
              {sheet.title} ({sheet.type === "objective" ? "객관식" : "주관식"})
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
