import { Navigate, Outlet } from "react-router";
import AccountStatusNotice from "@/components/account-status-notice";
import ForcePasswordChange from "@/components/force-password-change";
import { useCurrentProfile } from "@/hooks/use-current-profile";
import { useSession } from "@/store/session";

/**
 * 로그인 사용자 전용 영역. 로그인하지 않았다면 로그인 화면으로 보낸다.
 * 승인 대기·가입 거절·잠긴 계정은 앱 대신 계정 상태 안내를,
 * 임시 비밀번호 계정은 비밀번호 변경 화면을 먼저 보여준다.
 * @returns {JSX.Element}
 */
export default function MemberOnlyLayout() {
  const session = useSession();
  const profile = useCurrentProfile();
  if (!session) return <Navigate to="/sign-in" replace />;
  if (profile && profile.status !== "active")
    return <AccountStatusNotice profile={profile} />;
  if (profile?.mustChangePassword) return <ForcePasswordChange />;
  return <Outlet />;
}
