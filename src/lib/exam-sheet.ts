/**
 * 시험지 양식 화면에서 쓰는 상수.
 * 저장·출제 규칙은 supabase/functions/_shared/sheet-rules.ts (DB 함수와 같은 규칙)
 */
import type { SheetRegion } from "@/lib/backend/types";

/** 객관식 보기 번호 표기 */
export const CHOICE_MARKS = ["①", "②", "③", "④", "⑤"];

/** 주관식 OCR 영역 크기 범위 (px) */
export const REGION_LIMITS = { minW: 160, maxW: 640, minH: 34, maxH: 220 };

/** 주관식 OCR 영역 세로 간격 (문항 하나 높이, px) */
const REGION_GAP = 89;

/**
 * 주관식 OCR 영역 기본 좌표. 문항 순서대로 세로로 배치한다.
 * @param {number} index - 0부터 시작하는 문항 위치
 * @returns {SheetRegion}
 */
export function defaultRegion(index: number): SheetRegion {
  return { x: 72, y: 186 + index * REGION_GAP, w: 420, h: 54 };
}

/**
 * 영역 좌표를 허용 범위로 맞춘다. (정수, 위치는 0 이상)
 * @param {SheetRegion} region - 영역
 * @returns {SheetRegion}
 */
export function clampRegion(region: SheetRegion): SheetRegion {
  const clamp = (value: number, min: number, max: number) =>
    Math.min(
      max,
      Math.max(min, Math.round(Number.isFinite(value) ? value : min)),
    );
  return {
    x: clamp(region.x, 0, 2000),
    y: clamp(region.y, 0, 4000),
    w: clamp(region.w, REGION_LIMITS.minW, REGION_LIMITS.maxW),
    h: clamp(region.h, REGION_LIMITS.minH, REGION_LIMITS.maxH),
  };
}
