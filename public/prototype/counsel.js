/**
 * 쪽지시험 프로토타입 — 상담·피드백·클래스 일정 화면 (화면 기획용, 정책은 아직 확정 전)
 * - 그룹 관리: 클래스 / 카테고리 / 선생님 일정 탭
 * - 학생 관리 › 상세 보기: 채점 이력, 년도·학기·클래스 필터, 점수 추이, 학기별 피드백
 * - 채점 모달: 시험별 선생님 피드백 (선택)
 * - 학생 채점 결과: 선생님 피드백 보기, 피드백 요청, 면담 신청
 * - 선생님 상담 요청 / 학생 내 상담
 * app.js의 전역(records, templates, myPapers, showPage, openExamDetail, ensureGrading, escapeHtml)을 쓴다.
 */

/* ───────── 기본 값 · 도우미 ───────── */

/** 선생님 모드 로그인 선생님 / 학생 모드 로그인 학생 (데모) */
const CS_ME_TEACHER = "전선생";
const CS_ME_STUDENT = "유재혁";
const CS_TEACHERS = ["전선생", "이선생", "박선생"];
const CS_DAYS = ["일", "월", "화", "수", "목", "금", "토"];
/** 면담 시간 단위 (분) */
const CS_SLOT_STEP = 30;
/** 면담을 고를 수 있는 기간 (오늘부터 N일) */
const CS_BOOKING_DAYS = 14;

/**
 * 날짜를 YYYY-MM-DD로
 * @param {Date} date - 날짜
 * @returns {string}
 */
function csIso(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
/**
 * 오늘에서 N일 뒤
 * @param {number} days - 더할 일수
 * @returns {Date}
 */
function csDaysFromToday(days) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date;
}
/**
 * "HH:MM" → 분
 * @param {string} time - 시각
 * @returns {number}
 */
function csToMin(time) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}
/**
 * 분 → "HH:MM"
 * @param {number} minutes - 분
 * @returns {string}
 */
function csToTime(minutes) {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}
/**
 * 날짜를 "12.16 (수)"처럼 보여준다.
 * @param {string} iso - YYYY-MM-DD
 * @returns {string}
 */
function csDateLabel(iso) {
  const date = new Date(`${iso}T00:00:00`);
  return `${String(date.getMonth() + 1).padStart(2, "0")}.${String(date.getDate()).padStart(2, "0")} (${CS_DAYS[date.getDay()]})`;
}
/**
 * 날짜가 속한 학기 키 (3~8월 1학기, 9~2월 2학기) — 학기 기준은 정책 확정 전 임시
 * @param {string} iso - YYYY-MM-DD
 * @returns {string} 예: "2026-1"
 */
function csTermOf(iso) {
  const [year, month] = iso.split("-").map(Number);
  if (month >= 3 && month <= 8) return `${year}-1`;
  return month >= 9 ? `${year}-2` : `${year - 1}-2`;
}
/**
 * 학기 키 → "2026년 1학기"
 * @param {string} term - 학기 키
 * @returns {string}
 */
function csTermLabel(term) {
  const [year, no] = term.split("-");
  return `${year}년 ${no}학기`;
}
/**
 * 채점 기록 키 (채점일 + 학생)
 * @param {{date: string, student: string}} record - 채점 기록
 * @returns {string}
 */
function csRecordKey(record) {
  return `${record.date}-${record.student}`;
}
/**
 * 두 시간 구간이 겹치는지
 * @param {number} aStart - 시작(분)
 * @param {number} aEnd - 끝(분)
 * @param {number} bStart - 시작(분)
 * @param {number} bEnd - 끝(분)
 * @returns {boolean}
 */
function csOverlaps(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd;
}
const csEsc = (text) => escapeHtml(String(text ?? ""));

Object.assign(pageTitles, { counsel: "상담 요청", "my-counsel": "내 상담" });
Object.assign(pageSubtitles, {
  counsel: "학생이 채점 결과에서 보낸 피드백 요청과 면담 신청을 확인합니다.",
  "my-counsel": "선생님 피드백과 내가 보낸 피드백 요청·면담 신청을 확인합니다.",
  categories: "클래스와 수업 시간표, 시험 카테고리, 선생님 출강 일정을 관리합니다.",
});

/* ───────── 데모 데이터 ───────── */

/** 클래스 (년도·학기·학년·담당 선생님·수업 시간표·학생) */
const csClasses = [
  { id: 1, name: "고2 과학", year: 2026, term: 2, grade: "고2", teacher: "전선생", times: [{ day: 1, start: "18:00", end: "19:30" }, { day: 3, start: "18:00", end: "19:30" }], students: ["유재혁", "허재녕"] },
  { id: 2, name: "중3 수학 심화", year: 2026, term: 2, grade: "중3", teacher: "이선생", times: [{ day: 2, start: "17:00", end: "18:30" }, { day: 4, start: "17:00", end: "18:30" }], students: ["박지효", "황진미"] },
  { id: 3, name: "고1 영어 A", year: 2026, term: 2, grade: "고1", teacher: "박선생", times: [{ day: 5, start: "16:00", end: "17:30" }], students: ["김의수"] },
  { id: 4, name: "고1 과학", year: 2026, term: 2, grade: "고1", teacher: "전선생", times: [{ day: 5, start: "15:00", end: "16:30" }], students: [] },
  { id: 5, name: "고2 과학", year: 2026, term: 1, grade: "고2", teacher: "전선생", times: [{ day: 2, start: "18:00", end: "19:30" }], students: ["유재혁", "허재녕"] },
];
/** 선생님 출강 일정(요일별 시간)·휴무일 */
const csSchedules = {
  전선생: { days: { 1: { start: "14:00", end: "21:00" }, 3: { start: "14:00", end: "21:00" }, 5: { start: "13:00", end: "19:00" } }, holidays: [] },
  이선생: { days: { 2: { start: "14:00", end: "21:00" }, 4: { start: "14:00", end: "21:00" } }, holidays: [] },
  박선생: { days: { 5: { start: "13:00", end: "20:00" }, 6: { start: "10:00", end: "15:00" } }, holidays: [] },
};
/** 상담 데이터: 시험별 피드백, 학기별 피드백, 피드백 요청, 면담 신청 */
const csStore = { examFeedback: {}, termFeedback: {}, feedbackRequests: [], meetings: [], seq: 100 };
/** 화면 상태 */
const csView = { groupTab: "classes", classYear: "2026", classTerm: "2", scheduleTeacher: CS_ME_TEACHER, teacherTab: "feedback", detail: null, booking: null, request: null, propose: null };

/**
 * 학생의 담당 선생님 (지금 학기 클래스 기준)
 * @param {string} student - 학생 이름
 * @returns {string}
 */
function csTeacherOf(student) {
  return csClasses.find((item) => item.year === 2026 && item.term === 2 && item.students.includes(student))?.teacher ?? CS_ME_TEACHER;
}

/**
 * 선생님의 하루 면담 가능 구간 (출강 시간 − 수업 시간, 휴무일이면 없음)
 * @param {string} teacher - 선생님
 * @param {string} iso - YYYY-MM-DD
 * @returns {Array<[number, number]>} 분 단위 [시작, 끝]
 */
