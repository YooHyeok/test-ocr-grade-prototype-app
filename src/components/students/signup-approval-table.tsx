import type { ClassInfo, SignupRequest } from "@/lib/backend/types";
import SignupApprovalRow from "./signup-approval-row";

type Props = {
  requests: SignupRequest[];
  classes: ClassInfo[];
  /** 학생 신청이면 학년·클래스 배정 칸을 보여준다. 선생님 신청은 관리자가 승인만 한다. */
  type: "student" | "teacher";
  loading: boolean;
  /** 승인·거절을 처리하는 중 (버튼 잠금) */
  busy: boolean;
  onApprove: (request: SignupRequest, classId: string) => void;
  onReject: (request: SignupRequest) => void;
};

const STUDENT_HEADERS = [
  "신청일",
  "이름",
  "학년",
  "이메일",
  "휴대폰",
  "클래스 배정",
  "처리",
];
const TEACHER_HEADERS = ["신청일", "이름", "이메일", "휴대폰", "처리"];

/**
 * 가입 승인 대기 목록. 학생 가입 신청을 클래스 배정 후 승인하거나 거절한다. (본인인증 없음)
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function SignupApprovalTable({
  requests,
  classes,
  type,
  loading,
  busy,
  onApprove,
  onReject,
}: Readonly<Props>) {
  let empty = "";
  if (loading) empty = "가입 신청을 불러오는 중...";
  else if (requests.length === 0) empty = "대기 중인 가입 신청이 없습니다.";

  return (
    <div className="grid gap-3.5">
      <div className="grid gap-0.5 rounded-[10px] border border-[#cfe3d9] bg-[#f6fbf8] px-4 py-3 text-[13px] text-[#4f5d57]">
        <strong className="text-primary">
          우리 학원 코드로 들어온 {type === "student" ? "학생" : "선생님"} 가입
          신청입니다.
        </strong>
        <span>
          {type === "student"
            ? "본인인증을 하지 않으므로 이름·학년이 맞는지 확인한 뒤, 클래스를 배정하고 승인하면 학생 목록에 추가되고 학생이 로그인할 수 있습니다."
            : "선생님 가입은 관리자만 승인합니다. 승인하면 선생님 권한으로 학원 화면을 쓸 수 있습니다."}
        </span>
      </div>
      <div className="bg-card overflow-x-auto rounded-[10px] border">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-[#f4f6f5] text-[13px] font-bold text-[#3c4943]">
              {(type === "student" ? STUDENT_HEADERS : TEACHER_HEADERS).map(
                (header) => (
                  <th key={header} className="px-3 py-2.5 whitespace-nowrap">
                    {header}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <SignupApprovalRow
                key={request.id}
                request={request}
                classes={classes}
                withClass={type === "student"}
                busy={busy}
                onApprove={onApprove}
                onReject={onReject}
              />
            ))}
          </tbody>
        </table>
        {empty && (
          <p className="text-muted-foreground p-9 text-center text-sm">
            {empty}
          </p>
        )}
      </div>
    </div>
  );
}
