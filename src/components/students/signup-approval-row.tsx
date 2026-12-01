import { memo, useCallback, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { formatStamp, maskPhone, suggestClass } from "@/lib/account";
import type { ClassInfo, SignupRequest } from "@/lib/backend/types";

type Props = {
  request: SignupRequest;
  classes: ClassInfo[];
  /** 클래스 배정 칸을 보여줄지 (학생 신청) */
  withClass: boolean;
  /** 승인·거절을 처리하는 중 (버튼 잠금) */
  busy: boolean;
  onApprove: (request: SignupRequest, classId: string) => void;
  onReject: (request: SignupRequest) => void;
};

/**
 * 가입 신청 한 줄. 클래스는 학년에 맞는 것을 미리 골라 두고(클래스 목록이 늦게 와도 맞춰짐), 선생님이 바꿀 수 있다.
 * @param {Props} props
 * @returns {JSX.Element}
 */
function SignupApprovalRow({
  request,
  classes,
  withClass,
  busy,
  onApprove,
  onReject,
}: Readonly<Props>) {
  // null이면 아직 고르지 않은 것: 학년에 맞는 클래스를 보여준다.
  const [chosen, setChosen] = useState<string | null>(null);
  const classId = chosen ?? suggestClass(request.grade, classes);

  const handleClass = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => setChosen(event.target.value),
    [],
  );
  const handleApprove = useCallback(
    () => onApprove(request, classId),
    [onApprove, request, classId],
  );
  const handleReject = useCallback(
    () => onReject(request),
    [onReject, request],
  );

  return (
    <tr className="border-t text-center text-[13px] text-[#3c4943]">
      <td className="px-3 py-3 whitespace-nowrap">
        {formatStamp(new Date(request.requestedAt))}
      </td>
      <td className="px-3 py-3 font-bold">{request.name}</td>
      {withClass && <td className="px-3 py-3">{request.grade}</td>}
      <td className="px-3 py-3">{request.email}</td>
      <td className="px-3 py-3 whitespace-nowrap">
        {request.phone ? maskPhone(request.phone) : "-"}
      </td>
      {withClass && (
        <td className="px-3 py-3">
          <select
            value={classId}
            onChange={handleClass}
            aria-label={`${request.name} 클래스 배정`}
            className="field h-[34px] min-w-[140px]"
          >
            <option value="">클래스 선택</option>
            {classes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </td>
      )}
      <td className="px-3 py-3 whitespace-nowrap">
        <span className="inline-flex gap-1.5">
          <Button size="sm" onClick={handleApprove} disabled={busy}>
            승인
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleReject}
            disabled={busy}
          >
            거절
          </Button>
        </span>
      </td>
    </tr>
  );
}

export default memo(SignupApprovalRow);
