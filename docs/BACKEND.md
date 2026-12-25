# 백엔드 추상화

프론트엔드는 특정 백엔드에 묶이지 않는다. `public/config.js`의 `backend` 값에 따라 구현체가 정해진다.

| `backend` | 구현체 | 용도 |
| --- | --- | --- |
| `supabase` (기본) | `src/lib/backend/supabase` | Supabase Auth + Postgres (스키마·RLS: `supabase/migrations`) |
| `spring` | `src/lib/backend/spring` | Spring Boot REST API (아래 계약 구현 필요) |
| `mock` | `src/lib/backend/mock` | 백엔드 없이 데모 계정으로 화면 확인 |

## 계층 구조

```
화면 (pages, components)
  └─ TanStack Query 훅 (hooks/queries, hooks/mutations)   ← 캐싱·로딩·오류 상태
       └─ api/*                                           ← 백엔드 호출 진입점
            └─ backend (src/lib/backend)                  ← Backend 인터페이스 구현체
                 ├─ supabase
                 ├─ spring
                 └─ mock
```

- 화면·훅·스토어는 `src/lib/backend/types.ts`의 도메인 타입(`AuthSession`, `Profile`)과 공통 오류(`BackendError`)만 사용한다.
- 백엔드를 바꿔도 TanStack Query 훅과 캐시 키(`QUERY_KEYS`)는 그대로다.
- 새 기능(예: 시험지, 채점)을 추가할 때는 `types.ts`의 `Backend` 인터페이스에 기능을 추가하고, 모든 구현체에 구현한다.

## 설정 (`public/config.js`)

```js
const config = {
  backend: "supabase", // "supabase" | "spring" | "mock"
  supabase: { url: "", publishableKey: "" },
  spring: { baseUrl: "" },
};
```

- 일반 `<script>`로 앱보다 먼저 로드된다. 최상위 `const` 선언은 전역 바인딩이 되므로 앱에서 `config`로 읽는다. (`src/lib/app-config.ts`)
- 백엔드 선택은 `config.js`의 `backend`에서만 한다. 접속 정보 중 비워 둔 값은 `.env`(`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SPRING_API_URL`)를 사용한다.
- 배포 후 이 파일만 바꾸면 다시 빌드하지 않고 백엔드를 전환할 수 있다. (Vercel은 `no-cache` 헤더 적용)
- 브라우저에 공개되는 파일이므로 **공개 가능한 값만** 넣는다.
- **보안 헤더(CSP)**: `vercel.json`이 스크립트는 이 사이트 파일만 실행하고, 통신은 이 사이트와 `*.supabase.co`로만 하도록 막는다.
  (끼워 넣은 스크립트가 로그인 토큰을 훔쳐 가지 못하게 함, 프로토타입 `/prototype`은 제외)
  Spring 백엔드를 쓰면 `Content-Security-Policy`의 `connect-src`에 API 주소(예: `https://api.example.com`)를 추가해야 한다.
  외부 글꼴·이미지·스크립트를 새로 쓰면 해당 항목(`font-src`·`img-src`·`script-src`)에도 추가한다.

## 계정 설정 (Supabase)

- 이메일 확인 메일을 끈다: Supabase 대시보드 → Authentication → Sign In / Providers → Email → `Confirm email` 해제. (선생님 승인으로 대신한다)
- 학원 코드를 지정한다: `update public.academies set join_code = 'RAON' where id = '<학원 id>';` (영문 대문자·숫자 3~20자)
- 관리자를 지정한다: `update public.profiles set is_admin = true where id = '<사용자 id>';`
- 서버 함수를 배포한다. (계정 직접 추가·잠금 해제, 로그인 잠금)
  - `npx supabase functions deploy account-admin`
  - `npx supabase functions deploy auth-login --no-verify-jwt` (로그인 전에 호출하므로 토큰 검사를 끈다)
  - `auth-login`을 배포하지 않으면 프론트는 잠금 없이 바로 로그인한다. (콘솔 경고)
- 로그인 잠금 한계: Supabase 인증 주소를 직접 호출하면 `auth-login`을 건너뛸 수 있다. 잠긴 계정은 DB 권한 규칙(`current_academy_id`)으로 학원 데이터가 보이지 않는다. 인증 단계에서 완전히 막으려면 유료 요금제의 Auth Hook이나 Spring 서버가 필요하다.

