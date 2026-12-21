import { memo, useCallback, useMemo, useState, type ChangeEvent } from "react";
import GradingDialog from "@/components/grading/grading-dialog";
import StatusBadge from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { recordKey } from "@/lib/graded-sheet";
import {
  ALL_HISTORY_FILTER,
  buildStudentHistory,
  filterHistory,
  historyOptions,
  summarizeHistory,
  termLabel,
  type HistoryEntry,
  type HistoryFilter,
} from "@/lib/student-history";
import { useGradingActions, useGradingRecords } from "@/store/grading";
import { useExamFeedbacks } from "@/store/counsel";
import { useTermFeedback, useTermFeedbackActions } from "@/store/term-feedback";
import { useTeacherOf } from "@/hooks/use-counsel-people";
import ScoreTrend from "./score-trend";

type Props = {
  /** 볼 학생 이름 (null이면 닫힘) */
  student: string | null;
  onClose: () => void;
};

/** 시험지 이름 (카테고리로 찾기). TODO: 시험지 양식 목록에서 조회 */
const PAPER_BY_CATEGORY: Record<string, string> = {
  "과학 · 산화 환원": "산화 환원 미니테스트",
  "중3 수학 · 일차방정식": "일차방정식 단답 점검",
  "고1 영어 · 단어": "영어 단어 주간 테스트",
  "국어 · 맞춤법": "맞춤법 확인 문제",
  "사회 · 우리나라 지리": "우리나라 지리 단답",
  "한국사 · 조선 시대": "조선 시대 주요 사건",
};
const paperName = (category: string) => PAPER_BY_CATEGORY[category] ?? category;

type TermNoteProps = {
  student: string;
  term: string;
  text: string;
};

/**
 * 학기 피드백 한 칸: 자유 형식 한 칸, 저장하면 학생에게 보인다.
 * @param {TermNoteProps} props
 * @returns {JSX.Element}
 */
const TermNote = memo(function TermNote({
  student,
  term,
  text,
}: Readonly<TermNoteProps>) {
  const { save } = useTermFeedbackActions();
  const [draft, setDraft] = useState(text);
  const [saved, setSaved] = useState("");
  const handleChange = useCallback(
    (event: ChangeEvent<HTMLTextAreaElement>) => {
      setDraft(event.target.value);
      setSaved("");
    },
    [],
  );
  const handleSave = useCallback(() => {
    save(student, term, draft);
    setSaved(draft.trim() ? "저장했어요 · 학생에게 보여요" : "지웠어요");
  }, [save, student, term, draft]);
  return (
    <div className="grid gap-2 rounded-[11px] border px-3.5 py-3">
      <strong className="text-[13px]">{termLabel(term)}</strong>
      <textarea
        rows={3}
        value={draft}
        onChange={handleChange}
        aria-label={`${termLabel(term)} 피드백`}
        placeholder="잘한 점, 아쉬운 점, 이렇게 해 보면 좋겠다는 제안을 적어 주세요."
        className="w-full resize-y rounded-lg border px-2.5 py-2 text-[13px] leading-relaxed"
      />
      <div className="flex items-center justify-end gap-2">
        <small
          className="text-primary text-[11.5px] font-bold"
          aria-live="polite"
        >
          {saved}
        </small>
        <Button variant="outline" size="sm" onClick={handleSave}>
          저장
        </Button>
      </div>
    </div>
  );
});

type RowProps = {
  entry: HistoryEntry;
  hasFeedback: boolean;
  onOpen: (entry: HistoryEntry) => void;
};

/**
 * 채점 이력 한 줄. 누르면 그 시험의 채점 모달을 연다.
 * @param {RowProps} props
 * @returns {JSX.Element}
 */
const HistoryRow = memo(function HistoryRow({
  entry,
  hasFeedback,
  onOpen,
}: Readonly<RowProps>) {
  const handleClick = useCallback(() => onOpen(entry), [onOpen, entry]);
  return (
    <tr
      onClick={handleClick}
      data-testid="history-row"
      className="cursor-pointer hover:bg-[#f5f6f3] [&>td]:border-b [&>td]:border-[#eef0ee] [&>td]:px-3 [&>td]:py-2.5 [&>td]:align-top"
    >
      <td className="whitespace-nowrap">
        {entry.iso.slice(2).replace(/-/g, ".")}
      </td>
      <td className="whitespace-nowrap">{termLabel(entry.term)}</td>
      <td className="whitespace-nowrap">{entry.record.className}</td>
      <td>
        <strong className="block text-[13px]">{entry.record.paper}</strong>
        <small className="text-muted-foreground">{entry.record.category}</small>
      </td>
      <td className="text-right tabular-nums">{entry.record.score}</td>
      <td>
        {hasFeedback ? (
          <StatusBadge tone="done">작성</StatusBadge>
        ) : (
          <span className="text-muted-foreground">-</span>
        )}
      </td>
    </tr>
  );
});

type BodyProps = { student: string };

/**
 * 학생 상세 내용: 필터, 요약, 점수 추이, 채점 이력, 학기별 피드백
 * @param {BodyProps} props
 * @returns {JSX.Element}
 */
