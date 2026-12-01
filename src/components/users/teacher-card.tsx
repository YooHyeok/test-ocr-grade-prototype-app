import { memo, useCallback } from "react";
import type { UserSummary } from "@/lib/backend/types";
import AccountBadges from "./account-badges";

type Props = {
  teacher: UserSummary;
  busy: boolean;
  onUnlock: (teacher: UserSummary) => void;
};

/**
 * 선생님 계정 카드 (이름, 이메일, 관리자·첫 로그인 전·잠김 배지, 잠금 해제).
 * @param {Props} props
 * @returns {JSX.Element}
 */
function TeacherCard({ teacher, busy, onUnlock }: Readonly<Props>) {
  const handleUnlock = useCallback(
    () => onUnlock(teacher),
    [onUnlock, teacher],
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
    </article>
  );
}

export default memo(TeacherCard);
