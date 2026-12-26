import { memo, useCallback } from "react";
import AccountBadges from "@/components/users/account-badges";
import type { Student } from "@/type";

type Props = {
  student: Student;
  /** 잠긴 계정의 잠금 해제 (없으면 버튼을 보여주지 않는다) */
  onUnlock?: (student: Student) => void;
  /** 상세 보기: 학생의 채점 이력·점수 추이·학기별 피드백 창을 연다 */
  onDetail?: (student: Student) => void;
  /** 비밀번호 재설정: 새 임시 비밀번호 발급 (계정이 있는 학생만, 없으면 버튼을 보여주지 않는다) */
  onResetPassword?: (student: Student) => void;
  busy?: boolean;
};

/**
 * 학생 카드 하나 (아바타, 이름, 클래스, 안내 문구). 막 가입 승인한 학생은 신규 가입 배지,
 * 계정 상태(잠김·계정 없음) 배지를 단다. 잠긴 계정은 잠금 해제 버튼을 보여준다.
 * 상세 보기는 학생의 채점 이력·점수 추이·학기별 피드백 창을 연다.
 * 계정이 있는 학생은 비밀번호 재설정(비밀번호 찾기)을 할 수 있다.
 * @param {Props} props
 * @returns {JSX.Element}
 */
function StudentCard({
  student,
  onUnlock,
  onDetail,
  onResetPassword,
  busy,
}: Readonly<Props>) {
  const handleUnlock = useCallback(
    () => onUnlock?.(student),
    [onUnlock, student],
  );
  const handleDetail = useCallback(
    () => onDetail?.(student),
    [onDetail, student],
  );
  const handleResetPassword = useCallback(
    () => onResetPassword?.(student),
    [onResetPassword, student],
  );
  return (
    <article className="surface flex items-center gap-3 p-4">
      <span className="grid size-[34px] shrink-0 place-items-center rounded-full bg-[#59776c] text-xs text-white">
        {student.name[0]}
      </span>
      <div className="flex-1">
        <h3 className="mb-1 text-[15px] font-bold">
          {student.name}
          {student.isNew && (
            <span className="ml-1.5 rounded-full bg-[#fff1cc] px-1.5 py-0.5 align-middle text-[10px] text-[#8a6100]">
              신규 가입
            </span>
          )}
          {student.status !== undefined && (
            <AccountBadges status={student.status} />
          )}
        </h3>
        <p className="text-muted-foreground mb-1 text-xs">
          {student.className}
        </p>
        <small className="text-primary">
          {student.note ??
            (student.needsReview ? "검토 필요 1건" : "최근 채점 완료")}
        </small>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        {student.status === "locked" && onUnlock ? (
          <button
            type="button"
            onClick={handleUnlock}
            disabled={busy}
            className="text-coral-strong text-xs font-bold hover:underline disabled:opacity-50"
          >
            잠금 해제
          </button>
        ) : (
          <button
            type="button"
            onClick={handleDetail}
            aria-label={`${student.name} 상세 보기`}
            className="text-primary text-xs font-bold hover:underline"
          >
            상세 보기
          </button>
        )}
        {student.profileId && onResetPassword && (
          <button
            type="button"
            onClick={handleResetPassword}
            aria-label={`${student.name} 비밀번호 재설정`}
            className="text-muted-foreground text-xs hover:underline"
          >
            비밀번호 재설정
          </button>
        )}
      </div>
    </article>
  );
}

export default memo(StudentCard);
