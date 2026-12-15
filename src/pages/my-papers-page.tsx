import { useCallback, useMemo, useState, type ChangeEvent } from "react";
import { toast } from "sonner";
import PaperFilter from "@/components/my-papers/paper-filter";
import PaperList from "@/components/my-papers/paper-list";
import PaperScanDialog, {
  type ScanMode,
} from "@/components/my-papers/paper-scan-dialog";
import Pagination from "@/components/pagination";
import { useCurrentProfile } from "@/hooks/use-current-profile";
import { MY_PAPERS } from "@/lib/mock-data";
import {
  PAPERS_PER_PAGE,
  buildPeriodOptions,
  filterPapers,
  type PeriodType,
} from "@/lib/paper-history";
import type { MyPaper } from "@/type";

/** 데모 채점 점수 (채점하기를 누르면 이 점수로 채점 완료) */
const DEMO_SCORE = 80;

/**
 * 내 시험지(학생 시험지 이력) 페이지.
 * 원본 보기 / 채점 결과는 창으로 보여주고, 채점하기를 누르면 채점 완료 후 결과를 연다.
 * TODO: 채점 요청·결과 API 연동 (지금은 데모로 바로 채점 완료)
 * @returns {JSX.Element}
 */
export default function MyPapersPage() {
  const profile = useCurrentProfile();
  const [papers, setPapers] = useState<MyPaper[]>(MY_PAPERS);
  const [viewing, setViewing] = useState<{
    paper: MyPaper;
    mode: ScanMode;
  } | null>(null);
  const [periodType, setPeriodType] = useState<PeriodType>("all");
  const [period, setPeriod] = useState("all");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const periodOptions = useMemo(
    () => buildPeriodOptions(papers, periodType),
    [papers, periodType],
  );
  const filtered = useMemo(
    () => filterPapers(papers, { periodType, period, status }),
    [papers, periodType, period, status],
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAPERS_PER_PAGE));
  const visible = useMemo(
    () => filtered.slice((page - 1) * PAPERS_PER_PAGE, page * PAPERS_PER_PAGE),
    [filtered, page],
  );

  const handlePeriodTypeChange = useCallback((type: PeriodType) => {
    setPeriodType(type);
    setPeriod("all");
    setPage(1);
  }, []);

  const handlePeriodChange = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      setPeriod(event.target.value);
      setPage(1);
    },
    [],
  );

  const handleStatusChange = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      setStatus(event.target.value);
      setPage(1);
    },
    [],
  );

  const handleOriginal = useCallback(
    (paper: MyPaper) => setViewing({ paper, mode: "original" }),
    [],
  );
  const handleResult = useCallback(
    (paper: MyPaper) => setViewing({ paper, mode: "result" }),
    [],
  );
  const handleGrade = useCallback((paper: MyPaper) => {
    const graded: MyPaper = {
      ...paper,
      status: "채점 완료",
      score: DEMO_SCORE,
    };
    setPapers((prev) =>
      prev.map((item) => (item.id === paper.id ? graded : item)),
    );
    setViewing({ paper: graded, mode: "result" });
  }, []);
  const handleDelete = useCallback((paper: MyPaper) => {
    setPapers((prev) => prev.filter((item) => item.id !== paper.id));
    toast.success("시험지를 지웠습니다. 업로드 화면에서 다시 올려주세요.");
  }, []);
  const handleCloseView = useCallback(() => setViewing(null), []);

  return (
    <>
      <div className="border-notice-border bg-notice text-notice-foreground mt-4.5 rounded-[10px] border px-4 py-3.5 text-[13px]">
        시험지를 올리는 것만으로는 채점되지 않습니다. 사진을 확인한 뒤{" "}
        <strong>채점하기</strong>를 눌러주세요.
      </div>
      <PaperFilter
        periodType={periodType}
        period={period}
        status={status}
        periodOptions={periodOptions}
        onPeriodTypeChange={handlePeriodTypeChange}
        onPeriodChange={handlePeriodChange}
        onStatusChange={handleStatusChange}
      />
      <PaperList
        papers={visible}
        total={filtered.length}
        onOriginal={handleOriginal}
        onResult={handleResult}
        onGrade={handleGrade}
        onDelete={handleDelete}
      />
      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      <PaperScanDialog
        paper={viewing?.paper ?? null}
        mode={viewing?.mode ?? "original"}
        studentName={profile?.name ?? "학생"}
        onClose={handleCloseView}
      />
    </>
  );
}
