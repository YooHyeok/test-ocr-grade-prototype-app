import { memo } from "react";
import type { GradeMark, GradingItem } from "@/lib/graded-sheet";
import { cn } from "@/lib/utils";
import type { GradingRecord } from "@/type";

/** 크기: panel(채점 모달 칸) / thumb(선택 인쇄 미리보기) / print(인쇄) */
type Size = "panel" | "thumb" | "print";

type Props = {
  record: Pick<GradingRecord, "paper" | "category" | "student">;
  items: GradingItem[];
  /** 문항별 채점 표시 (원본은 모두 null) */
  marks: GradeMark[];
  size: Size;
  /** 학생 업로드 사진처럼 기울여 보여준다 (내 시험지) */
  photo?: boolean;
};

/** 크기별 글자·여백 (프로토타입 .print-sheet / .grade-col-body / .po-preview) */
const SIZE_CLASS: Record<
  Size,
  {
    sheet: string;
    head: string;
    title: string;
    meta: string;
    sub: string;
    line: string;
    q: string;
    row: string;
    ans: string;
    mark: string;
    marker: string;
  }
> = {
  panel: {
    sheet: "px-[22px] py-5 rounded-xl border border-[#e6e2d8]",
    head: "gap-2.5 pb-[11px] mb-[15px] border-b-[1.5px]",
    title: "text-lg",
    meta: "text-xs",
    sub: "mb-3.5 text-[13px]",
    line: "py-2.5",
    q: "text-sm",
    row: "gap-[11px] mt-2 pr-[52px]",
    ans: "min-w-[70px] min-h-[34px] px-[11px] py-1.5 text-[15.5px]",
    mark: "right-[5px] size-[42px] text-[26px]",
    marker: "size-[11px] shadow-[inset_0_0_0_2px_#fff,inset_0_0_0_4px_#111]",
  },
  thumb: {
    sheet: "px-[21px] py-[19px]",
    head: "gap-[9px] pb-2.5 mb-3.5 border-b-[1.5px]",
    title: "text-base",
    meta: "text-[11px]",
    sub: "mb-3 text-xs",
    line: "py-[9px]",
    q: "text-[13px]",
    row: "gap-2.5 mt-[7px] pr-11",
    ans: "min-w-16 min-h-7 px-2 py-[3px] text-[14.5px]",
    mark: "right-1 size-9 text-[23px]",
    marker: "size-[11px] shadow-[inset_0_0_0_2px_#fff,inset_0_0_0_4px_#111]",
  },
  print: {
    sheet: "px-[42px] py-[38px]",
    head: "gap-4 pb-3.5 mb-[22px] border-b-2",
    title: "text-[21px]",
    meta: "text-[13px]",
    sub: "mb-4 text-[13px]",
    line: "py-3",
    q: "text-[15px]",
    row: "gap-3.5 mt-[9px] pr-[52px]",
    ans: "min-w-[120px] min-h-[34px] px-[11px] py-1.5 text-base",
    mark: "right-1 size-[42px] text-[28px]",
    marker: "size-4 shadow-[inset_0_0_0_3px_#fff,inset_0_0_0_5px_#111]",
  },
};

const MARKER_POSITIONS = [
  "top-1.5 left-1.5",
  "top-1.5 right-1.5",
  "bottom-1.5 left-1.5",
  "bottom-1.5 right-1.5",
];

const MARK_TEXT = { o: "○", x: "×" } as const;

/**
 * 원본 시험지에 학생 답과 채점 표시(○/×)를 얹은 시험지 (프로토타입 buildPrintSheet).
 * 네 모서리 정렬 마커는 업로드 사진 원근 보정 기준점이다.
 * @param {Props} props
 * @returns {JSX.Element}
 */
function GradedSheet({ record, items, marks, size, photo }: Readonly<Props>) {
  const style = SIZE_CLASS[size];
  return (
    <div
      data-testid="graded-sheet"
      className={cn(
        "relative bg-white text-[#1f1c17]",
        style.sheet,
        photo &&
          "m-1.5 -rotate-[0.9deg] rounded-lg border border-[#e2ddd2] shadow-[0_14px_34px_rgba(0,0,0,.18)]",
      )}
    >
      {MARKER_POSITIONS.map((position) => (
        <i
          key={position}
          className={cn("absolute bg-[#111]", position, style.marker)}
        />
      ))}
      {photo && (
        <span className="bg-primary/12 text-primary absolute top-3 right-3.5 rounded px-2 py-0.5 text-[10px] font-bold">
          학생 업로드 사진
        </span>
      )}
      <div
        className={cn(
          "flex items-end justify-between border-[#1f1c17]",
          style.head,
        )}
      >
        <div>
          <strong className={cn("block", style.title)}>{record.paper}</strong>
          <span className={cn("mt-1 block text-[#555]", style.meta)}>
            {record.category}
          </span>
        </div>
        <span className={cn("text-[#555]", style.meta)}>{record.student}</span>
      </div>
      <p className={style.sub}>다음 문항의 답을 빈칸에 작성하세요.</p>
      {items.map((item, index) => {
        const mark = marks[index];
        return (
          <div
            key={item.question}
            className={cn("border-b border-[#d8d8d8]", style.line)}
            data-mark={mark ?? ""}
          >
            <div className={style.q}>
              {index + 1}. {item.question}
            </div>
            <div className={cn("relative flex items-center", style.row)}>
              <span
                className={cn(
                  "inline-flex max-w-full flex-none items-start rounded-[5px] border-[1.5px] border-dashed border-[#9cc3b5]",
                  style.ans,
                )}
              >
                {item.studentAnswer}
              </span>
              <b
                className={cn(
                  "absolute top-1/2 grid -translate-y-1/2 place-items-center rounded-md border-[1.5px] border-dashed border-[#dcc8c4] leading-none text-[#d83f36]",
                  style.mark,
                )}
              >
                {mark ? MARK_TEXT[mark] : ""}
              </b>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default memo(GradedSheet);
