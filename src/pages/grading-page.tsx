import { useCallback, useMemo, useState, type ChangeEvent } from "react";
import GradingDialog from "@/components/grading/grading-dialog";
import GradingFilter from "@/components/grading/grading-filter";
import GradingTable from "@/components/grading/grading-table";
import { INITIAL_GRADING_FILTER, filterGradingRecords } from "@/lib/grading";
import { useGradingActions, useGradingRecords } from "@/store/grading";
import type { GradingRecord } from "@/type";

/**
 * 채점 관리 페이지. 행을 누르면 채점 모달을 연다.
 * @returns {JSX.Element}
 */
export default function GradingPage() {
  const [filter, setFilter] = useState(INITIAL_GRADING_FILTER);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const allRecords = useGradingRecords();
  const { open } = useGradingActions();

  const records = useMemo(
    () => filterGradingRecords(allRecords, filter),
    [allRecords, filter],
  );

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value } = event.target;
      setFilter((prev) => ({ ...prev, [name]: value }));
    },
    [],
  );

  const handleReset = useCallback(() => setFilter(INITIAL_GRADING_FILTER), []);

  const handleSelect = useCallback(
    (record: GradingRecord) => setOpenKey(open(record)),
    [open],
  );
  const handleClose = useCallback(() => setOpenKey(null), []);

  return (
    <>
      <GradingFilter
        value={filter}
        onChange={handleChange}
        onReset={handleReset}
      />
      <GradingTable records={records} onSelect={handleSelect} />
      <GradingDialog recordKey={openKey} onClose={handleClose} />
    </>
  );
}
