import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Hourglass, Lock, UserX, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useSignOut } from "@/hooks/mutations/auth/use-sign-out";
import type { AccountStatus, Profile } from "@/lib/backend/types";
import { QUERY_KEYS } from "@/lib/constants";
import { getErrorMessage } from "@/lib/error";

type Props = {
  profile: Profile;
};

/** 상태별 안내 (사용 중 계정은 이 화면을 보지 않는다) */
const NOTICE: Record<
  Exclude<AccountStatus, "active">,
  { icon: LucideIcon; tone: string; title: string }
> = {
  pending: {
    icon: Hourglass,
    tone: "bg-[#fff3d6] text-[#b07d00]",
    title: "가입 승인을 기다리고 있어요",
  },
  rejected: {
    icon: UserX,
    tone: "bg-coral-soft text-coral-strong",
    title: "가입이 거절되었습니다",
  },
  locked: {
    icon: Lock,
    tone: "bg-coral-soft text-coral-strong",
    title: "계정이 잠겼습니다",
  },
};

/**
 * 사용할 수 없는 계정(승인 대기·가입 거절·로그인 잠금)으로 로그인했을 때 앱 대신 보여주는 안내 화면.
 * 학원 데이터는 DB 권한 규칙으로도 막혀 있어 이 화면을 건너뛰어도 보이지 않는다.
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function AccountStatusNotice({ profile }: Readonly<Props>) {
  const queryClient = useQueryClient();
  const { mutate: signOut, isPending } = useSignOut({
    onError: (error) =>
      toast.error(getErrorMessage(error), { position: "top-center" }),
  });
  const handleSignOut = useCallback(() => signOut(), [signOut]);
  const handleRefresh = useCallback(
    () =>
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.profile.all }),
    [queryClient],
  );

  if (profile.status === "active") return null;
  const notice = NOTICE[profile.status];
  const Icon = notice.icon;
  const academy = profile.requestedAcademyName ?? "학원";

  let message = `${academy}에서 가입을 승인하면 시험지를 올리고 채점 결과를 볼 수 있어요. 승인되면 다시 로그인하거나 아래 버튼으로 확인하세요.`;
  if (profile.status === "rejected")
    message = `${academy}에서 가입 신청을 거절했습니다. 잘못된 경우 학원에 문의해주세요.`;
  if (profile.status === "locked")
    message =
      "비밀번호를 5회 틀려 계정이 잠겼습니다. 학생은 선생님에게, 선생님은 학원 관리자에게 잠금 해제를 요청해주세요.";

  return (
    <div className="bg-background flex min-h-screen items-center justify-center p-4">
      <section
        className="surface grid w-full max-w-sm justify-items-center gap-3 p-7 text-center"
        data-testid={`account-status-${profile.status}`}
      >
        <span
          className={`grid size-16 place-items-center rounded-full ${notice.tone}`}
        >
          <Icon className="size-7" />
        </span>
        <h1 className="text-xl font-bold">{notice.title}</h1>
        <p className="text-muted-foreground text-[13px] leading-relaxed">
          {message}
        </p>
        {profile.status === "rejected" && profile.rejectReason && (
          <p className="bg-coral-soft text-coral-strong w-full rounded-lg px-3 py-2 text-[13px]">
            거절 사유: {profile.rejectReason}
          </p>
        )}
        <div className="mt-2 grid w-full gap-2">
          {profile.status === "pending" && (
            <Button variant="secondary" onClick={handleRefresh}>
              승인됐는지 다시 확인
            </Button>
          )}
          <Button
            variant="outline"
            onClick={handleSignOut}
            disabled={isPending}
          >
            로그아웃
          </Button>
        </div>
      </section>
    </div>
  );
}