function csFreeWindows(teacher, iso) {
  const schedule = csSchedules[teacher];
  if (!schedule || schedule.holidays.includes(iso)) return [];
  const day = new Date(`${iso}T00:00:00`).getDay();
  const work = schedule.days[day];
  if (!work) return [];
  const term = csTermOf(iso).split("-");
  const busy = csClasses
    .filter((item) => item.teacher === teacher && String(item.year) === term[0] && String(item.term) === term[1])
    .flatMap((item) => item.times.filter((time) => time.day === day))
    .map((time) => [csToMin(time.start), csToMin(time.end)])
    .sort((a, b) => a[0] - b[0]);
  const windows = [];
  let cursor = csToMin(work.start);
  const end = csToMin(work.end);
  busy.forEach(([start, finish]) => {
    if (start > cursor) windows.push([cursor, Math.min(start, end)]);
    cursor = Math.max(cursor, finish);
  });
  if (cursor < end) windows.push([cursor, end]);
  return windows.filter(([a, b]) => b > a);
}
/**
 * 면담 시작 가능 시각 (길이만큼 빈 시간이 이어지고, 확정된 면담과 안 겹치는 시각)
 * @param {string} teacher - 선생님
 * @param {string} iso - YYYY-MM-DD
 * @param {number} length - 면담 길이(분)
 * @returns {number[]} 시작 시각(분)
 */
function csSlotStarts(teacher, iso, length) {
  const confirmed = csStore.meetings.filter((m) => m.teacher === teacher && m.status === "confirmed" && m.date === iso);
  return csFreeWindows(teacher, iso).flatMap(([start, end]) => {
    const starts = [];
    for (let at = start; at + length <= end; at += CS_SLOT_STEP) {
      if (!confirmed.some((m) => csOverlaps(at, at + length, csToMin(m.start), csToMin(m.start) + m.length))) starts.push(at);
    }
    return starts;
  });
}
/**
 * 면담을 고를 수 있는 날짜 (오늘 이후 N일 중 출강일·휴무일 아님)
 * @param {string} teacher - 선생님
 * @returns {string[]} YYYY-MM-DD
 */
function csBookableDates(teacher) {
  const dates = [];
  for (let i = 1; i <= CS_BOOKING_DAYS; i += 1) {
    const iso = csIso(csDaysFromToday(i));
    if (csFreeWindows(teacher, iso).length) dates.push(iso);
  }
  return dates;
}
/**
 * 수락 대기 중인 면담 중 시간이 겹치는 것 (같은 선생님·같은 날) — 순번 범위는 정책 확정 전 임시
 * @param {object} meeting - 기준 면담 (date, start, length, teacher)
 * @param {number} [excludeId] - 뺄 면담 id
 * @returns {object[]}
 */
function csPendingOverlaps(meeting, excludeId) {
  const start = csToMin(meeting.start);
  return csStore.meetings.filter((m) => m.id !== excludeId && m.teacher === meeting.teacher && m.date === meeting.date && m.status === "pending" && csOverlaps(start, start + meeting.length, csToMin(m.start), csToMin(m.start) + m.length));
}
/**
 * 내 면담 대기 순번 문구: 내 앞으로 N명 / 내 뒤로 N명
 * @param {object} meeting - 내 면담
 * @returns {string}
 */
function csQueueText(meeting) {
  const others = csPendingOverlaps(meeting, meeting.id);
  const ahead = others.filter((m) => m.createdAt < meeting.createdAt).length;
  const behind = others.length - ahead;
  if (ahead) return `내 앞으로 ${ahead}명 예약 대기 중`;
  if (behind) return `내 뒤로 ${behind}명 예약 대기 중`;
  return "같은 시간에 대기 중인 신청이 없어요";
}

/** 시험지 이름 (카테고리로 찾기) */
const csPaperName = (category) => templates.find((item) => item.category === category)?.name ?? category;

/**
 * 학생 채점 이력 (데모: 지금 기록 + 지난 학기 예시)
 * @param {string} name - 학생 이름
 * @returns {Array<{iso: string, term: string, record: object}>} 최신순
 */