function StudentDetailBody({ student }: Readonly<BodyProps>) {
  const records = useGradingRecords();
  const { open } = useGradingActions();
  const notes = useTermFeedback(student);
  const examFeedback = useExamFeedbacks();
  const teacher = useTeacherOf(student);
  const [filter, setFilter] = useState<HistoryFilter>(ALL_HISTORY_FILTER);
  const [gradingKey, setGradingKey] = useState<string | null>(null);

  const history = useMemo(
    () => buildStudentHistory(student, records, paperName),
    [student, records],
  );
  const options = useMemo(() => historyOptions(history), [history]);
  const list = useMemo(() => filterHistory(history, filter), [history, filter]);
  const summary = useMemo(() => summarizeHistory(list), [list]);
  const trend = useMemo(() => [...list].reverse(), [list]);
  const terms = useMemo(
    () => [...new Set(list.map((item) => item.term))],
    [list],
  );
  const info = history[0]?.record;

  const handleFilter = useCallback((event: ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = event.target;
    setFilter((prev) => ({ ...prev, [name]: value }));
  }, []);
  const handleOpen = useCallback(
    (entry: HistoryEntry) => setGradingKey(open(entry.record)),
    [open],
  );
  const handleCloseGrading = useCallback(() => setGradingKey(null), []);

  return (
    <>
      <div className="flex items-center gap-3.5 pr-7">
        <span className="bg-primary grid size-[46px] shrink-0 place-items-center rounded-full text-[17px] text-white">
          {student[0]}
        </span>
        <div>
          <p className="eyebrow">STUDENT</p>
          <DialogTitle className="text-xl">{student}</DialogTitle>
          <DialogDescription className="mt-1 text-[13px]">
            {info?.grade ?? "-"} · {info?.className ?? "-"} · 담당 {teacher}
          </DialogDescription>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <select
          name="year"
          value={filter.year}
          onChange={handleFilter}
          aria-label="년도"
          className="field w-auto"
        >
          <option value="all">전체 년도</option>
          {options.years.map((year) => (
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
        <select
          name="className"
          value={filter.className}
          onChange={handleFilter}
          aria-label="클래스"
          className="field w-auto"
        >
          <option value="all">전체 클래스</option>
          {options.classes.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-3 gap-2.5" data-testid="history-summary">
        <Stat label="시험" value={summary.count} unit="회" />
        <Stat label="평균" value={summary.average} unit="점" />
        <Stat label="최근" value={summary.latest ?? "-"} unit="점" />
      </div>

      <Section title="점수 추이">
        <ScoreTrend list={trend} />
      </Section>

      <Section title="채점 이력" hint="누르면 채점 결과를 봅니다">
        <div className="overflow-x-auto rounded-[11px] border">
          <table className="w-full border-collapse text-xs text-[#4a5752]">
            <thead>
              <tr className="[&>th]:border-b [&>th]:border-[#eef0ee] [&>th]:bg-[#fbfcfa] [&>th]:px-3 [&>th]:py-2.5 [&>th]:text-left [&>th]:text-[11px] [&>th]:font-semibold [&>th]:text-[#86918d]">
                <th>날짜</th>
                <th>학기</th>
                <th>클래스</th>
                <th>시험지</th>
                <th className="text-right!">점수</th>
                <th>피드백</th>
              </tr>
            </thead>
            <tbody>
              {list.map((entry) => (
                <HistoryRow
                  key={recordKey(entry.record)}
                  entry={entry}
                  hasFeedback={Boolean(examFeedback[recordKey(entry.record)])}
                  onOpen={handleOpen}
                />
              ))}
              {list.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="text-muted-foreground p-8 text-center text-sm"
                  >
                    조건에 맞는 채점 이력이 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Section>

      <Section
        title="학기별 선생님 피드백"
        hint="학생 본인과 선생님만 볼 수 있어요"
      >
        <div className="grid gap-2.5">
          {terms.map((term) => (
            <TermNote
              key={`${student}-${term}`}
              student={student}
              term={term}
              text={notes[term] ?? ""}
            />
          ))}
          {terms.length === 0 && (
            <p className="text-muted-foreground text-xs">
              학기를 고르면 그 학기 피드백을 쓸 수 있어요.
            </p>
          )}
        </div>
      </Section>

      <GradingDialog recordKey={gradingKey} onClose={handleCloseGrading} />
    </>
  );
}

/**
 * 요약 숫자 칸
 * @param {{ label: string, value: number | string, unit: string }} props
 * @returns {JSX.Element}
 */
function Stat({
  label,
  value,
  unit,
}: Readonly<{ label: string; value: number | string; unit: string }>) {
  return (
    <div className="rounded-[11px] border px-3.5 py-3">
      <span className="text-muted-foreground block text-[11px]">{label}</span>
      <strong className="text-[22px]">
        {value}
        <small className="text-muted-foreground ml-0.5 text-xs">{unit}</small>
      </strong>
    </div>
  );
}

/**
 * 제목 있는 구역
 * @param {{ title: string, hint?: string, children: import("react").ReactNode }} props
 * @returns {JSX.Element}
 */
function Section({
  title,
  hint,
  children,
}: Readonly<{ title: string; hint?: string; children: React.ReactNode }>) {
  return (
    <section>
      <h4 className="border-primary mb-2.75 border-l-[3px] pl-2.25 text-[12.5px] leading-[1.1] font-bold text-[#404a45]">
        {title}
        {hint && (
          <small className="text-muted-foreground ml-1.5 font-medium">
            {hint}
          </small>
        )}
      </h4>
      {children}
    </section>
  );
}

/**
 * 학생 상세 창 (학생 관리 › 상세 보기). 채점 이력·필터·점수 추이·학기별 피드백을 보여준다. (프로토타입 studentDetailModal)
 * 이력 한 줄을 누르면 그 시험의 채점 모달이 이 창 위에 열린다.
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function StudentDetailDialog({
  student,
  onClose,
}: Readonly<Props>) {
  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (!open) onClose();
    },
    [onClose],
  );
  return (
    <Dialog open={student !== null} onOpenChange={handleOpenChange}>
      <DialogContent
        className="grid max-h-[94vh] gap-4 overflow-y-auto sm:max-w-[min(1080px,98vw)]"
        data-testid="student-detail-dialog"
      >
        {student && <StudentDetailBody student={student} />}
      </DialogContent>
    </Dialog>
  );
}
