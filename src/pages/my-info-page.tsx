import AccountCard from "@/components/my-info/account-card";
import NotifySettings from "@/components/my-info/notify-settings";
import PasswordForm from "@/components/my-info/password-form";
import { useCurrentProfile } from "@/hooks/use-current-profile";
import { useNotifyPrefsData } from "@/hooks/queries/use-notify-prefs-data";
import { defaultNotifyPrefs } from "@/lib/account";
import { cn } from "@/lib/utils";
import { useSession } from "@/store/session";

/**
 * 학생 알림 설정 카드. 저장된 설정을 불러온 뒤 그린다. (저장한 적이 없으면 계정 이메일로 이메일 알림만)
 * @param {{ email: string, myPhone: string | null }} props
 * @returns {JSX.Element}
 */
function StudentNotifySettings({
  email,
  myPhone,
}: Readonly<{ email: string; myPhone: string | null }>) {
  const { data, isLoading, isError } = useNotifyPrefsData();
  if (isLoading)
    return (
      <p className="surface text-muted-foreground p-5.5 text-sm">
        알림 설정을 불러오는 중...
      </p>
    );
  if (isError)
    return (
      <p className="surface text-destructive p-5.5 text-sm">
        알림 설정을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.
      </p>
    );
  return (
    <NotifySettings
      saved={data ?? defaultNotifyPrefs(email)}
      accountEmail={email}
      myPhone={myPhone}
    />
  );
}

/**
 * 내 정보 페이지 (선생님·학생 공통). 계정 정보와 비밀번호 변경, 학생은 알림 받는 방법까지.
 * @returns {JSX.Element}
 */
export default function MyInfoPage() {
  const session = useSession();
  const profile = useCurrentProfile();
  if (!profile) return null;

  const student = profile.role === "student";
  const email = session?.user.email ?? "";

  return (
    <div
      className={cn(
        "mt-4.5 grid items-start gap-4",
        student
          ? "grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] max-[68.75rem]:grid-cols-1"
          : "max-w-[640px] grid-cols-1",
      )}
    >
      {/* 한 줄로 쌓이면 학생은 기본 정보 → 알림 받는 방법 → 비밀번호 순서 */}
      <div className={cn("grid gap-4", student && "max-[68.75rem]:contents")}>
        <AccountCard profile={profile} email={email} />
        <div className={cn(student && "max-[68.75rem]:order-2")}>
          <PasswordForm />
        </div>
      </div>
      {student && (
        <StudentNotifySettings email={email} myPhone={profile.phone} />
      )}
    </div>
  );
}
