import { useCallback, type MouseEvent } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

type Props = {
  title: string;
  description: string;
  /** 확인 버튼 이름 (예: 출제) */
  confirmLabel: string;
  /** 요청 중 확인 버튼 이름 (예: 출제 중...) */
  pendingLabel: string;
  /** 되돌릴 수 없는 일·삭제는 빨간 버튼 */
  destructive?: boolean;
  isPending: boolean;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
};

/**
 * 되돌릴 수 없는 일(출제·채점 제외·삭제)을 하기 전 확인 창. 요청이 끝날 때까지 창을 닫지 않는다. (부모가 성공 시 닫음)
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function ConfirmActionDialog({
  title,
  description,
  confirmLabel,
  pendingLabel,
  destructive = false,
  isPending,
  onConfirm,
  onOpenChange,
}: Readonly<Props>) {
  const handleConfirm = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      onConfirm();
    },
    [onConfirm],
  );

  return (
    <AlertDialog open onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription className="whitespace-pre-line">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>취소</AlertDialogCancel>
          <Button
            variant={destructive ? "destructive" : "default"}
            onClick={handleConfirm}
            disabled={isPending}
          >
            {isPending ? pendingLabel : confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
