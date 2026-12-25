import {
  AuthError,
  createClient,
  FunctionsHttpError,
  type Session,
} from "@supabase/supabase-js";
import type { Database } from "@/database.types";
import type { AppConfig } from "@/lib/app-config";
import {
  BackendError,
  type AuthSession,
  type Backend,
  type BackendErrorCode,
  type ExamSheetItem,
  type ExamSheetSummary,
  type JudgeRule,
  type NotifyMethod,
  type SheetRegion,
  type NotifyPrefs,
  type Profile,
  type StudentSummary,
  type SystemSetting,
  type SystemSettingHistory,
  type SystemSettingInput,
} from "../types";
import {
  CHOICE_TYPES,
  OPTION_SEPARATOR,
  kstDayRange,
} from "@/lib/system-settings";

/** Postgres 오류 코드 → 공통 오류 코드 */
const DB_ERROR_CODE_MAP: Record<string, BackendErrorCode> = {
  PGRST116: "not_found",
  "42501": "forbidden", // 권한 없음 (허용되지 않은 컬럼 수정 등)
  "23514": "invalid_value", // check 제약 위반
  "22P02": "invalid_value", // 형식이 맞지 않는 값
  "23505": "conflict", // 중복 키
  "23503": "in_use", // 참조 중 (속성이 남은 그룹 삭제 등)
  P0002: "not_found", // 가입 신청·시험지 없음 (approve_signup, save_answer_sheet 등)
  "55000": "conflict", // 이미 처리된 가입 신청, 출제한 시험지 수정·출제 조건 미충족
};

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
type NotifyRow =
  Database["public"]["Tables"]["notification_preferences"]["Row"];

/** 프로필 조회 결과 (학원·가입 신청·학생 명부 클래스를 함께 가져온다) */
type ProfileWithRelations = Pick<
  ProfileRow,
  | "id"
  | "role"
  | "name"
  | "is_admin"
  | "academy_id"
  | "phone"
  | "created_at"
  | "must_change_password"
  | "locked_at"
> & {
  academy: { name: string } | null;
  signup: {
    status: Database["public"]["Enums"]["signup_status"];
    reject_reason: string | null;
    academy: { name: string } | null;
  } | null;
  roster: { class: { name: string } | null } | null;
};

/**
 * 프로필 조회 결과를 도메인 프로필로 바꾼다. 상태는 잠금 → 학원 없음(대기·거절) → 사용 중 순으로 정한다.
 * @param {ProfileWithRelations} row - 조회 결과
 * @returns {Profile}
 */
function toProfile(row: ProfileWithRelations): Profile {
  let status: Profile["status"] = "active";
  if (row.locked_at) status = "locked";
  else if (!row.academy_id)
    status = row.signup?.status === "rejected" ? "rejected" : "pending";
  return {
    id: row.id,
    role: row.role,
    name: row.name,
    academyId: row.academy_id,
    academyName: row.academy?.name ?? null,
    isAdmin: row.is_admin,
    phone: row.phone,
    joinedAt: row.created_at,
    className: row.roster?.class?.name ?? null,
    status,
    rejectReason: row.signup?.reject_reason ?? null,
    requestedAcademyName: row.signup?.academy?.name ?? null,
    mustChangePassword: row.must_change_password,
  };
}

/**
 * 알림 설정 행을 도메인 타입으로 바꾼다. 번호가 null이면 프로필 휴대폰으로 받는다.
 * @param {NotifyRow} row - DB 행
 * @returns {NotifyPrefs}
 */
function toNotifyPrefs(row: NotifyRow): NotifyPrefs {
  return {
    methods: row.methods as NotifyMethod[],
    email: row.email ?? "",
    pushAllowed: row.push_enabled,
    sms: { useVerified: row.sms_phone === null, phone: row.sms_phone ?? "" },
    kakao: {
      useVerified: row.kakao_phone === null,
      phone: row.kakao_phone ?? "",
    },
  };
}

type SettingRow = Database["public"]["Tables"]["system_settings"]["Row"];