function csHistory(name) {
  csHistory.cache ??= {};
  if (csHistory.cache[name]) return csHistory.cache[name];
  const own = records.filter((item) => item.student === name);
  const base = own[0] ?? { grade: "고1", academy: "라온 학원", className: "고1 과학", category: "과학 · 산화 환원" };
  const seed = [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const prevClass = base.className.replace(/^고2/, "고1").replace(/^고1 영어/, "중3 영어").replace(/^중3/, "중2");
  const categories = Object.keys(examAnswerBank);
  const plan = [["2025-10-14", prevClass], ["2025-11-18", prevClass], ["2025-12-16", prevClass], ["2026-03-17", base.className], ["2026-04-21", base.className], ["2026-05-19", base.className], ["2026-09-15", base.className], ["2026-10-20", base.className], ["2026-11-17", base.className]];
  const past = plan.map(([iso, className], index) => {
    const category = index % 3 === 0 ? base.category : categories[(seed + index) % categories.length];
    return { iso, record: { date: `${iso.slice(5, 7)}.${iso.slice(8)} 16:00`, student: name, grade: base.grade, academy: base.academy, className, category, paper: csPaperName(category), score: 55 + ((seed * 7 + index * 13) % 45), status: "채점 완료" } };
  });
  const current = own.map((record) => ({ iso: `2026-${record.date.slice(0, 2)}-${record.date.slice(3, 5)}`, record }));
  const list = [...current, ...past].map((item) => ({ ...item, term: csTermOf(item.iso) })).sort((a, b) => b.iso.localeCompare(a.iso));
  csHistory.cache[name] = list;
  return list;
}

/** 데모 상담 데이터를 채운다. (오늘 날짜 기준으로 면담 날짜를 잡는다) */
function csSeed() {
  const firstPaper = records[0];
  csStore.examFeedback[csRecordKey(firstPaper)] = "산화·환원 개념은 정확하게 알고 있어요. 산화수를 구할 때 부호를 자주 놓치니, 문제를 풀고 나서 원소별 산화수 합이 0인지 꼭 확인해 보세요.";
  csStore.examFeedback[`05.30 19:10-${CS_ME_STUDENT}`] = "숙어 뜻은 잘 외웠어요. 비슷한 숙어(look for / look after)를 헷갈렸으니 예문과 함께 짝지어 외워 보면 좋겠어요.";
  csStore.termFeedback[CS_ME_STUDENT] = {
    "2026-1": "개념 이해가 빠르고 질문을 잘 해요. 시험 막바지에 시간이 부족해 마지막 문항을 비우는 경우가 있으니, 어려운 문항은 표시해 두고 넘어가는 연습을 해 보세요.",
  };
  csStore.feedbackRequests.push(
    { id: 1, student: CS_ME_STUDENT, teacher: "전선생", paper: "산화 환원 미니테스트", recordKey: csRecordKey(firstPaper), questions: [3], body: "산화수 문제를 풀 때 공식만 외워서 풀고 있어요. 새로운 화합물이 나오면 막히는데 어떻게 공부하면 좋을까요?", createdAt: Date.now() - 3 * 86400000, answer: { text: "공식보다 '전자를 누가 가져가는지'를 먼저 생각해 보세요. 산소는 보통 -2, 수소는 +1부터 정하고 나머지를 맞추는 순서로 연습하면 처음 보는 화합물도 풀 수 있어요.", at: Date.now() - 2 * 86400000 } },
    { id: 2, student: "허재녕", teacher: "전선생", paper: "산화 환원 미니테스트", recordKey: csRecordKey(records[1]), questions: [2, 5], body: "산화와 환원을 자꾸 반대로 써요. 외우는 요령이 있을까요?", createdAt: Date.now() - 86400000, answer: null },
  );
  const dates = csBookableDates("전선생");
  const [d1, d2] = [dates[0], dates[2] ?? dates[1] ?? dates[0]];
  const first = csFreeWindows("전선생", d1)[0]?.[0] ?? csToMin("15:00");
  csStore.meetings.push(
    { id: 1, student: "허재녕", teacher: "전선생", paper: "산화 환원 미니테스트", topic: "산화·환원 구분이 헷갈려요. 공부 순서를 같이 정하고 싶어요.", date: d1, start: csToTime(first + 60), length: 30, createdAt: Date.now() - 2 * 86400000, status: "pending", proposal: null },
    { id: 2, student: CS_ME_STUDENT, teacher: "전선생", paper: "산화 환원 미니테스트", topic: "시험 시간 관리가 어려워요. 마지막 문항을 자주 못 풀어요.", date: d1, start: csToTime(first + 60), length: 60, createdAt: Date.now() - 86400000, status: "pending", proposal: null },
    { id: 3, student: "허재녕", teacher: "전선생", paper: "영어 단어 주간 테스트", topic: "단어 암기 방법 상담", date: d2, start: csToTime(first), length: 30, createdAt: Date.now() - 4 * 86400000, status: "confirmed", proposal: null },
  );
}

/* ───────── 공통 모달 ───────── */

/**
 * 상담 화면용 모달을 연다. (id별로 하나, 내용은 매번 다시 그림)
 * @param {string} id - 모달 id
 * @param {string} html - 내용
 * @param {string} [size] - "wide" | "mid"
 * @returns {HTMLElement}
 */
function csModal(id, html, size = "") {
  let backdrop = document.getElementById(id);
  if (!backdrop) {
    backdrop = document.createElement("div");
    backdrop.id = id;
    backdrop.className = "modal-backdrop cs-backdrop hidden";
    backdrop.addEventListener("click", (event) => {
      if (event.target === backdrop || event.target.closest("[data-cs-close]")) backdrop.classList.add("hidden");
    });
    document.body.append(backdrop);
  }
  backdrop.innerHTML = `<section class="result-modal cs-modal ${size}" role="dialog" aria-modal="true"><button class="modal-close" type="button" data-cs-close aria-label="닫기">×</button>${html}</section>`;
  backdrop.classList.remove("hidden");
  return backdrop;
}
/** id 모달 닫기 */
const csCloseModal = (id) => document.getElementById(id)?.classList.add("hidden");

/* ───────── 그룹 관리: 클래스 / 카테고리 / 선생님 일정 ───────── */

/** 그룹 관리 탭 전환 */
function csRenderGroupTabs() {
  document.querySelectorAll("[data-group-tab]").forEach((button) => button.setAttribute("aria-selected", String(button.dataset.groupTab === csView.groupTab)));
  document.querySelectorAll("[data-group-panel]").forEach((panel) => { panel.hidden = panel.dataset.groupPanel !== csView.groupTab; });
  const addButton = document.querySelector("#groupAddButton");
  addButton.textContent = csView.groupTab === "classes" ? "＋ 클래스 추가" : "＋ 카테고리 추가";
  // 선생님 일정 탭에는 추가 버튼이 없지만, 탭 줄 높이가 바뀌지 않게 자리는 남긴다.
  addButton.style.visibility = csView.groupTab === "schedule" ? "hidden" : "";
  if (csView.groupTab === "classes") csRenderClasses();
  if (csView.groupTab === "schedule") csRenderSchedule();
}

/** 클래스 목록 */
function csRenderClasses() {
  const list = csClasses.filter((item) => String(item.year) === csView.classYear && (csView.classTerm === "all" || String(item.term) === csView.classTerm));
  document.querySelector("#classCount").textContent = list.length;
  document.querySelector("#classBody").innerHTML = list.length
    ? list.map((item) => `<tr><td><strong>${csEsc(item.name)}</strong></td><td>${item.year}년 ${item.term}학기</td><td>${csEsc(item.grade)}</td><td>${csEsc(item.teacher)}</td><td>${item.times.map((time) => `${CS_DAYS[time.day]} ${time.start}~${time.end}`).join("<br>") || "-"}</td><td class="num">${item.students.length}명</td><td><button class="text-button" type="button" data-class-edit="${item.id}">수정</button></td></tr>`).join("")
    : '<tr><td colspan="7" class="empty-state">이 학기에 등록된 클래스가 없습니다.</td></tr>';
}

/** 학생 이름 목록 (채점 기록 + 데모 학생) */
const csAllStudents = () => [...new Set([...records.map((item) => item.student), ...csClasses.flatMap((item) => item.students)])];

/**
 * 클래스 추가·수정 창
 * @param {number | null} id - 수정할 클래스 id (없으면 새 클래스)
 */
function csOpenClassForm(id) {
  const item = csClasses.find((entry) => entry.id === id) ?? { id: null, name: "", year: 2026, term: Number(csView.classTerm === "all" ? 2 : csView.classTerm), grade: "", teacher: CS_ME_TEACHER, times: [{ day: 1, start: "18:00", end: "19:30" }], students: [] };
  csView.classDraft = structuredClone(item);
  csRenderClassForm();
}
/** 클래스 추가·수정 창 다시 그리기 */
function csRenderClassForm() {
  const draft = csView.classDraft;
  const dayOptions = (value) => CS_DAYS.map((label, day) => `<option value="${day}"${day === value ? " selected" : ""}>${label}요일</option>`).join("");
  csModal("classFormModal", `
    <p class="eyebrow mint">CLASS</p><h2>${draft.id ? "클래스 수정" : "클래스 추가"}</h2>
    <form class="cs-form" id="classForm">
      <div class="cs-form-grid">
        <label>클래스 이름<input name="name" value="${csEsc(draft.name)}" placeholder="예: 고2 과학" required /></label>
        <label>학년<input name="grade" value="${csEsc(draft.grade)}" placeholder="예: 고2" /></label>
        <label>년도<select name="year">${[2025, 2026, 2027].map((year) => `<option${year === draft.year ? " selected" : ""}>${year}</option>`).join("")}</select></label>
        <label>학기<select name="term"><option value="1"${draft.term === 1 ? " selected" : ""}>1학기</option><option value="2"${draft.term === 2 ? " selected" : ""}>2학기</option></select></label>
        <label class="cs-span">담당 선생님<select name="teacher">${CS_TEACHERS.map((name) => `<option${name === draft.teacher ? " selected" : ""}>${name}</option>`).join("")}</select></label>
      </div>
      <fieldset class="cs-fieldset"><legend>수업 시간표</legend>
        ${draft.times.map((time, index) => `<div class="cs-time-row"><select data-time-day="${index}">${dayOptions(time.day)}</select><input type="time" data-time-start="${index}" value="${time.start}" /><span>~</span><input type="time" data-time-end="${index}" value="${time.end}" /><button class="text-button" type="button" data-time-remove="${index}" aria-label="${index + 1}번째 수업 시간 지우기">삭제</button></div>`).join("")}
        <button class="outline-button small" type="button" data-time-add>＋ 수업 시간 추가</button>
      </fieldset>
      <fieldset class="cs-fieldset"><legend>학생 배정 <small>${draft.students.length}명</small></legend>
        <div class="cs-check-grid">${csAllStudents().map((name) => `<label><input type="checkbox" data-class-student value="${csEsc(name)}"${draft.students.includes(name) ? " checked" : ""} />${csEsc(name)}</label>`).join("")}</div>
      </fieldset>
      <p class="capture-help">수업 시간은 선생님 면담 가능 시간 계산에서 빠집니다.</p>
      <div class="modal-actions"><button class="secondary-button" type="button" data-cs-close>취소</button><button class="primary-button" type="submit">저장</button></div>
    </form>`, "mid");
}
/** 클래스 폼 입력을 초안에 반영 */
function csReadClassForm() {
  const form = document.querySelector("#classForm");
  const draft = csView.classDraft;
  draft.name = form.name.value.trim();
  draft.grade = form.grade.value.trim();
  draft.year = Number(form.year.value);
  draft.term = Number(form.term.value);
  draft.teacher = form.teacher.value;
  draft.times = draft.times.map((time, index) => ({ day: Number(form.querySelector(`[data-time-day="${index}"]`).value), start: form.querySelector(`[data-time-start="${index}"]`).value, end: form.querySelector(`[data-time-end="${index}"]`).value }));
  draft.students = [...form.querySelectorAll("[data-class-student]:checked")].map((input) => input.value);
}

/** 선생님 일정 (출강 요일·시간, 휴무일, 이번 2주 면담 가능 시간) */
function csRenderSchedule() {
  const teacher = csView.scheduleTeacher;
  const schedule = csSchedules[teacher];
  document.querySelector("#scheduleTeacher").innerHTML = CS_TEACHERS.map((name) => `<option${name === teacher ? " selected" : ""}>${name}</option>`).join("");
  document.querySelector("#scheduleDays").innerHTML = [1, 2, 3, 4, 5, 6, 0].map((day) => {
    const work = schedule.days[day];
    return `<div class="cs-day-row${work ? "" : " off"}"><label><input type="checkbox" data-work-day="${day}"${work ? " checked" : ""} />${CS_DAYS[day]}요일</label><input type="time" data-work-start="${day}" value="${work?.start ?? "14:00"}"${work ? "" : " disabled"} /><span>~</span><input type="time" data-work-end="${day}" value="${work?.end ?? "21:00"}"${work ? "" : " disabled"} /></div>`;
  }).join("");
  document.querySelector("#holidayList").innerHTML = schedule.holidays.length
    ? schedule.holidays.slice().sort().map((iso) => `<span class="cs-chip">${csDateLabel(iso)}<button type="button" data-holiday-remove="${iso}" aria-label="${iso} 휴무일 지우기">×</button></span>`).join("")
    : '<span class="cs-muted">등록된 휴무일이 없습니다.</span>';
  const rows = [];
  for (let i = 1; i <= CS_BOOKING_DAYS; i += 1) {
    const iso = csIso(csDaysFromToday(i));
    const day = new Date(`${iso}T00:00:00`).getDay();
    if (!schedule.days[day]) continue;
    const windows = csFreeWindows(teacher, iso);
    const classes = csClasses.filter((item) => item.teacher === teacher && `${item.year}-${item.term}` === csTermOf(iso)).flatMap((item) => item.times.filter((time) => time.day === day).map((time) => `${item.name} ${time.start}~${time.end}`));
    rows.push(`<li class="${schedule.holidays.includes(iso) ? "holiday" : ""}"><strong>${csDateLabel(iso)}</strong><span>${schedule.holidays.includes(iso) ? '<b class="cs-tag coral">휴무</b>' : windows.map(([a, b]) => `<b class="cs-tag">${csToTime(a)}~${csToTime(b)}</b>`).join("") || '<span class="cs-muted">빈 시간 없음</span>'}</span><small>${classes.length ? `수업: ${classes.join(", ")}` : ""}</small></li>`);
  }
  document.querySelector("#freePreview").innerHTML = rows.join("") || '<li class="cs-muted">출강일이 없습니다.</li>';
}

/* ───────── 학생 상세 (선생님) ───────── */

/**
 * 학생 상세 창을 연다. (학생 관리 › 상세 보기)
 * @param {string} name - 학생 이름
 */
function csOpenStudentDetail(name) {
  csView.detail = { name, year: "all", term: "all", className: "all" };
  csRenderStudentDetail();
}
/** 학생 상세 창 다시 그리기 */
function csRenderStudentDetail() {
  const filter = csView.detail;
  const history = csHistory(filter.name);
  const info = history[0]?.record ?? { grade: "-", className: "-" };
  const years = [...new Set(history.map((item) => item.term.split("-")[0]))];
  const classes = [...new Set(history.map((item) => item.record.className))];
  const list = history.filter((item) => (filter.year === "all" || item.term.startsWith(filter.year)) && (filter.term === "all" || item.term.endsWith(`-${filter.term}`)) && (filter.className === "all" || item.record.className === filter.className));
  const average = list.length ? Math.round(list.reduce((sum, item) => sum + item.record.score, 0) / list.length) : 0;
  const terms = [...new Set(list.map((item) => item.term))];
  const termNotes = csStore.termFeedback[filter.name] ?? {};
  const option = (value, label, current) => `<option value="${value}"${value === current ? " selected" : ""}>${label}</option>`;
  csModal("studentDetailModal", `
    <div class="cs-detail-head"><span class="avatar">${csEsc(filter.name[0])}</span><div><p class="eyebrow mint">STUDENT</p><h2>${csEsc(filter.name)}</h2><p>${csEsc(info.grade)} · ${csEsc(info.className)} · 담당 ${csEsc(csTeacherOf(filter.name))}</p></div></div>
    <div class="cs-filter">
      <select data-detail-filter="year" aria-label="년도">${option("all", "전체 년도", filter.year)}${years.map((year) => option(year, `${year}년`, filter.year)).join("")}</select>
      <select data-detail-filter="term" aria-label="학기">${option("all", "전체 학기", filter.term)}${option("1", "1학기", filter.term)}${option("2", "2학기", filter.term)}</select>
      <select data-detail-filter="className" aria-label="클래스">${option("all", "전체 클래스", filter.className)}${classes.map((name) => option(name, name, filter.className)).join("")}</select>
    </div>
    <div class="cs-stats"><div><span>시험</span><strong>${list.length}<small>회</small></strong></div><div><span>평균</span><strong>${average}<small>점</small></strong></div><div><span>최근</span><strong>${list[0]?.record.score ?? "-"}<small>점</small></strong></div></div>
    <section class="cs-section"><h4 class="grade-h">점수 추이</h4>${csTrendSvg(list.slice().reverse())}</section>
    <section class="cs-section"><h4 class="grade-h">채점 이력 <small>누르면 채점 결과를 봅니다</small></h4>
      <div class="table-wrap"><table class="cs-table"><thead><tr><th>날짜</th><th>학기</th><th>클래스</th><th>시험지</th><th class="num">점수</th><th>피드백</th></tr></thead><tbody>
        ${list.map((item, index) => `<tr class="record-row" data-detail-record="${index}"><td>${item.iso.slice(2).replace(/-/g, ".")}</td><td>${csTermLabel(item.term)}</td><td>${csEsc(item.record.className)}</td><td><strong>${csEsc(item.record.paper)}</strong><br><small>${csEsc(item.record.category)}</small></td><td class="num">${item.record.score}</td><td>${csStore.examFeedback[csRecordKey(item.record)] ? '<span class="status done">작성</span>' : '<span class="cs-muted">-</span>'}</td></tr>`).join("") || '<tr><td colspan="6" class="empty-state">조건에 맞는 채점 이력이 없습니다.</td></tr>'}
      </tbody></table></div>
    </section>
    <section class="cs-section"><h4 class="grade-h">학기별 선생님 피드백 <small>학생 본인과 선생님만 볼 수 있어요</small></h4>
      ${terms.map((term) => `<div class="cs-term-card"><strong>${csTermLabel(term)}</strong><textarea rows="3" data-term-feedback="${term}" placeholder="잘한 점, 아쉬운 점, 이렇게 해 보면 좋겠다는 제안을 적어 주세요.">${csEsc(termNotes[term] ?? "")}</textarea><div class="cs-row-end"><small class="cs-saved" data-term-saved="${term}"></small><button class="outline-button small" type="button" data-term-save="${term}">저장</button></div></div>`).join("") || '<p class="cs-muted">학기를 고르면 그 학기 피드백을 쓸 수 있어요.</p>'}
    </section>`, "wide");
  csView.detail.list = list;
}
/**
 * 점수 추이 꺾은선 (SVG)
 * @param {Array<{iso: string, record: object}>} list - 오래된 순
 * @returns {string}
 */
function csTrendSvg(list) {
  if (list.length < 2) return '<p class="cs-muted">시험이 2회 이상이면 추이를 보여줍니다.</p>';
  const width = 640;
  const height = 150;
  const pad = 28;
  const x = (index) => pad + (index * (width - pad * 2)) / (list.length - 1);
  const y = (score) => height - pad - (score / 100) * (height - pad * 2);
  const points = list.map((item, index) => `${x(index).toFixed(1)},${y(item.record.score).toFixed(1)}`).join(" ");
  return `<svg class="cs-trend" viewBox="0 0 ${width} ${height}" role="img" aria-label="점수 추이">
    ${[0, 50, 100].map((score) => `<line x1="${pad}" x2="${width - pad}" y1="${y(score)}" y2="${y(score)}" class="grid" /><text x="4" y="${y(score) + 4}">${score}</text>`).join("")}
    <polyline points="${points}" />
    ${list.map((item, index) => `<circle cx="${x(index)}" cy="${y(item.record.score)}" r="4"><title>${item.iso} ${item.record.paper} ${item.record.score}점</title></circle><text class="label" x="${x(index)}" y="${height - 6}" text-anchor="middle">${item.iso.slice(5).replace("-", ".")}</text>`).join("")}
  </svg>`;
}

/* ───────── 채점 모달: 시험별 피드백 (선생님) ───────── */

/**
 * 채점 모달 아래 선생님 피드백 칸 (app.js renderGrading에서 부른다)
 * @param {object} record - 채점 기록
 */
function csRenderGradeFeedback(record) {
  const box = document.querySelector("#gradeFeedback");
  if (!box) return;
  const key = csRecordKey(record);
  const requests = csStore.feedbackRequests.filter((item) => item.recordKey === key);
  const meetings = csStore.meetings.filter((item) => item.student === record.student && item.paper === record.paper && item.status !== "rejected");
  box.innerHTML = `<section class="cs-feedback-box">
    <h4 class="grade-h">선생님 피드백 <small>선택 · 학생 본인만 볼 수 있어요</small></h4>
    <textarea rows="3" id="examFeedbackInput" data-exam-key="${csEsc(key)}" placeholder="잘한 점, 아쉬운 점, 이렇게 해 보면 좋겠다는 제안을 적어 주세요.">${csEsc(csStore.examFeedback[key] ?? "")}</textarea>
    <div class="cs-row-end">${requests.length || meetings.length ? `<button class="text-button" type="button" data-page="counsel">이 시험 상담 요청 ${requests.length + meetings.length}건 보기 →</button>` : ""}<small class="cs-saved" id="examFeedbackSaved"></small><button class="outline-button small" type="button" data-exam-feedback-save>피드백 저장</button></div>
  </section>`;
}

/* ───────── 학생 채점 결과: 피드백 보기 · 피드백 요청 · 면담 신청 ───────── */

/**
 * 채점 결과 창 아래 (app.js showResultScan/showOriginalScan에서 부른다)
 * @param {object | null} record - 채점 결과로 연 기록 (원본 보기면 null)
 */
function csRenderResultExtras(record) {
  const box = document.querySelector("#resultExtras");
  if (!box) return;
  if (!record) { box.innerHTML = ""; return; }
  csView.request = { record, teacher: csTeacherOf(record.student) };
  const feedback = csStore.examFeedback[csRecordKey(record)];
  box.innerHTML = `<section class="cs-feedback-box">
    <h4 class="grade-h">선생님 피드백</h4>
    ${feedback ? `<p class="cs-feedback-text">${csEsc(feedback)}</p><small class="cs-muted">${csEsc(csView.request.teacher)}</small>` : '<p class="cs-muted">아직 선생님 피드백이 없어요.</p>'}
  </section>
  <div class="cs-result-actions"><span>이 시험에 대해 선생님께</span><button class="outline-button" type="button" data-open-feedback-request>피드백 요청</button><button class="primary-button" type="button" data-open-meeting>면담 신청</button></div>`;
}

/** 피드백 요청 창 (문항 선택 + 내 공부 방식·고민) */
function csOpenFeedbackRequest() {
  const { record, teacher } = csView.request;
  const questions = ensureGrading(record);
  csView.request.picked = [];
  csModal("feedbackRequestModal", `
    <p class="eyebrow mint">FEEDBACK REQUEST</p><h2>피드백 요청</h2>
    <p class="cs-sub">${csEsc(record.paper)} · 받는 선생님 <strong>${csEsc(teacher)}</strong></p>
    <form class="cs-form" id="feedbackRequestForm">
      <fieldset class="cs-fieldset"><legend>궁금한 문항 <small>여러 개 고를 수 있어요 (선택)</small></legend>
        <div class="cs-q-grid">${questions.map((item, index) => `<button type="button" class="cs-q" data-pick-question="${index + 1}" aria-pressed="false"><b>${index + 1}</b>${csEsc(item.question)}</button>`).join("")}</div>
      </fieldset>
      <label>내 공부 방식과 고민<textarea name="body" rows="5" placeholder="예: 저는 이렇게 공부하고 있는데, 이 부분에서 시간이 많이 걸리고 비효율적인 것 같아요. 어떻게 공부하면 좋을까요?"></textarea></label>
      <p class="auth-error" id="feedbackRequestError" role="alert"></p>
      <div class="modal-actions"><button class="secondary-button" type="button" data-cs-close>취소</button><button class="primary-button" type="submit">요청 보내기</button></div>
    </form>`, "mid");
}

/** 면담 신청 창 (주제, 길이 30/60분, 날짜, 빈 시간) */
function csOpenMeeting() {
  const { teacher } = csView.request;
  csView.booking = { length: 30, date: csBookableDates(teacher)[0] ?? null, start: null, topic: "" };
  csRenderMeeting();
}
/** 면담 신청 창 다시 그리기 */
function csRenderMeeting() {
  const { record, teacher } = csView.request;
  const booking = csView.booking;
  const dates = csBookableDates(teacher);
  const starts = booking.date ? csSlotStarts(teacher, booking.date, booking.length) : [];
  const slotHtml = starts.map((at) => {
    const waiting = csPendingOverlaps({ teacher, date: booking.date, start: csToTime(at), length: booking.length }).length;
    return `<button type="button" class="cs-slot" data-pick-slot="${csToTime(at)}" aria-pressed="${booking.start === csToTime(at)}">${csToTime(at)}${waiting ? `<small>대기 ${waiting}명</small>` : ""}</button>`;
  }).join("");
  csModal("meetingModal", `
    <p class="eyebrow mint">MEETING</p><h2>면담 신청</h2>
    <p class="cs-sub">${csEsc(record.paper)} · <strong>${csEsc(teacher)}</strong> · 출강일 중 수업이 없는 시간만 보여요</p>
    <form class="cs-form" id="meetingForm">
      <label>면담 주제 <small class="cs-muted">미리 적어 주면 선생님이 준비해요</small><textarea name="topic" rows="3" placeholder="예: 시험 시간 관리가 어려워요. 마지막 문항을 자주 못 풀어요.">${csEsc(booking.topic)}</textarea></label>
      <div class="cs-field"><span>면담 길이</span><div class="view-tabs" role="group" aria-label="면담 길이">${[30, 60].map((length) => `<button type="button" data-pick-length="${length}" aria-selected="${booking.length === length}">${length}분</button>`).join("")}</div></div>
      <div class="cs-field"><span>날짜</span><div class="cs-date-row">${dates.map((iso) => `<button type="button" class="cs-date" data-pick-date="${iso}" aria-pressed="${booking.date === iso}">${csDateLabel(iso)}</button>`).join("") || '<span class="cs-muted">2주 안에 면담 가능한 날이 없어요.</span>'}</div></div>
      <div class="cs-field"><span>시작 시간 <small class="cs-muted">대기 N명: 같은 시간에 먼저 신청한 학생 수</small></span><div class="cs-slot-grid">${slotHtml || '<span class="cs-muted">이 날은 빈 시간이 없어요.</span>'}</div></div>
      <p class="capture-help">신청하면 선생님이 수락해야 확정돼요. 같은 시간에 여러 명이 신청할 수 있고, 먼저 신청한 순서로 선생님이 확인합니다.</p>
      <p class="auth-error" id="meetingError" role="alert"></p>
      <div class="modal-actions"><button class="secondary-button" type="button" data-cs-close>취소</button><button class="primary-button" type="submit">면담 신청</button></div>
    </form>`, "mid");
}

/* ───────── 선생님: 상담 요청 ───────── */

/** 상담 요청 화면 (피드백 요청 / 면담 신청) */
function csRenderTeacherCounsel() {
  const requests = csStore.feedbackRequests.filter((item) => item.teacher === CS_ME_TEACHER).sort((a, b) => a.createdAt - b.createdAt);
  const meetings = csStore.meetings.filter((item) => item.teacher === CS_ME_TEACHER).sort((a, b) => a.createdAt - b.createdAt);
  const waitingRequests = requests.filter((item) => !item.answer).length;
  const waitingMeetings = meetings.filter((item) => item.status === "pending").length;
  document.querySelector("#csFeedbackCount").textContent = waitingRequests;
  document.querySelector("#csMeetingCount").textContent = waitingMeetings;
  const badge = document.querySelector("#counselBadge");
  if (badge) { badge.textContent = waitingRequests + waitingMeetings; badge.hidden = !(waitingRequests + waitingMeetings); }
  document.querySelectorAll("[data-cs-tab]").forEach((button) => button.setAttribute("aria-selected", String(button.dataset.csTab === csView.teacherTab)));
  const body = document.querySelector("#csTeacherBody");
  if (csView.teacherTab === "feedback") {
    body.innerHTML = requests.map((item) => `<article class="cs-card">
      <header><span class="avatar">${csEsc(item.student[0])}</span><div><strong>${csEsc(item.student)}</strong><small>${csEsc(item.paper)}${item.questions.length ? ` · ${item.questions.map((no) => `${no}번`).join(", ")} 문항` : ""} · ${new Date(item.createdAt).toLocaleDateString("ko-KR")}</small></div>${item.answer ? '<span class="status done">답변 완료</span>' : '<span class="status review">답변 대기</span>'}</header>
      <p class="cs-quote">${csEsc(item.body)}</p>
      ${item.answer ? `<div class="cs-answer"><b>내 답변</b><p>${csEsc(item.answer.text)}</p></div>` : `<textarea rows="3" data-answer-input="${item.id}" placeholder="학생의 공부 방식을 존중하면서, 구체적인 공부 방법을 제안해 주세요."></textarea><div class="cs-row-end"><button class="primary-button small" type="button" data-answer-send="${item.id}">답변 보내기</button></div>`}
    </article>`).join("") || '<p class="empty-state">받은 피드백 요청이 없습니다.</p>';
    return;
  }
  const confirmed = meetings.filter((item) => item.status === "confirmed");
  body.innerHTML = `<p class="cs-hint">먼저 신청한 순서로 보여요. 같은 시간에 신청한 학생이 여러 명이면 한 명을 수락하고, 나머지는 거절하거나 다른 시간을 제안하세요.</p>
  <div class="table-wrap"><table class="cs-table"><thead><tr><th>순서</th><th>학생</th><th>면담 시간</th><th>주제</th><th>상태</th><th></th></tr></thead><tbody>
  ${meetings.map((item, index) => {
    const start = csToMin(item.start);
    const clash = item.status === "pending" && confirmed.some((other) => other.date === item.date && csOverlaps(start, start + item.length, csToMin(other.start), csToMin(other.start) + other.length));
    const same = item.status === "pending" ? csPendingOverlaps(item, item.id).length : 0;
    const status = { pending: '<span class="status review">수락 대기</span>', confirmed: '<span class="status done">확정</span>', rejected: '<span class="cs-tag gray">거절</span>', proposed: '<span class="cs-tag">다른 시간 제안함</span>' }[item.status];
    const actions = item.status === "pending" ? `<button class="primary-button small" type="button" data-meeting-accept="${item.id}"${clash ? " disabled" : ""}>수락</button><button class="outline-button small" type="button" data-meeting-propose="${item.id}">다른 시간</button><button class="text-button" type="button" data-meeting-reject="${item.id}">거절</button>` : "";
    return `<tr><td class="num">${index + 1}</td><td><strong>${csEsc(item.student)}</strong><br><small>${csEsc(item.paper)}</small></td><td>${csDateLabel(item.date)} ${item.start}<br><small>${item.length}분</small>${item.proposal ? `<br><small class="cs-propose">제안: ${csDateLabel(item.proposal.date)} ${item.proposal.start}</small>` : ""}</td><td class="cs-topic">${csEsc(item.topic)}</td><td>${status}${clash ? '<br><b class="cs-tag coral">확정된 면담과 겹침</b>' : ""}${same ? `<br><small class="cs-muted">같은 시간 대기 ${same + 1}명</small>` : ""}</td><td class="cs-actions">${actions}</td></tr>`;
  }).join("") || '<tr><td colspan="6" class="empty-state">받은 면담 신청이 없습니다.</td></tr>'}
  </tbody></table></div>`;
}

/**
 * 다른 시간 제안 창 (선생님)
 * @param {number} id - 면담 id
 */
function csOpenPropose(id) {
  const meeting = csStore.meetings.find((item) => item.id === id);
  const dates = csBookableDates(meeting.teacher);
  csView.propose = { id, date: dates[0] ?? null };
  csRenderPropose();
}
/** 다른 시간 제안 창 다시 그리기 */
function csRenderPropose() {
  const meeting = csStore.meetings.find((item) => item.id === csView.propose.id);
  const dates = csBookableDates(meeting.teacher);
  const starts = csView.propose.date ? csSlotStarts(meeting.teacher, csView.propose.date, meeting.length) : [];
  csModal("proposeModal", `
    <p class="eyebrow mint">PROPOSE</p><h2>다른 시간 제안</h2>
    <p class="cs-sub">${csEsc(meeting.student)} · 신청 ${csDateLabel(meeting.date)} ${meeting.start} (${meeting.length}분)</p>
    <div class="cs-field"><span>날짜</span><div class="cs-date-row">${dates.map((iso) => `<button type="button" class="cs-date" data-propose-date="${iso}" aria-pressed="${csView.propose.date === iso}">${csDateLabel(iso)}</button>`).join("")}</div></div>
    <div class="cs-field"><span>시작 시간</span><div class="cs-slot-grid">${starts.map((at) => `<button type="button" class="cs-slot" data-propose-slot="${csToTime(at)}">${csToTime(at)}</button>`).join("") || '<span class="cs-muted">빈 시간이 없어요.</span>'}</div></div>
    <div class="modal-actions"><button class="secondary-button" type="button" data-cs-close>취소</button></div>`, "mid");
}

/* ───────── 학생: 내 상담 ───────── */

/** 내 상담 화면 (학기별 피드백, 피드백 요청, 면담 신청) */
function csRenderMyCounsel() {
  const notes = Object.entries(csStore.termFeedback[CS_ME_STUDENT] ?? {}).sort((a, b) => b[0].localeCompare(a[0]));
  const requests = csStore.feedbackRequests.filter((item) => item.student === CS_ME_STUDENT).sort((a, b) => b.createdAt - a.createdAt);
  const meetings = csStore.meetings.filter((item) => item.student === CS_ME_STUDENT).sort((a, b) => b.createdAt - a.createdAt);
  document.querySelector("#myTermFeedback").innerHTML = notes.map(([term, text]) => `<article class="cs-card"><header><strong>${csTermLabel(term)}</strong><small>${csEsc(csTeacherOf(CS_ME_STUDENT))}</small></header><p class="cs-feedback-text">${csEsc(text)}</p></article>`).join("") || '<p class="cs-muted">아직 학기 피드백이 없어요.</p>';
  document.querySelector("#myFeedbackRequests").innerHTML = requests.map((item) => `<article class="cs-card"><header><div><strong>${csEsc(item.paper)}</strong><small>${item.questions.length ? `${item.questions.map((no) => `${no}번`).join(", ")} 문항 · ` : ""}${csEsc(item.teacher)}</small></div>${item.answer ? '<span class="status done">답변 완료</span>' : '<span class="status review">답변 대기</span>'}</header><p class="cs-quote">${csEsc(item.body)}</p>${item.answer ? `<div class="cs-answer"><b>${csEsc(item.teacher)} 답변</b><p>${csEsc(item.answer.text)}</p></div>` : ""}</article>`).join("") || '<p class="cs-muted">보낸 피드백 요청이 없어요.</p>';
  document.querySelector("#myMeetings").innerHTML = meetings.map((item) => {
    const status = { pending: '<span class="status review">수락 대기</span>', confirmed: '<span class="status done">확정</span>', rejected: '<span class="cs-tag gray">거절됨</span>', proposed: '<span class="cs-tag">다른 시간 제안</span>' }[item.status];
    let extra = "";
    if (item.status === "pending") extra = `<p class="cs-queue" data-queue="${item.id}">${csQueueText(item)}</p><div class="cs-row-end"><button class="text-button" type="button" data-meeting-cancel="${item.id}">신청 취소</button></div>`;
    if (item.status === "proposed") extra = `<p class="cs-queue">선생님이 <strong>${csDateLabel(item.proposal.date)} ${item.proposal.start}</strong>을 제안했어요.</p><div class="cs-row-end"><button class="text-button" type="button" data-meeting-cancel="${item.id}">취소</button><button class="primary-button small" type="button" data-proposal-accept="${item.id}">이 시간으로 확정</button></div>`;
    if (item.status === "confirmed") extra = '<p class="cs-queue ok">면담이 확정됐어요. 시간에 맞춰 와 주세요.</p>';
    return `<article class="cs-card"><header><div><strong>${csDateLabel(item.date)} ${item.start} · ${item.length}분</strong><small>${csEsc(item.paper)} · ${csEsc(item.teacher)}</small></div>${status}</header><p class="cs-quote">${csEsc(item.topic)}</p>${extra}</article>`;
  }).join("") || '<p class="cs-muted">신청한 면담이 없어요.</p>';
}

/* ───────── 이벤트 ───────── */

/** 채점 모달 안의 '상담 요청 보기'를 누르면 모달을 닫고 이동 */
document.addEventListener("click", (event) => {
  const pageButton = event.target.closest("[data-page]");
  if (pageButton?.closest("#examDetailModal")) document.querySelector("#examDetailModal").classList.add("hidden");
});
/** 화면 전환 시 상담 화면 다시 그리기 (메뉴 클릭·주소·뒤로 가기 모두 showPage의 pagechange로 온다) */
document.addEventListener("pagechange", (event) => {
  const name = event.detail.name;
  if (name === "counsel") csRenderTeacherCounsel();
  if (name === "my-counsel") csRenderMyCounsel();
  if (name === "categories") csRenderGroupTabs();
});

document.addEventListener("click", (event) => {
  const target = event.target;
  const hit = (selector) => target.closest(selector);
  let el;
  // 그룹 관리
  if ((el = hit("[data-group-tab]"))) { csView.groupTab = el.dataset.groupTab; csRenderGroupTabs(); return; }
  if (hit("#groupAddButton")) {
    if (csView.groupTab === "classes") csOpenClassForm(null);
    return;
  }
  if ((el = hit("[data-class-edit]"))) { csOpenClassForm(Number(el.dataset.classEdit)); return; }
  if (hit("[data-time-add]")) { csReadClassForm(); csView.classDraft.times.push({ day: 1, start: "18:00", end: "19:30" }); csRenderClassForm(); return; }
  if ((el = hit("[data-time-remove]"))) { csReadClassForm(); csView.classDraft.times.splice(Number(el.dataset.timeRemove), 1); csRenderClassForm(); return; }
  if (hit("#holidayAdd")) {
    const input = document.querySelector("#holidayInput");
    const holidays = csSchedules[csView.scheduleTeacher].holidays;
    if (input.value && !holidays.includes(input.value)) holidays.push(input.value);
    input.value = "";
    csRenderSchedule();
    return;
  }
  if ((el = hit("[data-holiday-remove]"))) { const list = csSchedules[csView.scheduleTeacher].holidays; list.splice(list.indexOf(el.dataset.holidayRemove), 1); csRenderSchedule(); return; }
  // 학생 상세
  if ((el = hit("[data-detail-record]"))) { openExamDetail(csView.detail.list[Number(el.dataset.detailRecord)].record); return; }
  if ((el = hit("[data-term-save]"))) {
    const term = el.dataset.termSave;
    const text = document.querySelector(`[data-term-feedback="${term}"]`).value.trim();
    (csStore.termFeedback[csView.detail.name] ??= {})[term] = text;
    if (!text) delete csStore.termFeedback[csView.detail.name][term];
    document.querySelector(`[data-term-saved="${term}"]`).textContent = text ? "저장했어요 · 학생에게 보여요" : "지웠어요";
    return;
  }
  // 채점 모달 피드백
  if (hit("[data-exam-feedback-save]")) {
    const input = document.querySelector("#examFeedbackInput");
    const text = input.value.trim();
    if (text) csStore.examFeedback[input.dataset.examKey] = text; else delete csStore.examFeedback[input.dataset.examKey];
    document.querySelector("#examFeedbackSaved").textContent = text ? "저장했어요 · 학생에게 보여요" : "지웠어요";
    return;
  }
  // 학생 채점 결과
  if (hit("[data-open-feedback-request]")) { csOpenFeedbackRequest(); return; }
  if (hit("[data-open-meeting]")) { csOpenMeeting(); return; }
  if ((el = hit("[data-pick-question]"))) { el.setAttribute("aria-pressed", String(el.getAttribute("aria-pressed") !== "true")); return; }
  if ((el = hit("[data-pick-length]"))) { csView.booking.topic = document.querySelector("#meetingForm").topic.value; csView.booking.length = Number(el.dataset.pickLength); csView.booking.start = null; csRenderMeeting(); return; }
  if ((el = hit("[data-pick-date]"))) { csView.booking.topic = document.querySelector("#meetingForm").topic.value; csView.booking.date = el.dataset.pickDate; csView.booking.start = null; csRenderMeeting(); return; }
  if ((el = hit("[data-pick-slot]"))) { csView.booking.topic = document.querySelector("#meetingForm").topic.value; csView.booking.start = el.dataset.pickSlot; csRenderMeeting(); return; }
  // 선생님 상담 요청
  if ((el = hit("[data-cs-tab]"))) { csView.teacherTab = el.dataset.csTab; csRenderTeacherCounsel(); return; }
  if ((el = hit("[data-answer-send]"))) {
    const id = Number(el.dataset.answerSend);
    const text = document.querySelector(`[data-answer-input="${id}"]`).value.trim();
    if (!text) return;
    csStore.feedbackRequests.find((item) => item.id === id).answer = { text, at: Date.now() };
    csRenderTeacherCounsel();
    return;
  }
  if ((el = hit("[data-meeting-accept]"))) { csStore.meetings.find((item) => item.id === Number(el.dataset.meetingAccept)).status = "confirmed"; csRenderTeacherCounsel(); return; }
  if ((el = hit("[data-meeting-reject]"))) { csStore.meetings.find((item) => item.id === Number(el.dataset.meetingReject)).status = "rejected"; csRenderTeacherCounsel(); return; }
  if ((el = hit("[data-meeting-propose]"))) { csOpenPropose(Number(el.dataset.meetingPropose)); return; }
  if ((el = hit("[data-propose-date]"))) { csView.propose.date = el.dataset.proposeDate; csRenderPropose(); return; }
  if ((el = hit("[data-propose-slot]"))) {
    const meeting = csStore.meetings.find((item) => item.id === csView.propose.id);
    meeting.status = "proposed";
    meeting.proposal = { date: csView.propose.date, start: el.dataset.proposeSlot };
    csCloseModal("proposeModal");
    csRenderTeacherCounsel();
    return;
  }
  // 학생 내 상담
  if ((el = hit("[data-meeting-cancel]"))) { const list = csStore.meetings; list.splice(list.findIndex((item) => item.id === Number(el.dataset.meetingCancel)), 1); csRenderMyCounsel(); return; }
  if ((el = hit("[data-proposal-accept]"))) {
    const meeting = csStore.meetings.find((item) => item.id === Number(el.dataset.proposalAccept));
    Object.assign(meeting, { date: meeting.proposal.date, start: meeting.proposal.start, proposal: null, status: "confirmed" });
    csRenderMyCounsel();
  }
});

document.addEventListener("change", (event) => {
  const target = event.target;
  if (target.matches("#classYear")) { csView.classYear = target.value; csRenderClasses(); }
  if (target.matches("#classTerm")) { csView.classTerm = target.value; csRenderClasses(); }
  if (target.matches("#scheduleTeacher")) { csView.scheduleTeacher = target.value; csRenderSchedule(); }
  if (target.matches("[data-work-day]")) {
    const day = Number(target.dataset.workDay);
    const days = csSchedules[csView.scheduleTeacher].days;
    if (target.checked) days[day] = { start: document.querySelector(`[data-work-start="${day}"]`).value, end: document.querySelector(`[data-work-end="${day}"]`).value };
    else delete days[day];
    csRenderSchedule();
  }
  if (target.matches("[data-work-start], [data-work-end]")) {
    const day = Number(target.dataset.workStart ?? target.dataset.workEnd);
    const work = csSchedules[csView.scheduleTeacher].days[day];
    if (work) { work[target.dataset.workStart !== undefined ? "start" : "end"] = target.value; csRenderSchedule(); }
  }
  if (target.matches("[data-detail-filter]")) { csView.detail[target.dataset.detailFilter] = target.value; csRenderStudentDetail(); }
});

document.addEventListener("submit", (event) => {
  const form = event.target;
  if (form.id === "classForm") {
    event.preventDefault();
    csReadClassForm();
    const draft = csView.classDraft;
    if (!draft.name) { form.name.focus(); return; }
    if (draft.id) Object.assign(csClasses.find((item) => item.id === draft.id), draft);
    else csClasses.push({ ...draft, id: (csStore.seq += 1) });
    csCloseModal("classFormModal");
    csView.classYear = String(draft.year);
    csView.classTerm = String(draft.term);
    document.querySelector("#classYear").value = csView.classYear;
    document.querySelector("#classTerm").value = csView.classTerm;
    csRenderClasses();
  }
  if (form.id === "feedbackRequestForm") {
    event.preventDefault();
    const body = form.body.value.trim();
    if (!body) { document.querySelector("#feedbackRequestError").textContent = "공부 방식이나 고민을 적어 주세요."; return; }
    const { record, teacher } = csView.request;
    const questions = [...form.querySelectorAll('[data-pick-question][aria-pressed="true"]')].map((button) => Number(button.dataset.pickQuestion));
    csStore.feedbackRequests.push({ id: (csStore.seq += 1), student: record.student, teacher, paper: record.paper, recordKey: csRecordKey(record), questions, body, createdAt: Date.now(), answer: null });
    csCloseModal("feedbackRequestModal");
    csNotice("피드백 요청을 보냈어요. 내 상담에서 답변을 확인할 수 있어요.");
  }
  if (form.id === "meetingForm") {
    event.preventDefault();
    const booking = csView.booking;
    booking.topic = form.topic.value.trim();
    const error = document.querySelector("#meetingError");
    if (!booking.topic) { error.textContent = "면담 주제를 적어 주세요."; return; }
    if (!booking.start) { error.textContent = "시작 시간을 골라 주세요."; return; }
    const { record, teacher } = csView.request;
    const meeting = { id: (csStore.seq += 1), student: record.student, teacher, paper: record.paper, topic: booking.topic, date: booking.date, start: booking.start, length: booking.length, createdAt: Date.now(), status: "pending", proposal: null };
    csStore.meetings.push(meeting);
    csCloseModal("meetingModal");
    csNotice(`면담을 신청했어요. ${csQueueText(meeting)}`);
  }
});

/**
 * 화면 아래 잠깐 뜨는 안내
 * @param {string} text - 안내 문구
 */
function csNotice(text) {
  let box = document.querySelector("#csNotice");
  if (!box) {
    box = document.createElement("div");
    box.id = "csNotice";
    box.className = "cs-notice";
    box.setAttribute("role", "status");
    document.body.append(box);
  }
  box.textContent = text;
  box.classList.add("show");
  clearTimeout(csNotice.timer);
  csNotice.timer = setTimeout(() => box.classList.remove("show"), 3200);
}

csSeed();
csRenderTeacherCounsel();
