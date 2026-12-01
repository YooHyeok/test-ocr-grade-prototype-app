import { useCallback, useState } from "react";
import SignUpDone, {
  type SignUpSummary,
} from "@/components/sign-up/sign-up-done";
import SignUpInfoForm, {
  type SignUpInfoValue,
} from "@/components/sign-up/sign-up-info-form";
import SignUpSteps from "@/components/sign-up/sign-up-steps";
import { useSignUp } from "@/hooks/mutations/auth/use-sign-up";
import { BackendError } from "@/lib/backend/types";
import { getErrorMessage } from "@/lib/error";

/**
 * 가입 신청 오류 문구. 이미 가입한 이메일은 따로 안내한다.
 * @param {Error} error - 오류
 * @returns {string}
 */
function signUpErrorMessage(error: Error) {
  if (error instanceof BackendError && error.code === "conflict")
    return "이미 가입한 이메일입니다. 로그인하거나 다른 이메일을 입력해주세요.";
  return getErrorMessage(error);
}

/**
 * 회원가입 페이지. 기본 정보 → 승인 대기 2단계. (본인인증 없음)
 * 가입 신청하면 계정이 만들어지고, 학원 선생님(선생님 신청은 관리자)이 승인해야 학원 화면을 쓸 수 있다.
 * @returns {JSX.Element}
 */
export default function SignUpPage() {
  const [summary, setSummary] = useState<SignUpSummary | null>(null);
  const [submitError, setSubmitError] = useState("");
  const { mutate: signUp, isPending } = useSignUp();

  const handleSubmit = useCallback(
    (info: SignUpInfoValue) => {
      setSubmitError("");
      signUp(
        {
          type: info.type,
          joinCode: info.academyCode,
          name: info.name,
          grade: info.grade,
          email: info.email,
          password: info.password,
          phone: info.phone || null,
        },
        {
          onSuccess: () =>
            setSummary({
              type: info.type,
              name: info.name,
              grade: info.grade,
              academy: info.academy ?? "",
              email: info.email,
              phone: info.phone,
            }),
          onError: (error) => setSubmitError(signUpErrorMessage(error)),
        },
      );
    },
    [signUp],
  );

  return (
    <div className="bg-background flex min-h-screen items-start justify-center p-4 py-12 max-sm:py-6">
      <section className="surface w-full max-w-[460px] p-7 max-sm:p-5">
        <SignUpSteps step={summary ? 2 : 1} />
        {summary ? (
          <SignUpDone summary={summary} />
        ) : (
          <SignUpInfoForm
            submitting={isPending}
            submitError={submitError}
            onSubmit={handleSubmit}
          />
        )}
      </section>
    </div>
  );
}