/**
 * system_settings 행을 도메인 타입으로 바꾼다.
 * @param {SettingRow} row - DB 행
 * @returns {SystemSetting}
 */
function toSystemSetting(row: SettingRow): SystemSetting {
  return {
    id: row.prop_id,
    key: row.prop_key,
    groupId: row.prop_grp,
    subGroupId: row.prop_sub_grp,
    name: row.prop_name,
    description: row.prop_desc,
    type: row.prop_type,
    value: row.prop_val,
    options:
      row.prop_spr_type && row.prop_spr_val
        ? row.prop_spr_val.split(row.prop_spr_type)
        : null,
    access: row.prop_usr_rgh,
  };
}

/**
 * 설정 입력 중 수정 가능한 항목을 system_settings 컬럼 값으로 바꾼다. 빈 값은 null로 저장한다.
 * 선택지는 선택형(RADIO·SEL·CHECK)만 저장한다.
 * @param {Pick<SystemSettingInput, "name" | "description" | "type" | "value" | "options" | "access">} input
 * @returns {object} 컬럼 값
 */
function toEditableColumns(
  input: Pick<
    SystemSettingInput,
    "name" | "description" | "type" | "value" | "options" | "access"
  >,
) {
  const choice = CHOICE_TYPES.has(input.type);
  return {
    prop_name: input.name,
    prop_desc: input.description,
    prop_type: input.type,
    prop_val: input.value || null,
    prop_spr_type: choice ? OPTION_SEPARATOR : null,
    prop_spr_val: choice ? (input.options ?? []).join(OPTION_SEPARATOR) : null,
    prop_usr_rgh: input.access,
  };
}

type SheetRow = Database["public"]["Tables"]["answer_sheets"]["Row"];
type SheetItemRow = Database["public"]["Tables"]["answer_items"]["Row"];

/** 시험지 목록 조회 컬럼 */
const SHEET_COLUMNS =
  "id, type, title, category, subject, status, question_count, choice_count, judge_rule, updated_at, published_at";

/**
 * 시험지 행을 목록 항목으로 바꾼다.
 * @param {Pick<SheetRow, "id" | "type" | "title" | "category" | "subject" | "status" | "question_count" | "choice_count" | "judge_rule" | "updated_at" | "published_at">} row - 시험지 행
 * @returns {ExamSheetSummary}
 */
function toSheetSummary(
  row: Pick<
    SheetRow,
    | "id"
    | "type"
    | "title"
    | "category"
    | "subject"
    | "status"
    | "question_count"
    | "choice_count"
    | "judge_rule"
    | "updated_at"
    | "published_at"
  >,
): ExamSheetSummary {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    category: row.category,
    subject: row.subject,
    status: row.status,
    questionCount: row.question_count,
    choiceCount: row.choice_count,
    judgeRule: row.judge_rule as JudgeRule,
    updatedAt: row.updated_at,
    publishedAt: row.published_at,
  };
}

/**
 * 문항 행을 도메인 문항으로 바꾼다.
 * @param {Pick<SheetItemRow, "question_no" | "question" | "points" | "accepted_answers" | "choices" | "correct_choices" | "region" | "voided">} row - 문항 행
 * @returns {ExamSheetItem}
 */
function toSheetItem(
  row: Pick<
    SheetItemRow,
    | "question_no"
    | "question"
    | "points"
    | "accepted_answers"
    | "choices"
    | "correct_choices"
    | "region"
    | "voided"
  >,
): ExamSheetItem {
  return {
    questionNo: row.question_no,
    question: row.question,
    points: row.points,
    acceptedAnswers: row.accepted_answers,
    choices: row.choices,
    correctChoices: row.correct_choices,
    region: (row.region as SheetRegion | null) ?? null,
    voided: row.voided,
  };
}

/**
 * 수정·삭제 결과가 0건이면(없거나 권한 없음) not_found 오류를 던진다.
 * @param {unknown[] | null} rows - 반환된 행
 * @param {string} target - 대상 설명 (오류 메시지용)
 * @returns {void}
 */
