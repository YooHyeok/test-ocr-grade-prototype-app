import {
  useCallback,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { REGION_LIMITS } from "@/lib/exam-sheet";
import { cn } from "@/lib/utils";
import type { Region } from "@/type";

type Props = {
  region: Region;
  active: boolean;
  /** 채점 제외 문항 (흐리게) */
  voided?: boolean;
  /** 보기 모드에서 누르면 문항 선택 */
  onClick: () => void;
  /** 있으면 편집 모드: 모서리를 끌어 크기를 바꾸면 움직이는 동안 계속 호출한다. */
  onResize?: (width: number, height: number) => void;
  children: ReactNode;
};

/** 영역 오른쪽에 남겨 둘 채점 기호 칸 너비 (px) */
const GRADE_RESERVE = 56;

/**
 * 학생 답 작성 영역(OCR 인식 영역). 등록된 좌표의 너비·높이로 그린다.
 * 편집 모드에서는 안에 기준 답안을 입력하고, 오른쪽 아래 모서리를 끌어 크기를 조절한다. (좌표는 실시간 반영)
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function AnswerRegion({
  region,
  active,
  voided = false,
  onClick,
  onResize,
  children,
}: Readonly<Props>) {
  const handleResizeStart = useCallback(
    (event: ReactPointerEvent<HTMLSpanElement>) => {
      if (!onResize) return;
      event.preventDefault();
      event.stopPropagation();
      onClick();
      const box = event.currentTarget.closest("[data-region]");
      const paper = box?.closest("[data-paper]");
      // 종이 오른쪽 여백과 채점 기호 칸을 넘지 않게 최대 너비를 정한다.
      let maxW = REGION_LIMITS.maxW;
      if (box && paper) {
        const paddingRight = Number.parseFloat(
          getComputedStyle(paper).paddingRight,
        );
        maxW = Math.max(
          REGION_LIMITS.minW,
          Math.min(
            REGION_LIMITS.maxW,
            Math.floor(
              paper.getBoundingClientRect().right -
                paddingRight -
                box.getBoundingClientRect().left -
                GRADE_RESERVE,
            ),
          ),
        );
      }
      const startX = event.clientX;
      const startY = event.clientY;
      const startW = region.w;
      const startH = region.h;
      const handleMove = (move: PointerEvent) => {
        const width = Math.min(
          maxW,
          Math.max(
            REGION_LIMITS.minW,
            Math.round(startW + move.clientX - startX),
          ),
        );
        const height = Math.min(
          REGION_LIMITS.maxH,
          Math.max(
            REGION_LIMITS.minH,
            Math.round(startH + move.clientY - startY),
          ),
        );
        onResize(width, height);
      };
      const handleUp = () => {
        globalThis.removeEventListener("pointermove", handleMove);
        globalThis.removeEventListener("pointerup", handleUp);
      };
      globalThis.addEventListener("pointermove", handleMove);
      globalThis.addEventListener("pointerup", handleUp);
    },
    [onClick, onResize, region.h, region.w],
  );

  const tone = cn(
    "border-2 border-dashed border-[#85b9a5] bg-[#d8efe4]/35 text-xs text-[#426c5d]",
    active && "border-coral bg-coral/12 text-[#b8604d]",
    voided && "opacity-60",
  );

  if (onResize)
    return (
      <div
        data-region
        data-testid="answer-region"
        onFocus={onClick}
        style={{ width: region.w, height: region.h }}
        className={cn(
          "relative flex max-w-[calc(100%-56px)] min-w-40 items-stretch rounded",
          tone,
        )}
      >
        {children}
        <span
          aria-hidden
          title="끌어서 OCR 영역 크기 조절"
          data-testid="region-resize"
          onPointerDown={handleResizeStart}
          className="bg-coral absolute -right-1.5 -bottom-1.5 size-3 cursor-nwse-resize touch-none rounded-sm border-2 border-white"
        />
      </div>
    );

  return (
    <button
      type="button"
      data-region
      aria-pressed={active}
      onClick={onClick}
      style={{ width: region.w, minHeight: region.h }}
      className={cn(
        "hover:border-coral flex max-w-[calc(100%-56px)] min-w-40 items-center rounded px-2 text-left",
        tone,
      )}
    >
      {children}
    </button>
  );
}
