import type { SheetStatus } from "@/type";

/**
 * 시험지 미리보기 카드 제목·설명. 상태마다 할 수 있는 일을 안내한다. (주관식·객관식 공통)
 * @param {{ label: string, editing: boolean, isNew: boolean, status: SheetStatus | null, editHint: string }} state - 화면 상태
 * @returns {{ title: string, description: string }}
 */
export function sheetPreviewText({
  label,
  editing,
  isNew,
  status,
  editHint,
}: {
  label: string;
  editing: boolean;
  isNew: boolean;
  status: SheetStatus | null;
  /** 편집 중 안내 (유형마다 다름) */
  editHint: string;
}) {
  if (editing)
    return {
      title: isNew ? `새 ${label} 양식 만들기` : `${label} 시험지 편집`,
      description: editHint,
    };
  if (status === "published")
    return {
      title: `${label} 시험지 미리보기`,
      description:
        "출제한 시험지입니다. 학생에게 보이고 고칠 수 없습니다. 잘못 낸 문항은 문항 요약에서 채점 제외하세요.",
    };
  if (status === "draft")
    return {
      title: `${label} 시험지 미리보기`,
      description:
        "작성 중입니다. 편집하기로 고치고, 다 만들면 출제하세요. 출제하면 학생에게 보이고 더 이상 고칠 수 없습니다.",
    };
  return {
    title: `${label} 시험지 미리보기`,
    description: "왼쪽에서 시험지를 고르거나 새 양식을 만들어주세요.",
  };
}