function assertAffected(rows: unknown[] | null, target: string) {
  if (!rows || rows.length === 0)
    throw new BackendError(
      "not_found",
      `${target}을(를) 찾을 수 없거나 권한이 없습니다.`,
    );
}

/** Supabase 인증 오류 코드 → 공통 오류 코드 */
const AUTH_ERROR_CODE_MAP: Record<string, BackendErrorCode> = {
  invalid_credentials: "invalid_credentials",
  user_not_found: "user_not_found",
  user_banned: "user_banned",
  session_expired: "session_expired",
  refresh_token_not_found: "session_expired",
  email_not_confirmed: "email_not_confirmed",
  email_address_invalid: "invalid_email",
  validation_failed: "invalid_email",
  over_request_rate_limit: "rate_limited",
  user_already_exists: "conflict",
  email_exists: "conflict",
  weak_password: "invalid_value",
};

/**
 * Supabase 오류를 공통 오류로 바꾼다.
 * @param {unknown} error - Supabase 오류
 * @returns {BackendError}
 */
function toBackendError(error: unknown) {
  if (error instanceof AuthError) {
    return new BackendError(
      (error.code && AUTH_ERROR_CODE_MAP[error.code]) || "unknown",
      error.message,
      error,
    );
  }
  if (
    typeof error === "object" &&
    error &&
    "code" in error &&
    typeof error.code === "string" &&
    DB_ERROR_CODE_MAP[error.code]
  ) {
    const message =
      "message" in error && typeof error.message === "string"
        ? error.message
        : error.code;
    return new BackendError(DB_ERROR_CODE_MAP[error.code], message, error);
  }
  return new BackendError(
    "unknown",
    error instanceof Error ? error.message : String(error),
    error,
  );
}

/** 서버 함수가 돌려주는 공통 오류 코드 (그 밖의 코드는 unknown) */
const FUNCTION_ERROR_CODES = new Set<BackendErrorCode>([
  "invalid_credentials",
  "session_expired",
  "account_locked",
  "forbidden",
  "invalid_value",
  "not_found",
  "conflict",
]);

/**
 * 서버 함수(Edge Function) 실패를 공통 오류로 바꾼다. 응답 본문의 code·남은 시도 횟수를 살린다.
 * @param {unknown} error - functions.invoke 오류
 * @returns {Promise<BackendError>}
 */
async function toFunctionError(error: unknown) {
  if (error instanceof FunctionsHttpError) {
    const body = (await (error.context as Response)
      .clone()
      .json()
      .catch(() => null)) as {
      code?: string;
      message?: string;
      remainingAttempts?: number | null;
    } | null;
    const code =
      body?.code && FUNCTION_ERROR_CODES.has(body.code as BackendErrorCode)
        ? (body.code as BackendErrorCode)
        : "unknown";
    return new BackendError(code, body?.message ?? error.message, error, {
      remainingAttempts: body?.remainingAttempts ?? null,
    });
  }
  return new BackendError(
    "unknown",
    error instanceof Error ? error.message : String(error),
    error,
  );
}

/**
 * 서버 함수가 배포되지 않았는지(404) 본다.
 * @param {unknown} error - functions.invoke 오류
 * @returns {boolean}
 */
function isMissingFunction(error: unknown) {
  return (
    error instanceof FunctionsHttpError &&
    (error.context as Response).status === 404
  );
}

/**
 * Supabase 세션을 공통 세션으로 바꾼다.
 * @param {Session} session - Supabase 세션
 * @returns {AuthSession}
 */
function toAuthSession(session: Session): AuthSession {
  return { user: { id: session.user.id, email: session.user.email ?? null } };
}

/**
 * Supabase 백엔드를 만든다. 스키마·권한(RLS)은 supabase/migrations 참고.
 * 접속 정보가 비어 있어도 import 시점에 죽지 않도록 로컬 기본 주소로 생성한다. (App에서 설정 안내 화면 표시)
 * @param {AppConfig["supabase"]} settings - 접속 정보
 * @returns {Backend}
 */
