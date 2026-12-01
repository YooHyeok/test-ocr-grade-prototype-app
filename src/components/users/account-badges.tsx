import type { AccountStatus } from "@/lib/backend/types";

type Props = {
  status: AccountStatus | null;
  isAdmin?: boolean;
  /** 임시 비밀번호를 아직 바꾸지 않았는지 */
  mustChangePassword?: boolean;
};

const BADGE = "rounded-full px-1.5 py-0.5 align-middle text-[10px]";

/**
 * 계정 상태 배지 (관리자 / 첫 로그인 전 / 잠김 / 계정 없음).
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function AccountBadges({
  status,
  isAdmin,
  mustChangePassword,
}: Readonly<Props>) {
  return (
    <>
      {isAdmin && (
        <span className={`${BADGE} bg-mint-soft text-primary ml-1.5`}>
          관리자
        </span>
      )}
      {mustChangePassword && status !== "locked" && (
        <span className={`${BADGE} ml-1.5 bg-[#eef1ee] text-[#56635e]`}>
          첫 로그인 전
        </span>
      )}
      {status === "locked" && (
        <span
          className={`${BADGE} bg-coral-soft text-coral-strong ml-1.5`}
          data-testid="locked-badge"
        >
          잠김
        </span>
      )}
      {status === null && (
        <span className={`${BADGE} ml-1.5 bg-[#eef1ee] text-[#8a9792]`}>
          계정 없음
        </span>
      )}
    </>
  );
}
