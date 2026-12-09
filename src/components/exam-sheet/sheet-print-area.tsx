import { createPortal } from "react-dom";
import type { SheetHeader } from "@/hooks/use-exam-sheet-workspace";
import { CHOICE_MARKS } from "@/lib/exam-sheet";
import type { ObjectiveQuestion, SubjectiveQuestion } from "@/type";

type Props =
  | { kind: "subjective"; header: SheetHeader; questions: SubjectiveQuestion[] }
  | { kind: "objective"; header: SheetHeader; questions: ObjectiveQuestion[] };

const FIDUCIALS = [
  "top-1.5 left-1.5",
  "top-1.5 right-1.5",
  "bottom-1.5 left-1.5",
  "bottom-1.5 right-1.5",
];

/**
 * 인쇄용 시험지 (프로토타입 printTemplate·printMc). 화면에는 보이지 않고, 인쇄할 때만 이것만 찍힌다. (index.css)
 * 정답은 찍지 않는다. 주관식은 OCR 영역 크기 그대로 빈 답 칸과 채점 기호 칸,
 * 객관식은 보기를 찍고 정답이 여러 개인 문항에는 "(모두 고르시오)"를 붙인다.
 * 정렬 마커(네 모서리)는 업로드 사진 원근 보정 기준점이다.
 * @param {Props} props
 * @returns {import("react").ReactPortal}
 */
export default function SheetPrintArea(props: Readonly<Props>) {
  const { header } = props;
  return createPortal(
    <div className="sheet-print-area" data-testid="sheet-print-area">
      <div className="relative px-[42px] py-[38px] text-[#1f1c17]">
        {FIDUCIALS.map((position) => (
          <i
            key={position}
            className={`absolute size-4 bg-[#111] shadow-[inset_0_0_0_3px_#fff,inset_0_0_0_5px_#111] ${position}`}
          />
        ))}
        <div className="mb-[22px] flex items-end justify-between gap-4 border-b-2 border-[#1f1c17] pb-3.5">
          <div>
            <strong className="block text-[21px]">
              {header.title ||
                (props.kind === "objective"
                  ? "객관식 시험지"
                  : "주관식 시험지")}
            </strong>
            <span className="mt-1 block text-[13px] text-[#555]">
              시험 카테고리: {header.category || "-"}
              {header.subject && ` · 과목: ${header.subject}`}
            </span>
          </div>
          <span className="text-[13px]">이름 ____________</span>
        </div>
        <p className="mb-4 text-[13px]">
          {props.kind === "objective"
            ? "다음 문항에서 알맞은 답을 고르세요."
            : "다음 문항의 답을 빈칸에 작성하세요."}
        </p>
        {props.kind === "subjective"
          ? props.questions.map((item, index) => (
              <div key={item.id} className="border-b border-[#d8d8d8] py-3">
                <div className="text-[15px]">
                  {index + 1}. {item.question}
                </div>
                <div className="relative mt-[9px] flex items-center pr-[52px]">
                  <span
                    className="inline-block max-w-full rounded-[5px] border-[1.5px] border-dashed border-[#9cc3b5]"
                    style={{ width: item.region.w, height: item.region.h }}
                  />
                  <b className="absolute top-1/2 right-1 size-[42px] -translate-y-1/2 rounded-md border-[1.5px] border-dashed border-[#dcc8c4]" />
                </div>
              </div>
            ))
          : props.questions.map((item, index) => (
              <div
                key={item.id}
                className="border-b border-[#d8d8d8] py-[11px]"
              >
                <div className="mb-2 text-[15px] font-semibold">
                  {index + 1}. {item.question}
                  {/* 질문에 이미 '모두 고르'가 있으면 다시 붙이지 않는다. */}
                  {item.answers.length > 1 &&
                    !item.question.includes("모두 고르") &&
                    " (모두 고르시오)"}
                </div>
                <div className="flex flex-wrap gap-x-[22px] gap-y-2">
                  {item.choices.map((choice, choiceIndex) => (
                    <span key={CHOICE_MARKS[choiceIndex]} className="text-sm">
                      {CHOICE_MARKS[choiceIndex]} {choice}
                    </span>
                  ))}
                </div>
              </div>
            ))}
      </div>
    </div>,
    document.body,
  );
}
