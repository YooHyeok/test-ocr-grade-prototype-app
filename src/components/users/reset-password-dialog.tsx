import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useResetUserPassword } from "@/hooks/mutations/users/use-user-mutations";
import { getErrorMessage } from "@/lib/error";
import TempPasswordPanel from "./temp-password-panel";

/** 비밀번호를 재설정할 계정 */
export type ResetTarget = {
  profileId: string;
  name: string;
  email: string | null;
  locked: boolean;
};

type Props = {
  /** 재설정할 계정. null이면 닫힌 상태 */
  target: ResetTarget | null;
  onClose: () => void;
};

/**
 * 비밀번호 재설정 창 (비밀번호 찾기 B안: 선생님·관리자가 임시 비밀번호를 다시 발급).
 * 확인을 받은 뒤 새 임시 비밀번호를 한 번만 보여준다. 잠긴 계정은 잠금도 풀리고,
 * 사용자는 다음 로그인 때 비밀번호를 바꾼다. 창을 열 때마다 처음 상태로 시작하도록 부모가 key를 바꾼다.
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function ResetPasswordDialog({
  target,
  onClose,
}: Readonly<Props>) {
  const [tempPassword, setTempPassword] = useState<string | null>(null);
  const [error, setError] = useState("");
  const { mutate: resetPassword, isPending } = useResetUserPassword();

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (!open) onClose();
    },
    [onClose],
  );
  const handleConfirm = useCallback(() => {
    if (!target) return;
    setError("");
    resetPassword(target.profileId, {
      onSuccess: (result) => setTempPassword(result.tempPassword),
      onError: (cause) => setError(getErrorMessage(cause)),
    });
  }, [target, resetPassword]);

  return (
    <Dialog open={target !== null} onOpenChange={handleOpenChange}>
      <DialogContent
        className="sm:max-w-[460px]"
        data-testid="reset-password-dialog"
      >
        <DialogHeader>
          <DialogTitle>비밀번호 재설정</DialogTitle>
          <DialogDescription>
            {tempPassword
              ? `${target?.name}의 새 임시 비밀번호입니다. 본인에게 직접 전달해주세요.`
              : `${target?.name}에게 새 임시 비밀번호를 발급합니다.`}
          </DialogDescription>
        </DialogHeader>

        {tempPassword ? (
          <TempPasswordPanel
            email={target?.email ?? null}
            tempPassword={tempPassword}
            onClose={onClose}
          />
        ) : (
          <div className="grid gap-3">
            <ul className="bg-card text-muted-foreground grid list-disc gap-1 rounded-[10px] border py-3 pr-4 pl-8 text-[13px] leading-normal">
              <li>지금 쓰는 비밀번호로는 더 이상 로그인할 수 없습니다.</li>
              <li>
                임시 비밀번호로 로그인하면 바로 새 비밀번호를 정하게 됩니다.
              </li>
              {target?.locked && <li>잠긴 계정이라 잠금도 함께 풀립니다.</li>}
            </ul>
            {error && (
              <p role="alert" className="text-destructive text-xs">
                {error}
              </p>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                취소
              </Button>
              <Button onClick={handleConfirm} disabled={isPending}>
                {isPending ? "발급하는 중..." : "임시 비밀번호 발급"}
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
