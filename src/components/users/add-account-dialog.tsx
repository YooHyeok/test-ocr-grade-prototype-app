import { useCallback, useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useCreateUser } from "@/hooks/mutations/users/use-user-mutations";
import { formatPhone, GRADES, suggestClass } from "@/lib/account";
import {
  BackendError,
  type AppRole,
  type ClassInfo,
} from "@/lib/backend/types";
import { getErrorMessage } from "@/lib/error";
import TempPasswordPanel from "./temp-password-panel";

type Props = {
  /** 만들 계정 권한. null이면 닫힌 상태 */
  role: AppRole | null;
  classes: ClassInfo[];
  onClose: () => void;
};

const LABEL = "grid gap-1.5 text-[13px] font-bold";
const ROLE_NAME = { student: "학생", teacher: "선생님" } as const;

/**
 * 계정 직접 추가 창. 만들면 임시 비밀번호를 한 번만 보여주고, 해당 사용자는 첫 로그인 때 비밀번호를 바꾼다.
 * 학생은 학년·클래스를 정해 학생 명부에 함께 추가한다.
 * 창을 열 때마다 처음 상태로 시작하도록 부모가 권한을 key로 넘긴다.
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function AddAccountDialog({
  role,
  classes,
  onClose,
}: Readonly<Props>) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [grade, setGrade] = useState("");
  const [classId, setClassId] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [created, setCreated] = useState<{
    email: string;
    tempPassword: string;
  } | null>(null);
  const { mutate: createUser, isPending } = useCreateUser();
  const student = role === "student";
  const chosenClass = classId ?? suggestClass(grade, classes);

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (!open) onClose();
    },
    [onClose],
  );
  const handleName = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => setName(event.target.value),
    [],
  );
  const handleEmail = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => setEmail(event.target.value),
    [],
  );
  const handleGrade = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => setGrade(event.target.value),
    [],
  );
  const handleClass = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => setClassId(event.target.value),
    [],
  );
  const handlePhone = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => setPhone(event.target.value),
    [],
  );
  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!role) return;
      setError("");
      const address = email.trim().toLowerCase();
      createUser(
        {
          role,
          name: name.trim(),
          email: address,
          grade: student ? grade : "",
          classId: student ? chosenClass || null : null,
          phone: phone.trim() ? formatPhone(phone) : null,
        },
        {
          onSuccess: (result) =>
            setCreated({ email: address, tempPassword: result.tempPassword }),
          onError: (cause) =>
            setError(
              cause instanceof BackendError && cause.code === "conflict"
                ? "이미 가입한 이메일입니다. 다른 이메일을 입력해주세요."
                : getErrorMessage(cause),
            ),
        },
      );
    },
    [role, name, email, grade, chosenClass, phone, student, createUser],
  );
  return (
    <Dialog open={role !== null} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>
            {role ? `${ROLE_NAME[role]} 계정 추가` : "계정 추가"}
          </DialogTitle>
          <DialogDescription>
            {created
              ? "계정을 만들었습니다. 아래 임시 비밀번호를 사용자에게 전달해주세요."
              : "임시 비밀번호로 계정을 만듭니다. 사용자는 첫 로그인 때 비밀번호를 바꿉니다."}
          </DialogDescription>
        </DialogHeader>

        {created ? (
          <TempPasswordPanel
            email={created.email}
            tempPassword={created.tempPassword}
            onClose={onClose}
          />
        ) : (
          <form onSubmit={handleSubmit} noValidate className="grid gap-3">
            <div
              className={
                student
                  ? "grid grid-cols-2 gap-3 max-sm:grid-cols-1"
                  : "grid gap-3"
              }
            >
              <label className={LABEL}>
                이름
                <Input
                  value={name}
                  onChange={handleName}
                  className="h-10 font-normal"
                  data-testid="add-name"
                />
              </label>
              {student && (
                <label className={LABEL}>
                  학년
                  <select
                    value={grade}
                    onChange={handleGrade}
                    className="field h-10 w-full text-[13px] font-normal"
                    data-testid="add-grade"
                  >
                    <option value="">학년 선택</option>
                    {GRADES.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
              )}
            </div>
            <label className={LABEL}>
              이메일 (아이디)
              <Input
                type="email"
                value={email}
                onChange={handleEmail}
                placeholder="example@email.com"
                className="h-10 font-normal"
                data-testid="add-email"
              />
            </label>
            {student && (
              <label className={LABEL}>
                클래스
                <select
                  value={chosenClass}
                  onChange={handleClass}
                  className="field h-10 w-full text-[13px] font-normal"
                  data-testid="add-class"
                >
                  <option value="">클래스 선택</option>
                  {classes.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className={LABEL}>
              <span>
                휴대폰 번호{" "}
                <small className="text-muted-foreground font-normal">
                  (선택)
                </small>
              </span>
              <Input
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={handlePhone}
                placeholder="010-0000-0000"
                className="h-10 font-normal"
              />
            </label>
            {error && (
              <p role="alert" className="text-destructive text-xs">
                {error}
              </p>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                취소
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "만드는 중..." : "계정 만들기"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
