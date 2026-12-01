import { useCallback } from "react";
import { KeyRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import PasswordForm from "@/components/my-info/password-form";
import { useSignOut } from "@/hooks/mutations/auth/use-sign-out";
import { getErrorMessage } from "@/lib/error";

/**
 * 임시 비밀번호로 처음 로그인했을 때 앱 대신 보여주는 비밀번호 변경 화면.
 * 바꾸면 프로필을 다시 불러와 바로 앱으로 들어간다.
 * @returns {JSX.Element}
 */
export default function ForcePasswordChange() {
  const { mutate: signOut, isPending } = useSignOut({
    onError: (error) =>
      toast.error(getErrorMessage(error), { position: "top-center" }),
  });
  const handleSignOut = useCallback(() => signOut(), [signOut]);

  return (
    <div className="bg-background flex min-h-screen items-center justify-center p-4">
      <section
        className="grid w-full max-w-md gap-4"
        data-testid="force-password-change"
      >
        <div className="grid justify-items-center gap-2 text-center">
          <span className="bg-mint-soft text-primary grid size-14 place-items-center rounded-full">
            <KeyRound className="size-6" />
          </span>
          <h1 className="text-xl font-bold">비밀번호를 바꿔주세요</h1>
          <p className="text-muted-foreground text-[13px] leading-relaxed">
            관리자가 만든 임시 비밀번호로 로그인했습니다. 현재 비밀번호에 임시
            비밀번호를 넣고 새 비밀번호로 바꾸면 시작할 수 있어요.
          </p>
        </div>
        <PasswordForm />
        <Button variant="outline" onClick={handleSignOut} disabled={isPending}>
          로그아웃
        </Button>
      </section>
    </div>
  );
}
