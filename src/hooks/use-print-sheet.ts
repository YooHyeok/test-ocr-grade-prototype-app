import { useCallback } from "react";

/** 인쇄하는 동안 body에 붙이는 표시. 이때만 인쇄용 시험지만 보인다. (index.css) */
const PRINTING_CLASS = "printing-sheet";

/**
 * 인쇄용 시험지(SheetPrintArea)만 인쇄하는 함수를 돌려준다.
 * 인쇄 창이 닫히면(afterprint) 표시를 지운다.
 * @returns {() => void}
 */
export function usePrintSheet() {
  return useCallback(() => {
    const { body } = document;
    const done = () => body.classList.remove(PRINTING_CLASS);
    body.classList.add(PRINTING_CLASS);
    globalThis.addEventListener("afterprint", done, { once: true });
    globalThis.print();
  }, []);
}
