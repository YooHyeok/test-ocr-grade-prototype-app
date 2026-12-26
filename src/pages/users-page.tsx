import { useCallback, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import SegmentedTabs, { type TabOption } from "@/components/segmented-tabs";
import RejectSignupDialog from "@/components/students/reject-signup-dialog";
import SignupApprovalTable from "@/components/students/signup-approval-table";
import StudentDetailDialog from "@/components/students/student-detail-dialog";
import StudentList from "@/components/students/student-list";
import AddAccountDialog from "@/components/users/add-account-dialog";
import ResetPasswordDialog, {
  type ResetTarget,
} from "@/components/users/reset-password-dialog";
import TeacherCard from "@/components/users/teacher-card";
import {
  useApproveSignup,
  useRejectSignup,
} from "@/hooks/mutations/signups/use-signup-decision";
import { useUnlockUser } from "@/hooks/mutations/users/use-user-mutations";
import { useClassesData } from "@/hooks/queries/use-classes-data";
import { usePendingSignupsData } from "@/hooks/queries/use-pending-signups-data";
import { useStudentsData } from "@/hooks/queries/use-students-data";
import { useTeachersData } from "@/hooks/queries/use-teachers-data";
import { useCurrentProfile } from "@/hooks/use-current-profile";
import type {
  AppRole,
  SignupRequest,
  StudentSummary,
  UserSummary,
} from "@/lib/backend/types";
import { getErrorMessage } from "@/lib/error";
import type { Student } from "@/type";

type View = "list" | "approvals";

/** 이 기간 안에 명부에 들어온 학생은 '신규 가입'으로 표시한다. */
const NEW_STUDENT_DAYS = 7;
const ROLE_NAME = { student: "학생", teacher: "선생님" } as const;

/**
 * 학생 명부 항목을 카드용 학생으로 바꾼다.
 * @param {StudentSummary} item - 학생 명부 항목
 * @param {number} now - 기준 시각 (ms)
 * @returns {Student}
 */
function toStudentCard(item: StudentSummary, now: number): Student {
  const joined = new Date(item.joinedAt);
  return {
    id: item.id,
    name: item.name,
    className: item.className ?? "클래스 미배정",
    needsReview: false,
    isNew: now - joined.getTime() < NEW_STUDENT_DAYS * 86_400_000,
    note: `${item.grade || "학년 미입력"} · ${item.joinedAt.slice(0, 10)} 등록`,
    profileId: item.profileId,
    email: item.email,
    status: item.status,
  };
}

/** 건수 배지 (가입 승인 대기) */
const COUNT_BADGE =
  "bg-coral grid h-[19px] min-w-[19px] place-items-center rounded-full px-1.5 text-[11px] text-white";

type Props = {
  /** 관리할 사용자 종류 (메뉴: 사용자 관리 › 학생 관리 / 선생님 관리) */
  role: AppRole;
};

/**
 * 사용자 관리 페이지. 사이드바 하위 메뉴로 학생 관리 / 선생님 관리(관리자만)를 나누고, 화면 안에서 목록·가입 승인을 전환한다.
 *   - 학생 관리: 학생 명부, 학생 가입 승인(클래스 배정), 학생 계정 추가, 잠금 해제
 *   - 선생님 관리: 선생님 계정, 선생님 가입 승인, 선생님 계정 추가, 잠금 해제 (관리자)
 * 계정 추가는 임시 비밀번호로 만들고, 사용자는 첫 로그인 때 비밀번호를 바꾼다.
 * 비밀번호를 잊은 사용자는 카드의 비밀번호 재설정으로 새 임시 비밀번호를 받는다. (본인 카드 제외)
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function UsersPage({ role }: Readonly<Props>) {
  const [view, setView] = useState<View>("list");
  const [rejecting, setRejecting] = useState<SignupRequest | null>(null);
  const [adding, setAdding] = useState<AppRole | null>(null);
  /** 상세 보기로 연 학생 이름 */
  const [detailStudent, setDetailStudent] = useState<string | null>(null);
  /** 비밀번호 재설정 창을 연 계정 */
  const [resetting, setResetting] = useState<ResetTarget | null>(null);
  const me = useCurrentProfile();
  const teacherTab = role === "teacher";
  const { data: roster = [], isLoading: loadingRoster } =
    useStudentsData(!teacherTab);
  const { data: teachers = [], isLoading: loadingTeachers } =
    useTeachersData(teacherTab);
  const { data: requests = [], isLoading: loadingRequests } =
    usePendingSignupsData(role);
  const { data: classes = [] } = useClassesData();
  const { mutate: approve, isPending: approving } = useApproveSignup();
  const { mutate: reject, isPending: rejectingNow } = useRejectSignup();
  const { mutate: unlock, isPending: unlocking } = useUnlockUser();

  const students = useMemo(() => {
    const now = Date.now();
    return roster.map((item) => toStudentCard(item, now));
  }, [roster]);
  // 가입 대기 건수는 '가입 승인' 보기 전환에 붙인다.
  const viewTabs = useMemo<TabOption<View>[]>(
    () => [
      { value: "list", label: teacherTab ? "선생님 목록" : "학생 목록" },
      {
        value: "approvals",
        label: (
          <span className="inline-flex items-center gap-1.5">
            가입 승인
            {requests.length > 0 && (
              <span
                className={COUNT_BADGE}
                data-testid="approval-count-approvals"
              >
                {requests.length}
              </span>
            )}
          </span>
        ),
      },
    ],
    [teacherTab, requests.length],
  );

  const handleAdd = useCallback(
    () => setAdding(teacherTab ? "teacher" : "student"),
    [teacherTab],
  );
  const handleAddClose = useCallback(() => setAdding(null), []);
  const showError = useCallback(
    (error: Error) =>
      toast.error(getErrorMessage(error), { position: "top-center" }),
    [],
  );
  const handleApprove = useCallback(
    (request: SignupRequest, classId: string) => {
      const student = request.type === "student";
      if (student && !classId) {
        toast.error("클래스를 먼저 배정해주세요.", { position: "top-center" });
        return;
      }
      const className = classes.find((item) => item.id === classId)?.name;
      approve(
        { id: request.id, classId: student ? classId : null },
        {
          onSuccess: () =>
            toast.success(
              `${request.name} ${ROLE_NAME[request.type]}의 가입을 승인했습니다.${student ? ` (${className})` : ""}`,
              { position: "top-center" },
            ),
          onError: showError,
        },
      );
    },
    [approve, classes, showError],
  );
  const handleRejectConfirm = useCallback(
    (request: SignupRequest, reason: string) => {
      reject(
        { id: request.id, reason },
        {
          onSuccess: () => {
            setRejecting(null);
            toast.success(
              `${request.name} ${ROLE_NAME[request.type]}의 가입을 거절했습니다. (${reason})`,
              { position: "top-center" },
            );
          },
          onError: showError,
        },
      );
    },
    [reject, showError],
  );
  const handleRejectClose = useCallback(() => setRejecting(null), []);
  const handleUnlock = useCallback(
    (
      target: { name: string; profileId?: string | null; id: string },
      profileId: string,
    ) =>
      unlock(profileId, {
        onSuccess: () =>
          toast.success(`${target.name}의 로그인 잠금을 풀었습니다.`, {
            position: "top-center",
          }),
        onError: showError,
      }),
    [unlock, showError],
  );
  const handleStudentUnlock = useCallback(
    (student: Student) => {
      if (student.profileId)
        handleUnlock({ ...student, id: student.id ?? "" }, student.profileId);
    },
    [handleUnlock],
  );
  const handleStudentDetail = useCallback(
    (student: Student) => setDetailStudent(student.name),
    [],
  );
  const handleDetailClose = useCallback(() => setDetailStudent(null), []);
  const handleTeacherUnlock = useCallback(
    (teacher: UserSummary) => handleUnlock(teacher, teacher.id),
    [handleUnlock],
  );
  const handleStudentReset = useCallback((student: Student) => {
    if (!student.profileId) return;
    setResetting({
      profileId: student.profileId,
      name: student.name,
      email: student.email ?? null,
      locked: student.status === "locked",
    });
  }, []);
  const handleTeacherReset = useCallback(
    (teacher: UserSummary) =>
      setResetting({
        profileId: teacher.id,
        name: teacher.name,
        email: teacher.email,
        locked: teacher.status === "locked",
      }),
    [],
  );
  const handleResetClose = useCallback(() => setResetting(null), []);

  let listNotice = "";
  if (teacherTab) {
    if (loadingTeachers) listNotice = "선생님 목록을 불러오는 중...";
    else if (teachers.length === 0) listNotice = "등록된 선생님이 없습니다.";
  } else if (loadingRoster) listNotice = "학생 목록을 불러오는 중...";
  else if (students.length === 0)
    listNotice =
      "등록된 학생이 없습니다. 가입 승인 탭에서 승인하거나 학생 계정을 추가해주세요.";

  return (
    <>
      {/* 목록·가입 승인 보기 전환(세그먼트) + 계정 추가 */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs
          options={viewTabs}
          value={view}
          onChange={setView}
          ariaLabel={teacherTab ? "선생님 보기" : "학생 보기"}
        />
        <Button onClick={handleAdd}>
          <Plus />
          {teacherTab ? "선생님 추가" : "학생 추가"}
        </Button>
      </div>

      {view === "list" ? (
        <>
          {listNotice && (
            <p className="text-muted-foreground mt-6 text-sm">{listNotice}</p>
          )}
          {teacherTab ? (
            <div className="mt-5.5 grid grid-cols-2 gap-3 max-sm:grid-cols-1">
              {teachers.map((teacher) => (
                <TeacherCard
                  key={teacher.id}
                  teacher={teacher}
                  busy={unlocking}
                  onUnlock={handleTeacherUnlock}
                  onResetPassword={
                    teacher.id === me?.id ? undefined : handleTeacherReset
                  }
                />
              ))}
            </div>
          ) : (
            <StudentList
              students={students}
              onUnlock={handleStudentUnlock}
              onDetail={handleStudentDetail}
              onResetPassword={handleStudentReset}
              busy={unlocking}
            />
          )}
        </>
      ) : (
        <div className="mt-4">
          <SignupApprovalTable
            type={teacherTab ? "teacher" : "student"}
            requests={requests}
            classes={classes}
            loading={loadingRequests}
            busy={approving || rejectingNow}
            onApprove={handleApprove}
            onReject={setRejecting}
          />
        </div>
      )}
      <RejectSignupDialog
        key={`reject-${rejecting?.id ?? "closed"}`}
        request={rejecting}
        onConfirm={handleRejectConfirm}
        onClose={handleRejectClose}
      />
      <AddAccountDialog
        key={`add-${adding ?? "closed"}`}
        role={adding}
        classes={classes}
        onClose={handleAddClose}
      />
      <StudentDetailDialog
        student={detailStudent}
        onClose={handleDetailClose}
      />
      <ResetPasswordDialog
        key={`reset-${resetting?.profileId ?? "closed"}`}
        target={resetting}
        onClose={handleResetClose}
      />
    </>
  );
}
