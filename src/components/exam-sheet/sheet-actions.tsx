import { Button } from "@/components/ui/button";
import type { SheetStatus } from "@/type";

type Props = {
  editing: boolean;
  /** 보고 있는 양식 상태 (양식이 없으면 null) */
  status: SheetStatus | null;
  saving: boolean;
  copying: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: () => void;
  onPublish: () => void;
  onCopy: () => void;
  onRemove: () => void;
  /** 정답 없이 시험지만 인쇄 (편집 중에는 저장한 뒤 인쇄) */
  onPrint: () => void;
};

/**
 * 시험지 미리보기 툴바 버튼. 상태마다 할 수 있는 일만 보여준다.
 *   - 편집 중: 취소 · 저장
 *   - 작성 중: 삭제 · 복사 · 인쇄 · 편집하기 · 출제
 *   - 출제: 인쇄 · 복사 (문항 채점 제외는 문항 요약에서)
 * @param {Props} props
 * @returns {JSX.Element | null}
 */
export default function SheetActions({
  editing,
  status,
  saving,
  copying,
  onEdit,
  onCancel,
  onSave,
  onPublish,
  onCopy,
  onRemove,
  onPrint,
}: Readonly<Props>) {
  if (editing)
    return (
      <>
        <Button variant="outline" onClick={onCancel} disabled={saving}>
          취소
        </Button>
        <Button onClick={onSave} disabled={saving}>
          {saving ? "저장 중..." : "저장"}
        </Button>
      </>
    );
  if (!status) return null;
  const print = (
    <Button variant="secondary" onClick={onPrint}>
      인쇄
    </Button>
  );
  if (status === "published")
    return (
      <>
        {print}
        <Button variant="outline" onClick={onCopy} disabled={copying}>
          {copying ? "복사 중..." : "복사해서 새 양식"}
        </Button>
      </>
    );
  return (
    <>
      <Button variant="ghost" className="text-coral-strong" onClick={onRemove}>
        삭제
      </Button>
      <Button variant="outline" onClick={onCopy} disabled={copying}>
        {copying ? "복사 중..." : "복사"}
      </Button>
      {print}
      <Button variant="secondary" onClick={onEdit}>
        편집하기
      </Button>
      <Button onClick={onPublish}>출제</Button>
    </>
  );
}