## Spring REST API 계약

공통 규칙:

- JSON 본문, 필드명은 camelCase
- 인증이 필요한 요청은 `Authorization: Bearer <accessToken>` 헤더 사용 (인증·인가 모두 JWT, 아래 [JWT 토큰](#jwt-토큰))
- 실패 시 HTTP 상태 코드와 함께 `{ "code": "<공통 오류 코드>", "message": "..." }` 본문 권장
  - 공통 오류 코드: `invalid_credentials`, `user_not_found`, `user_banned`, `session_expired`, `email_not_confirmed`, `invalid_email`, `rate_limited`, `not_found`, `forbidden`, `invalid_value`, `conflict`, `in_use`, `invalid_join_code`, `account_locked`
  - `code`가 없으면 상태 코드로 판단: 401 → `session_expired`(로그인 요청에서는 `invalid_credentials`), 403 → `user_banned`(시스템 설정 요청에서는 `forbidden`), 404 → `not_found`, 409 → `conflict`, 423 → `account_locked`, 429 → `rate_limited`
- 인증된 요청에서 401을 받으면 프론트는 리프레시 토큰으로 새 토큰을 받아 **한 번만** 다시 보낸다. 새 토큰을 못 받으면(리프레시 토큰 401·423) 로그아웃 상태로 전환한다.
- 액세스 토큰 만료가 30초 안으로 남았으면 프론트가 요청 전에 미리 새 토큰을 받는다. 동시에 여러 요청이 만료돼도 갱신 요청은 한 번만 보낸다.

| 메서드 | 경로 | 요청 | 성공 응답 |
| --- | --- | --- | --- |
| `POST` | `/api/auth/login` | `{ "email": "...", "password": "..." }` | `200` `TokenResponse` (비밀번호가 틀리면 `401 { "code": "invalid_credentials", "remainingAttempts": 3 }`, 5회 연속 실패·잠긴 계정은 `423 { "code": "account_locked" }`, 관리자는 잠그지 않으며 `remainingAttempts`는 null) |
| `POST` | `/api/auth/refresh` | `{ "refreshToken": "..." }` (로그인 불필요) | `200` `TokenResponse` (새 리프레시 토큰으로 교체, 만료·폐기·재사용이면 `401`, 잠긴 계정은 `423 { "code": "account_locked" }`) |
| `POST` | `/api/auth/logout` | `{ "refreshToken": "..." }` (헤더에 토큰) | `204` (리프레시 토큰 폐기) |
| `GET` | `/api/profiles/{userId}` | (헤더에 토큰) | `200` `Profile` (아래) |
| `POST` | `/api/auth/signup` | `{ "type": "student" \| "teacher", "joinCode", "name", "grade", "email", "password", "phone" \| null }` | `204` (학원 코드가 틀리면 `400 { "code": "invalid_join_code" }`, 이미 가입한 이메일이면 `409 { "code": "conflict" }`) |
| `POST` | `/api/auth/password` | `{ "currentPassword", "newPassword" }` | `204` (현재 비밀번호가 틀리면 `401 { "code": "invalid_credentials" }`, 성공하면 `mustChangePassword`를 false로) |
| `GET` | `/api/academies/lookup?code=RAON` | (로그인 불필요) | `200` `{ "name": "라온 학원" }` (없으면 `404`) |
| `GET` | `/api/classes` | (헤더에 토큰) | `200` `[{ "id", "name", "grade" }]` (소속 학원, 이름 순) |
| `GET` | `/api/students` | (선생님) | `200` `[{ "id", "name", "grade", "className", "joinedAt": ISO }]` (소속 학원, 최근 등록 순) |
| `GET` | `/api/signup-requests?type=student` | (학생 신청: 선생님 / 선생님 신청: 관리자) | `200` `[{ "id", "type", "name", "grade", "email", "phone", "requestedAt": ISO }]` (대기 중, 오래된 순) |
| `POST` | `/api/signup-requests/{id}/approve` | `{ "classId": "..." \| null }` | `204` (학생은 클래스 필수 `400 invalid_value`, 이미 처리됨 `409 conflict`, 권한 없음 `403 forbidden`) |
| `POST` | `/api/signup-requests/{id}/reject` | `{ "reason": "..." }` | `204` (사유 필수 `400 invalid_value`) |
| `GET` | `/api/users?role=teacher` | (관리자) | `200` `[{ "id", "name", "email", "role", "isAdmin", "phone", "status", "joinedAt": ISO, "mustChangePassword" }]` (소속 학원, 이름 순) |
| `POST` | `/api/users` | `{ "role", "name", "email", "grade", "classId", "phone" }` | `200` `{ "tempPassword": "..." }` (관리자: 선생님·학생, 선생님: 학생. 학생은 학년·클래스 필수, 이미 가입한 이메일 `409 conflict`) |
| `POST` | `/api/users/{id}/unlock` | | `204` (학생: 같은 학원 선생님·관리자, 선생님: 관리자) |
| `POST` | `/api/users/{id}/reset-password` | | `200` `{ "tempPassword": "..." }` 비밀번호 찾기: 새 임시 비밀번호(응답에서만 한 번), 잠금 해제, `mustChangePassword: true` (권한은 unlock과 같음, 본인 계정 `403 forbidden`) |
| `GET` | `/api/me/notification-preferences` | (본인) | `200` `NotifyPrefs` / 저장한 적 없으면 `204` |
| `PUT` | `/api/me/notification-preferences` | `NotifyPrefs` | `204` |
| `GET` | `/api/answer-sheets?type=subjective` | (소속 학원, 학생은 출제한 것만) | `200` `[ExamSheetSummary]` (최근 수정 순) |
| `GET` | `/api/answer-sheets/{id}` | (선생님) | `200` `ExamSheetDetail` (없으면 `404`) |
| `POST` | `/api/answer-sheets` | `ExamSheetInput`에서 `id` 제외 | `200` `{ "id": "..." }` (새 양식은 작성 중, 이름 없음·보기 수 오류 `400 invalid_value`) |
| `PUT` | `/api/answer-sheets/{id}` | `ExamSheetInput`에서 `id` 제외 (`type`은 무시) | `200` `{ "id": "..." }` (출제한 양식이면 `409 conflict`) |
| `POST` | `/api/answer-sheets/{id}/publish` | | `204` (이미 출제·문항 없음·빈 질문·정답이 있으면 `409 { "code": "conflict", "message": "2번 문항 기준 답안을 입력해주세요." }`) |
| `POST` | `/api/answer-sheets/{id}/items/{questionNo}/void` | | `204` 채점 제외 (출제한 양식만·한 번만 `409 conflict`, 없는 문항 `404`) |
| `POST` | `/api/answer-sheets/{id}/copy` | | `200` `{ "id": "..." }` 복사본(작성 중) |
| `DELETE` | `/api/answer-sheets/{id}` | | `204` (출제한 양식 `409 conflict`) |
| `GET` | `/api/system-settings/groups` | (시스템 관리자만) | `200` `[{ "id": "WM.MAIL_BATCH", "name", "description" }]` (코드 순) |
| `POST` | `/api/system-settings/groups` | `{ "id": "WM.OCR", "name", "description" }` | `204` (상위 그룹이 없으면 `409 { "code": "in_use" }`) |
| `PATCH` | `/api/system-settings/groups/{id}` | `{ "name", "description" }` | `204` |
| `DELETE` | `/api/system-settings/groups/{id}` | | `204` (하위 그룹·설정이 남아 있으면 `409 { "code": "in_use" }`) |
| `GET` | `/api/system-settings` | (시스템 관리자만) | `200` `[SystemSetting]` (키 순) |
| `POST` | `/api/system-settings` | `SystemSetting`에서 `id` 제외 | `204` (중복 키면 `409 { "code": "conflict" }`) |
| `PUT` | `/api/system-settings/{key}` | `{ "name", "description", "type", "value", "options", "access" }` | `204` |
| `PATCH` | `/api/system-settings` | `{ "changes": [{ "key": "WM.MAIL_BATCH.ENABLED", "value": "true" }] }` | `204` |
| `DELETE` | `/api/system-settings/{key}` | | `204` |
| `GET` | `/api/system-settings/histories?date=2026-11-14&groupId=WM&key=MAIL&page=1&size=10` | (시스템 관리자만, 조건은 모두 선택) | `200` `{ "items": [SystemSettingHistory], "total": 2 }` (최신순) |

- `TokenResponse` = `{ "accessToken": "<JWT>", "refreshToken": "...", "expiresIn": 900, "user": { "id", "email" } }` (`expiresIn`: 액세스 토큰 유효 시간, 초)
- `SystemSetting` = `{ "id", "key": "WM.MAIL_BATCH.ENABLED", "groupId": "WM", "subGroupId": "WM.MAIL_BATCH" | null, "name", "description", "type": "STR" | "NUM" | "BOOL" | "RADIO" | "SEL" | "CHECK", "value", "options": ["DAILY", "WEEKLY"] | null, "access": "R" | "W" | "H" }`
- `SystemSettingHistory` = `{ "id", "key", "name", "groupId", "groupName", "action": "I" | "U" | "D", "prevValue", "nowValue", "changedAt": ISO, "changedBy" }`
- `Profile` = `{ "id", "role": "teacher" | "student", "name", "academyId", "academyName", "isAdmin", "phone", "joinedAt": ISO, "className", "status": "active" | "pending" | "rejected" | "locked", "rejectReason", "requestedAcademyName", "mustChangePassword" }`
- `ExamSheetSummary` = `{ "id", "type": "subjective" | "objective", "title", "category", "subject", "status": "draft" | "published", "questionCount", "choiceCount": 4 | 5 | null, "judgeRule": "general" | "english" | "math" | "science", "updatedAt": ISO, "publishedAt": ISO | null }`
- `ExamSheetDetail` = `ExamSheetSummary` + `{ "items": [ExamSheetItem] }`, `ExamSheetItem` = `{ "questionNo", "question", "points", "acceptedAnswers": ["산화", "산화 반응"], "choices": [], "correctChoices": [0, 2], "region": { "x", "y", "w", "h" } | null, "voided" }`
  - 주관식: `acceptedAnswers[0]`이 기준 정답, 나머지는 허용 표기. 객관식: `choices`(양식 보기 수만큼)와 `correctChoices`(0부터, 여러 개 가능)
- `ExamSheetInput` = `{ "id" | null, "type", "title", "category", "subject", "choiceCount", "judgeRule", "items": [ExamSheetItem에서 questionNo·voided 제외] }` (문항 번호는 순서대로 1부터)
- `NotifyPrefs` = `{ "methods": ["email" | "push" | "sms" | "kakao"], "email", "pushAllowed", "sms": { "useVerified", "phone" }, "kakao": { "useVerified", "phone" } }` (`useVerified`가 true면 프로필 휴대폰으로 받는다)
- `isAdmin`: 관리자 여부(소속 학원의 선생님 가입 승인·계정 관리, 시스템 설정 관리). 학원 권한 `role`과 별개다.
- 계정 규칙 (`supabase/migrations/20261124000000_signup_requests.sql`과 같다, 설계: `docs/superpowers/specs/2026-11-24-account-signup-design.md`)
  - 회원가입은 계정을 만들고 승인 대기 상태로 둔다. 승인 전에는 소속 학원이 없어 학원 데이터에 접근할 수 없다. 본인인증은 하지 않는다.
  - 가입 화면의 `type`(선생님)은 신청 내용일 뿐이고, 권한은 승인할 때 부여한다.
  - 학생 신청은 같은 학원 선생님·관리자, 선생님 신청은 같은 학원 관리자만 승인·거절한다. 학생 승인은 클래스를 배정해 학생 명부에 추가한다.
  - `status`: 잠금(`locked`) → 학원 없음(신청이 거절이면 `rejected`, 아니면 `pending`) → `active` 순으로 정한다.
  - 직접 추가한 계정은 임시 비밀번호(12자, 영문·숫자)로 만들고 `mustChangePassword`가 true다. 비밀번호를 바꾸면 false가 된다. (`POST /api/auth/password`)
  - 비밀번호를 5회 연속 틀리면 잠근다(관리자 제외). 로그인에 성공하면 실패 횟수를 초기화한다. 규칙: `supabase/functions/_shared/account-rules.ts`
- 시험지 양식 규칙 (`supabase/migrations/20261205000000_answer_sheet_publish.sql`과 같다, 설계: `docs/superpowers/specs/2026-12-05-exam-sheet-design.md`, 규칙 코드: `supabase/functions/_shared/sheet-rules.ts`)
  - 작성 중(`draft`)은 선생님이 언제든 저장한다. 빈 질문·정답도 저장할 수 있다. 학생에게 보이지 않는다.
  - 출제(`published`)하면 학생에게 보이고 업로드(채점 작업)할 수 있다. 이후 양식·문항 수정과 삭제는 막고, 작성 중으로 되돌릴 수 없다. 고치려면 복사한다.
  - 출제 조건: 문항 1개 이상, 모든 문항의 질문과 정답(주관식 기준 정답, 객관식 모든 보기와 정답 1개 이상)
  - 채점 제외: 출제한 양식에서 문항별로 한 번. 모두 정답 처리하고, 이미 점수가 난 채점 작업 점수를 다시 계산한다. (검토가 더 필요 없으므로 그 문항의 검토 표시도 끈다)
  - 점수 = 맞은 문항 배점 합 ÷ 전체 배점 합 × 100 (소수 둘째 자리 반올림). 맞음 = 채점 제외이거나, 선생님 검토 결과(없으면 자동 채점)가 정답
  - 판정 규칙(`judgeRule`): 주관식 답을 비교하는 과목별 규칙. `general` 일반(국어·사회 등) / `english` 영어 / `math` 수학 / `science` 과학(화학식·반응식). 과목으로 자동 선택하고 선생님이 바꿀 수 있으며, 출제 후에는 고칠 수 없다. 객관식은 `general`. (`supabase/migrations/20261207000000_answer_sheet_judge_rule.sql`, 규칙 코드 `supabase/functions/_shared/answer-judge.ts`)
  - 채점 작업은 출제한 양식에만 만든다. 채점 이력이 있는 양식은 삭제할 수 없다. (`409 in_use`)
- 시스템 설정 규칙 (DELMA 시스템 설정 화면·`supabase/migrations/20261114000200_system_settings.sql`과 같다)
  - 그룹 코드는 영문 대문자 점 표기 계층 (`WM` → `WM.MAIL_BATCH`). 최상위 그룹은 화면 탭, 하위 그룹은 구역이다. 하위 그룹은 상위 그룹이 있어야 만들 수 있다.
  - 키 = 소속 그룹 코드 + `.` + 이름(영문 대문자). `groupId`는 최상위 그룹, `subGroupId`는 소속 하위 그룹(최상위 바로 아래면 null). 키·그룹은 만든 뒤 바꿀 수 없다.
  - 값 유형이 입력 모양을 정한다. 목록과 추가·수정 창이 같은 모양으로 그린다. 빈 값은 허용한다.

    | `type` | 화면 표시명 | 입력 모양 | `options` | `value` |
    | --- | --- | --- | --- | --- |
    | `STR` | String | 텍스트 입력 | null | 입력 그대로 |
    | `TEXT` | Textarea | 여러 줄 글 입력 | null | 입력 그대로 (줄바꿈 포함) |
    | `NUM` | Number | 숫자 입력 | null | 숫자 (`0.85`) |
    | `BOOL` | Boolean | 토글 스위치 | null (선택지 없음) | `true` / `false` |
    | `RADIO` | Radio | 라디오 묶음 | 1개 이상 필수 | 선택지 중 하나 |
    | `SEL` | Select | 선택 상자 | 1개 이상 필수 | 선택지 중 하나 |
    | `CHECK` | Checkbox | 체크박스 묶음 | 1개 이상 필수 | 고른 값을 쉼표로 이음 (`A,C`) |
    | `CHIPS` | Chips | 칩 목록 (엔터로 하나씩 추가, ×로 삭제, 목록에서도 입력) | null | 칩을 줄바꿈으로 이음 (`apple\nice cream, cone`), 빈 칩·같은 칩 불가 |

  - 선택지에는 쉼표를 쓸 수 없고 중복될 수 없다.
  - `TEXT`·`CHIPS`는 서로 다른 유형이다. `TEXT`는 여러 줄 글 하나, `CHIPS`는 필터링 등 다른 기능의 설정값으로 쓰는 값 목록이다. 유형 코드는 5자까지(`prop_type varchar(5)`)라 Textarea는 `TEXT`로 저장한다. (`supabase/migrations/20261207000100_system_setting_text_types.sql`)
  - `access`: `R` 열람만 가능(값 수정 불가) / `W` 수정 가능 / `H` 항목 숨김(목록에 안 보임)
  - 관리자가 아니면 `403 { "code": "forbidden" }`, 규칙 위반은 `400 { "code": "invalid_value" }`. `PATCH /api/system-settings`는 한꺼번에 반영하거나 모두 거부한다.
  - 값이 바뀌거나 설정이 추가·삭제되면 변경 이력을 남긴다. 이력의 `groupId`는 최상위 그룹이고, `date`는 한국 시간 날짜로 검색한다.
  - 테이블은 DELMA Factory 시스템 속성 설계(`delma_sys_prop`, `_grp`, `_hist`)를 따른다. `options`는 `prop_spr_type`(구분자 `,`) + `prop_spr_val`(선택지 전체), `access`는 `prop_usr_rgh`에 저장한다. (`supabase/migrations/20261115000000_system_setting_types.sql`)
- 브라우저에서 다른 도메인의 API를 호출하므로 Spring에 CORS 설정(프론트 도메인 허용, `Authorization` 헤더 허용)이 필요하다.
- 학원 단위 데이터 격리와 권한 검사(학생은 정답 비공개 등)는 Supabase RLS와 같은 규칙을 서버에서 구현한다. (`supabase/migrations/20261027000100_rls_policies.sql` 참고)
- 채점 결과 메일 발송은 서버 예약 작업이라 이 계약 밖이다. Spring으로 운영하면 스케줄러가 시스템 설정(`WM.MAIL_BATCH.*`)을 읽어 같은 규칙으로 구현한다. (docs/MONTHLY_REPORT.md)

### JWT 토큰

Spring으로 전환하면 인증·인가를 모두 Spring이 발급한 JWT로 처리한다. (Supabase와 섞지 않는다. Supabase로 운영할 때는 Supabase Auth의 JWT를 그대로 쓴다)

- **액세스 토큰**: 서버가 서명한 JWT, 유효 시간 15분 권장 (`expiresIn`으로 알려준다)
  - 클레임

    | 클레임 | 값 | 쓰임 |
    | --- | --- | --- |
    | `sub` | 사용자 id | 본인 확인 |
    | `role` | `"teacher"` \| `"student"` | 학원 권한 |
    | `academyId` | 소속 학원 id, 승인 전이면 null | 학원 단위 데이터 격리 |
    | `admin` | true / false | 관리자 (선생님 가입 승인·계정 관리·시스템 설정) |
    | `exp`, `iat` | 만료·발급 시각 | |

  - 서버는 Spring Security(리소스 서버)로 서명·만료를 검사하고, 위 클레임으로 인가한다. (`@PreAuthorize("hasRole('TEACHER')")`, 조회 조건에 `academyId`)
  - 프론트는 서명을 검사하지 않고 클레임을 읽기만 한다. 권한 판단은 서버가 한다.
- **리프레시 토큰**: 무작위 문자열(JWT 아님), 유효 시간 14일 권장
  - DB에는 해시로 저장하고, 쓸 때마다 새 것으로 바꾼다(회전). 이미 쓴 토큰이 다시 오면 탈취로 보고 그 사용자의 리프레시 토큰을 모두 폐기한 뒤 `401`
  - 로그아웃·비밀번호 변경·계정 잠금 때 폐기한다.
  - 갱신할 때 DB에서 권한(`role`, `academyId`, `admin`)과 잠금 여부를 다시 읽어 새 액세스 토큰에 넣는다. 잠긴 계정이면 `423 account_locked`
- **권한 변경 반영**: 클레임은 토큰을 새로 받을 때까지 그대로다.
  - 프론트는 프로필(`GET /api/profiles/{id}`, DB 기준)의 `role`·`academyId`·`isAdmin`이 토큰 클레임과 다르면 바로 새 토큰을 받는다. (가입 승인 직후 등)
  - 잠금은 리프레시 토큰 폐기로 늦어도 액세스 토큰 유효 시간(15분) 안에 막힌다. 바로 막아야 하면 요청마다 잠금 여부를 확인한다(캐시 권장).
- 프론트 저장: `localStorage`의 `spring-auth`에 액세스·리프레시 토큰과 만료 시각을 둔다. 다른 탭에서 갱신·로그아웃하면 따라간다. (구현: `src/lib/backend/spring/index.ts`)
