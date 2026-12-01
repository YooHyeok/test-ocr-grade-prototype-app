import { useCallback, type ReactNode } from "react";
import { toast } from "sonner";
import { maskPhone } from "@/lib/account";
import type { Profile } from "@/lib/backend/types";

type Props = {
  profile: Profile;
  email: string;
};

const ROLE_LABEL = { teacher: "선생님", student: "학생" } as const;

/**
 * 계정 정보 한 줄 (이름표 + 값).
 * @param {{ term: string, children: ReactNode }} props
 * @returns {JSX.Element}
 */
function InfoRow({
  term,
  children,
}: Readonly<{ term: string; children: ReactNode }>) {
  return (
    <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-3 border-b border-[#eef1ee] py-3 last:border-b-0 last:pb-0 max-sm:grid-cols-1 max-sm:gap-1">
      <dt className="text-muted-foreground">{term}</dt>
      <dd className="flex flex-wrap items-center gap-2 font-semibold break-all">
        {children}
      </dd>
    </div>
  );
}

/**
 * 계정 정보 카드: 이름·역할·학원, 아이디(이메일), 휴대폰, 클래스(학생), 가입일.
 * 휴대폰은 본인인증 없이 가입할 때 넣은 번호다.
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function AccountCard({ profile, email }: Readonly<Props>) {
  const roleLabel = profile.isAdmin
    ? `${ROLE_LABEL[profile.role]} · 관리자`
    : ROLE_LABEL[profile.role];
  const handlePhoneChange = useCallback(
    () =>
      toast("휴대폰 번호 변경은 준비 중입니다. 학원에 요청해주세요.", {
        position: "top-center",
      }),
    [],
  );

  return (
    <article className="surface p-5.5 max-sm:px-4">
      <div className="flex items-center gap-3.5 border-b pb-4">
        <span className="grid size-13 shrink-0 place-items-center rounded-full bg-[#3d6a5a] text-lg font-bold text-white">
          {profile.name[0]}
        </span>
        <div className="min-w-0">
          <h2 className="mb-1.5 text-lg font-bold">{profile.name}</h2>
          <p className="text-muted-foreground flex flex-wrap items-center gap-2 text-[13px]">
            <span className="bg-mint-soft text-primary rounded-full px-2 py-0.5 text-[11px] font-bold">
              {roleLabel}
            </span>
            {profile.academyName}
          </p>
        </div>
      </div>
      <dl className="text-[13px]">
        <InfoRow term="아이디 (이메일)">{email}</InfoRow>
        <InfoRow term="휴대폰">
          {profile.phone ? maskPhone(profile.phone) : "등록 안 함"}
          <button
            type="button"
            onClick={handlePhoneChange}
            className="text-primary ml-auto text-xs font-bold hover:underline max-sm:ml-0"
          >
            번호 변경
          </button>
        </InfoRow>
        {profile.role === "student" && (
          <InfoRow term="클래스">{profile.className ?? "배정 전"}</InfoRow>
        )}
        <InfoRow term="가입일">{profile.joinedAt.slice(0, 10)}</InfoRow>
      </dl>
    </article>
  );
}
