import { memo, useCallback } from "react";
import type { UserSummary } from "@/lib/backend/types";
import AccountBadges from "./account-badges";

type Props = {
  teacher: UserSummary;
  busy: boolean;
  onUnlock: (teacher: UserSummary) => void;
  /** 비밀번호 재설정 (없으면 버튼을 보여주지 않는다. 본인 카드는 넘기지 않는다) */
  onResetPassword?: (teacher: UserSummary) => void;
};

/**
 * 선생님 계정 카드 (이름, 이메일, 관리자·첫 로그인 전·잠김 배지, 잠금 해제, 비밀번호 재설정).
 * @param {Props} props
 * @returns {JSX.Element}
 */
function TeacherCard({
  teacher,
  busy,
  onUnlock,
  onResetPassword,
}: Readonly<Props>) {
  const handleUnlock = useCallback(
    () => onUnlock(teacher),
    [onUnlock, teacher],
  );
  const handleResetPassword = useCallback(
    () => onResetPassword?.(teacher),
    [onResetPassword, teacher],
  );
  return (
    <article className="surface flex items-center gap-3 p-4">
      <span className="grid size-[34px] shrink-0 place-items-center rounded-full bg-[#3d6a5a] text-xs text-white">
        {teacher.name[0]}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="mb-1 text-[15px] font-bold">
          {teacher.name}
          <AccountBadges
            status={teacher.status}
            isAdmin={teacher.isAdmin}
            mustChangePassword={teacher.mustChangePassword}
          />
        </h3>
        <p className="text-muted-foreground truncate text-xs">
          {teacher.email}
        </p>
        <small className="text-primary">
          {teacher.joinedAt.slice(0, 10)} 등록
        </small>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        {teacher.status === "locked" && (
          <button
            type="button"
            onClick={handleUnlock}
            disabled={busy}
            className="text-coral-strong text-xs font-bold hover:underline disabled:opacity-50"
          >
            잠금 해제
          </button>
        )}
        {onResetPassword && (
          <button
            type="button"
            onClick={handleResetPassword}
            aria-label={`${teacher.name} 비밀번호 재설정`}
            className="text-muted-foreground text-xs hover:underline"
          >
            비밀번호 재설정
          </button>
        )}
      </div>
    </article>
  );
}

export default memo(TeacherCard);