export function createSupabaseBackend(
  settings: AppConfig["supabase"],
): Backend {
  const url = settings.url || "http://127.0.0.1:54321";
  const key = settings.publishableKey || "missing-publishable-key";
  const client = createClient<Database>(url, key);
  // 회원가입 전용: 가입 직후 생기는 세션을 앱 로그인 상태에 넣지 않는다. (승인 대기 안내를 가입 화면에서 보여준다)
  const signUpClient = createClient<Database>(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      storageKey: "sb-signup",
    },
  });

  /**
   * 서버 함수를 호출한다. 실패하면 공통 오류를 던진다.
   * @template T 응답 타입
   * @param {string} name - 함수 이름
   * @param {object} body - 요청 본문
   * @returns {Promise<T>}
   */
  const invokeFunction = async <T>(name: string, body: object) => {
    const { data, error } = await client.functions.invoke<T>(name, { body });
    if (error) throw await toFunctionError(error);
    return data as T;
  };

  /** 로그인 사용자 id (없으면 session_expired) */
  const requireUserId = async () => {
    const { data } = await client.auth.getSession();
    const id = data.session?.user.id;
    if (!id) throw new BackendError("session_expired", "로그인이 필요합니다.");
    return id;
  };

  return {
    name: "supabase",

    auth: {
      async signInWithPassword({ email, password }) {
        // 로그인 잠금(5회 실패)을 세는 서버 함수를 거친다. (supabase/functions/auth-login)
        const { data: tokens, error: loginError } =
          await client.functions.invoke<{
            access_token: string;
            refresh_token: string;
          }>("auth-login", { body: { email, password } });
        if (loginError && !isMissingFunction(loginError))
          throw await toFunctionError(loginError);
        if (tokens) {
          const { data, error } = await client.auth.setSession(tokens);
          if (error || !data.session)
            throw toBackendError(
              error ?? new Error("세션을 만들지 못했습니다."),
            );
          return toAuthSession(data.session);
        }
        // 서버 함수를 아직 배포하지 않았으면 바로 로그인한다. (잠금 없이)
        console.warn("auth-login 서버 함수가 없어 잠금 없이 로그인합니다.");
        const { data, error } = await client.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw toBackendError(error);
        return toAuthSession(data.session);
      },

      async signOut() {
        const { error } = await client.auth.signOut();
        // 서버 요청이 실패해도 로컬 세션은 지운다.
        if (error) await client.auth.signOut({ scope: "local" });
      },

      onSessionChange(listener) {
        const { data } = client.auth.onAuthStateChange((_event, session) => {
          listener(session ? toAuthSession(session) : null);
        });
        return () => data.subscription.unsubscribe();
      },

      async signUp(input) {
        // 학원 코드는 가입 트리거(handle_new_user)도 검사하지만, 트리거 오류는 구분되지 않아 먼저 확인한다.
        const { data: academy, error: lookupError } = await client.rpc(
          "find_academy_by_code",
          { p_code: input.joinCode },
        );
        if (lookupError) throw toBackendError(lookupError);
        if (!academy)
          throw new BackendError(
            "invalid_join_code",
            "학원 코드를 찾을 수 없습니다.",
          );
        const { error } = await signUpClient.auth.signUp({
          email: input.email,
          password: input.password,
          options: {
            data: {
              name: input.name,
              join_code: input.joinCode,
              signup_type: input.type,
              grade: input.grade,
              phone: input.phone ?? "",
            },
          },
        });
        if (error) throw toBackendError(error);
        await signUpClient.auth.signOut({ scope: "local" });
      },

      async changePassword({ currentPassword, newPassword }) {
        const { data } = await client.auth.getSession();
        const email = data.session?.user.email;
        if (!email)
          throw new BackendError("session_expired", "로그인이 필요합니다.");
        // 현재 비밀번호 확인 (틀리면 invalid_credentials)
        const { error: verifyError } = await client.auth.signInWithPassword({
          email,
          password: currentPassword,
        });
        if (verifyError) throw toBackendError(verifyError);
        const { error } = await client.auth.updateUser({
          password: newPassword,
        });
        if (error) throw toBackendError(error);
        // 임시 비밀번호 계정이면 '첫 로그인 변경 필요'를 끈다.
        const { error: flagError } = await client.rpc(
          "complete_password_change",
        );
        if (flagError) throw toBackendError(flagError);
      },
    },

    profile: {
      async fetchById(userId): Promise<Profile> {
        const { data, error } = await client
          .from("profiles")
          .select(
            "id, role, name, is_admin, academy_id, phone, created_at, must_change_password, locked_at, academy:academies(name), signup:signup_requests!signup_requests_profile_id_fkey(status, reject_reason, academy:academies(name)), roster:students!students_profile_id_fkey(class:classes(name))",
          )
          .eq("id", userId)
          .single();

        if (error) throw toBackendError(error);
        return toProfile(data as unknown as ProfileWithRelations);
      },
    },

    academy: {
      async findByCode(code) {
        const { data, error } = await client.rpc("find_academy_by_code", {
          p_code: code,
        });
        if (error) throw toBackendError(error);
        return data ?? null;
      },

      async listClasses() {
        const { data, error } = await client
          .from("classes")
          .select("id, name, grade")
          .order("name");
        if (error) throw toBackendError(error);
        return data;
      },

      async listStudents() {
        const { data, error } = await client
          .from("students")
          .select(
            "id, name, grade, created_at, class:classes(name), profile:profiles!students_profile_id_fkey(id, email, academy_id, locked_at)",
          )
          .order("created_at", { ascending: false });
        if (error) throw toBackendError(error);
        return (
          data as unknown as {
            id: string;
            name: string;
            grade: string;
            created_at: string;
            class: { name: string } | null;
            profile: {
              id: string;
              email: string | null;
              academy_id: string | null;
              locked_at: string | null;
            } | null;
          }[]
        ).map((row): StudentSummary => {
          let status: StudentSummary["status"] = null;
          if (row.profile)
            status = row.profile.locked_at
              ? "locked"
              : row.profile.academy_id
                ? "active"
                : "pending";
          return {
            id: row.id,
            name: row.name,
            grade: row.grade,
            className: row.class?.name ?? null,
            joinedAt: row.created_at,
            profileId: row.profile?.id ?? null,
            email: row.profile?.email ?? null,
            status,
          };
        });
      },
    },

    // 권한·상태 검사는 DB 함수(approve_signup, reject_signup)가 한다.
    signups: {
      async listPending(type) {
        const { data, error } = await client
          .from("signup_requests")
          .select("id, type, name, grade, email, phone, created_at")
          .eq("status", "pending")
          .eq("type", type)
          .order("created_at");
        if (error) throw toBackendError(error);
        return data.map((row) => ({
          id: row.id,
          type: row.type,
          name: row.name,
          grade: row.grade,
          email: row.email,
          phone: row.phone,
          requestedAt: row.created_at,
        }));
      },

      async approve(id, classId) {
        const { error } = await client.rpc("approve_signup", {
          p_request_id: id,
          p_class_id: classId,
        });
        if (error) throw toBackendError(error);
      },

      async reject(id, reason) {
        const { error } = await client.rpc("reject_signup", {
          p_request_id: id,
          p_reason: reason,
        });
        if (error) throw toBackendError(error);
      },
    },

    // 목록은 RLS(같은 학원 프로필)로 조회, 계정 추가·잠금 해제는 서버 함수(account-admin)가 한다.
    users: {
      async listTeachers() {
        const { data, error } = await client
          .from("profiles")
          .select(
            "id, name, email, role, is_admin, phone, created_at, locked_at, must_change_password",
          )
          .eq("role", "teacher")
          .not("academy_id", "is", null)
          .order("name");
        if (error) throw toBackendError(error);
        return data.map((row) => ({
          id: row.id,
          name: row.name,
          email: row.email,
          role: row.role,
          isAdmin: row.is_admin,
          phone: row.phone,
          status: row.locked_at ? ("locked" as const) : ("active" as const),
          joinedAt: row.created_at,
          mustChangePassword: row.must_change_password,
        }));
      },

      create(input) {
        return invokeFunction<{ tempPassword: string }>("account-admin", {
          action: "create_user",
          input,
        });
      },

      async unlock(profileId) {
        await invokeFunction<null>("account-admin", {
          action: "unlock",
          profileId,
        });
      },

      resetPassword(profileId) {
        return invokeFunction<{ tempPassword: string }>("account-admin", {
          action: "reset_password",
          profileId,
        });
      },
    },

    // 본인 것만 읽고 쓴다. (RLS)
    notifications: {
      async getPrefs() {
        const { data, error } = await client
          .from("notification_preferences")
          .select("*")
          .maybeSingle();
        if (error) throw toBackendError(error);
        return data ? toNotifyPrefs(data) : null;
      },

      async savePrefs(prefs) {
        const profileId = await requireUserId();
        const { error } = await client.from("notification_preferences").upsert(
          {
            profile_id: profileId,
            methods: prefs.methods,
            email: prefs.email || null,
            push_enabled: prefs.pushAllowed,
            sms_phone: prefs.sms.useVerified ? null : prefs.sms.phone,
            kakao_phone: prefs.kakao.useVerified ? null : prefs.kakao.phone,
          },
          { onConflict: "profile_id" },
        );
        if (error) throw toBackendError(error);
      },
    },

    // 시스템 관리자만 조회·변경할 수 있다. (RLS: …_system_settings.sql) 변경 이력은 DB 트리거가 남긴다.
    systemSettings: {
      async listGroups() {
        const { data, error } = await client
          .from("system_setting_groups")
          .select("prop_grp_id, prop_grp_nm, prop_grp_desc")
          .order("prop_grp_id");
        if (error) throw toBackendError(error);
        return data.map((row) => ({
          id: row.prop_grp_id,
          name: row.prop_grp_nm,
          description: row.prop_grp_desc,
        }));
      },

      async createGroup(group) {
        const { error } = await client.from("system_setting_groups").insert({
          prop_grp_id: group.id,
          prop_grp_nm: group.name,
          prop_grp_desc: group.description,
        });
        if (error) throw toBackendError(error);
      },

      async updateGroup(id, patch) {
        const { data, error } = await client
          .from("system_setting_groups")
          .update({ prop_grp_nm: patch.name, prop_grp_desc: patch.description })
          .eq("prop_grp_id", id)
          .select("prop_grp_id");
        if (error) throw toBackendError(error);
        assertAffected(data, `그룹(${id})`);
      },

      async deleteGroup(id) {
        const { data, error } = await client
          .from("system_setting_groups")
          .delete()
          .eq("prop_grp_id", id)
          .select("prop_grp_id");
        if (error) throw toBackendError(error);
        assertAffected(data, `그룹(${id})`);
      },

      async list() {
        const { data, error } = await client
          .from("system_settings")
          .select("*")
          .order("prop_key");
        if (error) throw toBackendError(error);
        return data.map(toSystemSetting);
      },

      async create(input) {
        const { error } = await client.from("system_settings").insert({
          prop_key: input.key,
          prop_grp: input.groupId,
          prop_sub_grp: input.subGroupId,
          ...toEditableColumns(input),
        });
        if (error) throw toBackendError(error);
      },

      async update(key, input) {
        const { data, error } = await client
          .from("system_settings")
          .update(toEditableColumns(input))
          .eq("prop_key", key)
          .select("prop_key");
        if (error) throw toBackendError(error);
        assertAffected(data, `설정(${key})`);
      },

      async updateValues(changes) {
        // 설정마다 한 건씩 수정한다. 실패하면 앞서 저장된 값은 그대로 두고 오류를 던진다.
        for (const change of changes) {
          const { data, error } = await client
            .from("system_settings")
            .update({ prop_val: change.value || null })
            .eq("prop_key", change.key)
            .select("prop_key");
          if (error) throw toBackendError(error);
          assertAffected(data, `설정(${change.key})`);
        }
      },

      async remove(key) {
        const { data, error } = await client
          .from("system_settings")
          .delete()
          .eq("prop_key", key)
          .select("prop_key");
        if (error) throw toBackendError(error);
        assertAffected(data, `설정(${key})`);
      },

      async listHistories(query) {
        let request = client
          .from("system_setting_histories")
          .select("*", { count: "exact" })
          .order("reg_dt", { ascending: false });
        if (query.date) {
          // reg_dt는 시간대 없는 UTC 시각이므로 끝의 Z를 떼고 비교한다.
          const { from, to } = kstDayRange(query.date);
          request = request
            .gte("reg_dt", from.replace("Z", ""))
            .lt("reg_dt", to.replace("Z", ""));
        }
        if (query.groupId) request = request.eq("sys_group_id", query.groupId);
        if (query.key.trim())
          request = request.ilike("prop_key", `%${query.key.trim()}%`);

        const start = (query.page - 1) * query.pageSize;
        const { data, error, count } = await request.range(
          start,
          start + query.pageSize - 1,
        );
        if (error) throw toBackendError(error);
        const items: SystemSettingHistory[] = data.map((row) => ({
          id: row.hist_id,
          key: row.prop_key,
          name: row.prop_name,
          groupId: row.sys_group_id,
          groupName: row.sys_group_name,
          action: row.prop_action ?? "U",
          prevValue: row.prev_value,
          nowValue: row.now_value,
          // timestamp(시간대 없음) 컬럼이므로 UTC로 해석한다.
          changedAt: row.reg_dt ? `${row.reg_dt.replace(" ", "T")}Z` : null,
          changedBy: row.reg_name,
        }));
        return { items, total: count ?? items.length };
      },
    },

    // 저장·출제·채점 제외·복사는 DB 함수가 권한·잠금을 검사한다. 조회는 RLS(학생은 출제한 것만), 삭제는 잠금 트리거.
    examSheets: {
      async list(type) {
        const { data, error } = await client
          .from("answer_sheets")
          .select(SHEET_COLUMNS)
          .eq("type", type)
          .order("updated_at", { ascending: false });
        if (error) throw toBackendError(error);
        return data.map(toSheetSummary);
      },

      async get(id) {
        const { data, error } = await client
          .from("answer_sheets")
          .select(
            `${SHEET_COLUMNS}, items:answer_items(question_no, question, points, accepted_answers, choices, correct_choices, region, voided)`,
          )
          .eq("id", id)
          .single();
        if (error) throw toBackendError(error);
        return {
          ...toSheetSummary(data),
          items: data.items
            .map(toSheetItem)
            .sort((a, b) => a.questionNo - b.questionNo),
        };
      },

      async save(input) {
        const { data, error } = await client.rpc("save_answer_sheet", {
          p_id: input.id,
          p_sheet: {
            type: input.type,
            title: input.title,
            category: input.category,
            subject: input.subject,
            choiceCount: input.choiceCount,
            judgeRule: input.judgeRule,
          },
          p_items: input.items,
        });
        if (error) throw toBackendError(error);
        return data;
      },

      async publish(id) {
        const { error } = await client.rpc("publish_answer_sheet", {
          p_id: id,
        });
        if (error) throw toBackendError(error);
      },

      async voidItem(id, questionNo) {
        const { error } = await client.rpc("void_answer_item", {
          p_sheet_id: id,
          p_question_no: questionNo,
        });
        if (error) throw toBackendError(error);
      },

      async copy(id) {
        const { data, error } = await client.rpc("copy_answer_sheet", {
          p_id: id,
        });
        if (error) throw toBackendError(error);
        return data;
      },

      async remove(id) {
        const { data, error } = await client
          .from("answer_sheets")
          .delete()
          .eq("id", id)
          .select("id");
        if (error) throw toBackendError(error);
        assertAffected(data, "시험지");
      },
    },
  };
}
