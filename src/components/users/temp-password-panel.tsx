import { useCallback } from "react";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";

type Props = {
  /** 로그인 아이디 (이메일). 없으면 줄을 숨긴다. */
  email: string | null;
  tempPassword: string;
  onClose: () => void;
};

/**
 * 발급한 임시 비밀번호를 한 번만 보여주는 패널 (아이디, 비밀번호 복사, 다시 볼 수 없다는 안내, 확인).
 * 계정 추가와 비밀번호 재설정 창이 함께 쓴다.
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function TempPasswordPanel({
  email,
  tempPassword,
  onClose,
}: Readonly<Props>) {
  const handleCopy = useCallback(() => {
    void navigator.clipboard
      ?.writeText(tempPassword)
      .then(() =>
        toast.success("임시 비밀번호를 복사했습니다.", {
          position: "top-center",
        }),
      )
      .catch(() =>
        toast.error("복사하지 못했습니다. 직접 적어주세요.", {
          position: "top-center",
        }),
      );
  }, [tempPassword]);

  return (
    <div className="grid gap-3" data-testid="temp-password-panel">
      <dl className="bg-card rounded-[10px] border px-4 py-2 text-[13px]">
        {email && (
          <div className="grid grid-cols-[90px_1fr] py-1.5">
            <dt className="text-muted-foreground">아이디</dt>
            <dd className="font-semibold break-all">{email}</dd>
          </div>
        )}
        <div className="grid grid-cols-[90px_1fr] items-center py-1.5">
          <dt className="text-muted-foreground">임시 비밀번호</dt>
          <dd className="flex items-center gap-2">
            <code
              className="rounded bg-[#f4f6f5] px-2 py-1 font-mono text-sm font-bold tracking-wider"
              data-testid="temp-password"
            >
              {tempPassword}
            </code>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleCopy}
            >
              <Copy />
              복사
            </Button>
          </dd>
        </div>
      </dl>
      <p className="bg-notice text-notice-foreground rounded-lg px-3 py-2 text-xs leading-normal">
        이 비밀번호는 지금만 보여줍니다. 창을 닫으면 다시 볼 수 없습니다.
      </p>
      <DialogFooter>
        <Button onClick={onClose}>확인</Button>
      </DialogFooter>
    </div>
  );
}
