const records = [
  { date:"06.01 16:42", student:"유재혁", grade:"고2", academy:"라온 학원", className:"고2 과학", category:"과학 · 산화 환원", paper:"산화 환원 미니테스트", score:90, status:"채점 완료" },
  { date:"06.01 16:31", student:"허재녕", grade:"고2", academy:"라온 학원", className:"고2 과학", category:"과학 · 산화 환원", paper:"산화 환원 미니테스트", score:70, status:"검토 필요" },
  { date:"06.01 15:58", student:"박지효", grade:"중3", academy:"라온 학원", className:"중3 수학 심화", category:"중3 수학 · 일차방정식", paper:"일차방정식 단답 점검", score:100, status:"채점 완료" },
  { date:"06.01 15:44", student:"황진미", grade:"중3", academy:"브릿지 학원", className:"중3 수학 심화", category:"중3 수학 · 일차방정식", paper:"일차방정식 단답 점검", score:75, status:"검토 필요" },
  { date:"06.01 15:20", student:"유재혁", grade:"고2", academy:"라온 학원", className:"고2 과학", category:"과학 · 산화 환원", paper:"산화 환원 객관식 미니테스트", score:80, status:"채점 완료", type:"mc", mcId:1 },
  { date:"05.31 19:20", student:"김의수", grade:"고1", academy:"라온 학원", className:"고1 영어 A", category:"고1 영어 · 단어", paper:"영어 단어 주간 테스트", score:87, status:"채점 완료" },
  { date:"05.31 18:40", student:"김의수", grade:"고1", academy:"라온 학원", className:"고1 영어 A", category:"고1 영어 · 문법", paper:"영어 문법 객관식", score:60, status:"검토 필요", type:"mc", mcId:2 }
];
let myPapers = [
  { id:1, title:"산화 환원 미니테스트", category:"과학 · 산화 환원", uploaded:"06.01 17:20", date:"2026-06-01", status:"업로드 완료" },
  { id:2, title:"영어 숙어 쪽지시험", category:"고1 영어 · 단어", uploaded:"05.30 19:10", date:"2026-05-30", status:"채점 완료", score:80 },
  { id:8, title:"산화 환원 객관식 미니테스트", category:"과학 · 산화 환원", uploaded:"05.28 18:05", date:"2026-05-28", status:"채점 완료", score:80, type:"mc", mcId:1 },
  { id:3, title:"맞춤법 확인 문제", category:"국어 · 맞춤법", uploaded:"05.24 14:12", date:"2026-05-24", status:"채점 완료", score:90 },
  { id:4, title:"일차방정식 단답 점검", category:"중3 수학 · 일차방정식", uploaded:"05.17 16:44", date:"2026-05-17", status:"채점 완료", score:75 },
  { id:9, title:"영어 문법 객관식", category:"고1 영어 · 문법", uploaded:"05.12 17:40", date:"2026-05-12", status:"채점 완료", score:60, type:"mc", mcId:2 },
  { id:5, title:"우리나라 지리 단답", category:"사회 · 우리나라 지리", uploaded:"05.08 20:05", date:"2026-05-08", status:"채점 완료", score:85 },
  { id:6, title:"영어 단어 주간 테스트", category:"고1 영어 · 단어", uploaded:"04.27 18:30", date:"2026-04-27", status:"채점 완료", score:95 },
  { id:7, title:"조선 시대 주요 사건", category:"한국사 · 조선 시대", uploaded:"04.18 13:22", date:"2026-04-18", status:"채점 완료", score:70 }
];
const pageTitles = { dashboard:"대시보드", records:"채점 관리", templates:"시험지 관리 · 주관식", "templates-mc":"시험지 관리 · 객관식", students:"사용자 관리 · 학생 관리", teachers:"사용자 관리 · 선생님 관리", categories:"그룹 관리", settings:"설정 · 채점 정책", "system-settings":"설정 · 시스템", "my-papers":"내 시험지", "my-info":"내 정보" };
const pageSubtitles = {
  dashboard:"",
  records:"학원, 클래스, 카테고리, 학생별로 시험지 원본과 결과를 관리합니다.",
  templates:"주관식(단답형) 양식을 만들고, 문항별 OCR 인식 영역과 기준 답안을 설정합니다.",
  "templates-mc":"객관식 양식을 만들고, 문항별 보기와 정답을 설정합니다.",
  students:"학생 명부와 가입 승인, 학생 계정 추가, 로그인 잠금 해제를 관리합니다.",
  teachers:"선생님 계정과 가입 승인, 선생님 계정 추가, 로그인 잠금 해제를 관리합니다. (관리자)",
  categories:"학교급, 과목, 단원을 기준으로 시험지를 체계적으로 분류합니다.",
  settings:"학원 정보와 채점 정책을 관리합니다.",
  "system-settings":"모든 학원에 공통 적용되는 설정을 그룹별로 추가·수정·삭제하고 변경 이력을 봅니다.",
  "my-papers":"올린 시험지를 확인하고, 준비가 끝났을 때 직접 채점을 시작하세요."
};
let role = "admin";
let cameraStream;
let paperPage = 1;
const papersPerPage = 4;
let historyPeriodType = "all";
const studentNameRegion = { x:560, y:42, w:170, h:44 };
let inlineEditing = false;
const templateRegions = {
  1:{ question:"전자를 잃는 반응을 무엇이라고 하는가?", answer:"산화", aliases:"산화 반응", x:72, y:186, w:420, h:54 },
  2:{ question:"전자를 얻는 반응을 무엇이라고 하는가?", answer:"환원", aliases:"환원 반응", x:72, y:275, w:420, h:54 },
  3:{ question:"원소의 산화 상태를 나타내는 값을 쓰시오.", answer:"산화수", aliases:"산화 수", x:72, y:364, w:420, h:54 },
  4:{ question:"산화와 환원이 동시에 일어나는 반응은?", answer:"산화 환원 반응", aliases:"산화환원반응", x:72, y:453, w:420, h:54 },
  5:{ question:"산소를 잃는 반응을 쓰시오.", answer:"환원", aliases:"환원 반응", x:72, y:542, w:420, h:54 }
};
let persistedTemplateRegions = structuredClone(templateRegions);
let templates = [
  { id:1, name:"산화 환원 미니테스트", category:"과학 · 산화 환원", subject:"과학", count:5, status:"published", voided:[] },
  { id:2, name:"일차방정식 단답 점검", category:"중3 수학 · 일차방정식", subject:"수학", count:5, status:"published", voided:[] },
  { id:3, name:"영어 단어 주간 테스트", category:"고1 영어 · 단어", subject:"영어", count:5, status:"published", voided:[] },
  { id:4, name:"맞춤법 확인 문제", category:"국어 · 맞춤법", subject:"국어", count:5, status:"published", voided:[] },
  { id:5, name:"우리나라 지리 단답", category:"사회 · 우리나라 지리", subject:"사회", count:5, status:"published", voided:[] },
  { id:6, name:"조선 시대 주요 사건", category:"한국사 · 조선 시대", subject:"한국사", count:5, status:"published", voided:[] },
  { id:7, name:"분수와 소수 계산", category:"수학 · 분수와 소수", subject:"수학", count:5, status:"published", voided:[] },
  { id:8, name:"물질의 상태 변화", category:"과학 · 물질의 상태", subject:"과학", count:5, status:"published", voided:[] },
  { id:9, name:"영어 숙어 쪽지시험", category:"고1 영어 · 숙어", subject:"영어", count:5, status:"published", voided:[] },
  { id:10, name:"고전 문학 작품 확인", category:"국어 · 고전 문학", subject:"국어", count:5, status:"draft", voided:[] }
];
const templateQuestions = {
  1: [["전자를 잃는 반응을 무엇이라고 하는가?","산화","산화 반응"],["전자를 얻는 반응을 무엇이라고 하는가?","환원","환원 반응"],["원소의 산화 상태를 나타내는 값을 쓰시오.","산화수","산화 수"],["산화와 환원이 동시에 일어나는 반응은?","산화 환원 반응","산화환원반응"],["산소를 잃는 반응을 쓰시오.","환원","환원 반응"]],
  2: [["2x + 3 = 11일 때 x의 값은?","4"],["3x − 5 = 10일 때 x의 값은?","5"],["x ÷ 2 = 3일 때 x의 값은?","6"],["4x = 2일 때 x의 값은?","1/2","0.5"],["5x + 2 = 3x + 8일 때 x의 값은?","3"]],
  3: [["'사과'를 영어로 쓰시오.","apple"],["'도서관'을 영어로 쓰시오.","library"],["'환경'을 영어로 쓰시오.","environment"],["'중요한'을 영어로 쓰시오.","important"],["'아이스크림'을 영어로 쓰시오.","ice cream"]],
  4: [["'몇 일'을 바르게 고쳐 쓰시오.","며칠"],["'어떻해'를 바르게 고쳐 쓰시오.","어떡해"],["'되요'를 바르게 고쳐 쓰시오.","돼요"],["'금새'를 바르게 고쳐 쓰시오.","금세"],["'설겆이'를 바르게 고쳐 쓰시오.","설거지"]],
  5: [["우리나라의 수도는?","서울","서울특별시"],["남한에서 가장 높은 산은?","한라산"],["남한에서 가장 긴 강은?","낙동강"],["우리나라에서 가장 큰 섬은?","제주도"],["울릉도 동남쪽에 있는 우리나라 섬은?","독도"]],
  6: [["조선을 세운 왕은?","태조","이성계"],["훈민정음을 만든 왕은?","세종","세종대왕"],["1592년 일본이 조선을 침략한 전쟁은?","임진왜란"],["거북선을 만든 장군은?","이순신"],["조선의 기본 법전은?","경국대전"]],
  7: [["1/2 + 1/4 = ?","3/4","0.75"],["0.3 × 4 = ?","1.2"],["3/5를 소수로 나타내시오.","0.6"],["2.5 ÷ 0.5 = ?","5"],["1/3 × 6 = ?","2"]],
  8: [["액체가 기체로 변하는 현상은?","기화"],["기체가 액체로 변하는 현상은?","액화"],["고체가 액체로 변하는 현상은?","융해"],["물의 화학식을 쓰시오.","H₂O"],["고체가 바로 기체로 변하는 현상은?","승화"]],
  9: [["'포기하다'를 뜻하는 숙어는?","give up"],["'찾다'를 뜻하는 숙어는?","look for"],["'돌보다'를 뜻하는 숙어는?","take care of","look after"],["'~에 관심이 있다'를 뜻하는 숙어는?","be interested in"],["'(잠에서) 일어나다'를 뜻하는 숙어는?","get up"]],
  10: [["'춘향전'의 남자 주인공은?","이몽룡"],["허균이 쓴 것으로 알려진 한글 소설은?","홍길동전"],["'심청전'에서 심청이 몸을 던진 곳은?","인당수"],["'흥부전'에서 제비가 물어다 준 것은?","박씨"],["김만중이 쓴 소설로, 성진이 주인공인 작품은?","구운몽"]]
};
/**
 * 문항 배열을 OCR 영역(templateRegions) 형태로 변환한다.
 * @param {Array<Array<string>>} list - [질문, 정답, 허용 표기] 배열
 * @returns {object} 번호별 영역 객체
 */
function regionsFromQuestions(list) {
  const regions = {};
  list.forEach(([question,answer,aliases = ""],index) => { regions[index + 1] = { question, answer, aliases, x:72, y:186 + index * 89, w:420, h:54 }; });
  return regions;
}
/**
 * 과목 이름으로 판정 규칙을 고른다. (리액트·서버 판정 엔진 answer-judge.ts의 suggestJudgeRule과 같다)
 * 일반(국어·사회 등) / 영어 / 수학 / 과학(화학식·반응식)
 * @param {string} subject - 과목
 * @returns {"general"|"english"|"math"|"science"}
 */
function suggestJudgeRule(subject) {
  if (/수학|math/i.test(subject)) return "math";
  if (/영어|english/i.test(subject)) return "english";
  if (/과학|화학|물리|생명|생물|지구|science|chem/i.test(subject)) return "science";
  return "general";
}
templates.forEach((template) => { template.judgeRule ??= suggestJudgeRule(template.subject); });
let selectedTemplateId = 1;
/** 편집·저장한 주관식 문항(영역 포함)을 시험지별로 보관한다. 다시 고르면 이 내용을 불러온다. */
const savedTemplateRegions = {};
let draftTemplate = null;
const MAX_REGION_H = 220;

function showPage(name) {
  // 학생 관리·선생님 관리는 같은 사용자 관리 화면을 종류만 바꿔 쓴다.
  const panelName = name === "teachers" ? "students" : name;
  document.querySelectorAll("[data-page-panel]").forEach((panel) => panel.classList.toggle("active", panel.dataset.pagePanel === panelName));
  document.querySelectorAll("[data-page]").forEach((button) => button.classList.toggle("active", button.dataset.page === name));
  document.querySelector("#pageTitle").textContent = pageTitles[name] || "케미체크";
  document.querySelector("#pageSubtitle").textContent = pageSubtitles[name] || "";
  // 아코디언 메뉴(시험지 관리·설정): 하위 화면에 있으면 펼치고 상위 메뉴를 강조한다.
  document.querySelectorAll("[data-nav-group]").forEach((group) => {
    const inGroup = Boolean(group.querySelector(`[data-page="${name}"]`));
    group.classList.toggle("open", inGroup);
    group.querySelector(".nav-parent").classList.toggle("active", inGroup);
  });
  document.body.dataset.currentPage = name;
  if (panelName === "students") showUserRole(name === "teachers" ? "teacher" : "student");
  if (name === "my-info") renderMyInfo();
  syncPageHash(name);
  // 상담 화면 등 다른 스크립트가 화면을 다시 그릴 수 있게 알린다.
  document.dispatchEvent(new CustomEvent("pagechange", { detail:{ name } }));
  window.scrollTo({ top:0, behavior:"smooth" });
}
/* ── 화면 주소: 메뉴마다 주소 끝에 화면 경로를 남겨 새로고침·뒤로 가기에도 그 화면을 연다.
   대메뉴는 #/화면이름, 대메뉴 › 하위 메뉴는 #/대메뉴/하위메뉴 (React 앱 경로와 같게) ── */
/** 시작할 때 첫 화면을 정하는 동안에는 주소를 건드리지 않는다. */
let pageHashReady = false;
/** 하위 메뉴 화면의 주소 경로 (대메뉴/하위메뉴). 여기 없는 화면은 화면 이름 그대로 한 단계 */
const NESTED_PAGE_PATHS = {
  templates: "exam-sheets/subjective",
  "templates-mc": "exam-sheets/objective",
  students: "users/students",
  teachers: "users/teachers",
  "system-settings": "settings/system",
  settings: "settings/grading",
};
/** 대메뉴 주소만 있을 때 열 첫 하위 화면 (#/exam-sheets → 주관식) */
const GROUP_FIRST_PAGE = { "exam-sheets": "templates", users: "students", settings: "system-settings" };
/**
 * 화면의 주소. (templates → "#/exam-sheets/subjective", records → "#/records")
 * @param {string} name - 화면 이름
 * @returns {string}
 */
function pageHash(name) {
  return `#/${(NESTED_PAGE_PATHS[name] ?? name).split("/").map(encodeURIComponent).join("/")}`;
}
/**
 * 주소의 화면 이름. (#/exam-sheets/subjective → "templates", 화면 주소가 아니면 "")
 * 대메뉴 주소만 있으면 첫 하위 화면, 예전 한 단계 주소(#/templates)도 그 화면으로 읽는다.
 * @returns {string}
 */
function pageFromHash() {
  if (!location.hash.startsWith("#/")) return "";
  const path = location.hash.slice(2).split("/").filter(Boolean).map(decodeURIComponent).join("/");
  const nested = Object.keys(NESTED_PAGE_PATHS).find((name) => NESTED_PAGE_PATHS[name] === path);
  return nested ?? GROUP_FIRST_PAGE[path] ?? path;
}
/**
 * 화면을 볼 수 있는 모드. 사이드바 메뉴(또는 그 묶음)의 teacher-only·student-only로 정한다.
 * @param {string} name - 화면 이름
 * @returns {"admin" | "student" | "any" | null} 없는 화면이면 null
 */
function pageRole(name) {
  const button = document.querySelector(`#desktopNav [data-page="${CSS.escape(name)}"]`) ?? document.querySelector(`[data-page="${CSS.escape(name)}"]`);
  if (!button || !document.querySelector(`[data-page-panel="${CSS.escape(name === "teachers" ? "students" : name)}"]`)) return null;
  const scope = button.closest(".teacher-only, .student-only");
  if (!scope) return "any";
  return scope.classList.contains("student-only") ? "student" : "admin";
}
/**
 * 지금 화면을 주소에 남긴다. 화면이 바뀌면 기록을 쌓아 뒤로 가기로 돌아갈 수 있게 한다.
 * @param {string} name - 화면 이름
 * @returns {void}
 */
function syncPageHash(name) {
  if (!pageHashReady || document.body.classList.contains("auth-open")) return;
  const hash = pageHash(name);
  if (location.hash === hash) return;
  // 다른 화면으로 옮길 때만 기록을 쌓는다. 같은 화면의 다른 표기(대메뉴만·예전 주소)는 바로잡기만 한다.
  const from = pageFromHash();
  if (from && from !== name) history.pushState(null, "", hash);
  else history.replaceState(null, "", location.pathname + location.search + hash);
}
/**
 * 주소에 적힌 화면을 연다. 학생 화면이면 학생 모드로, 선생님 화면이면 선생님 모드로 바꾼다.
 * @returns {boolean} 연 화면이 있으면 true
 */
function openPageFromHash() {
  const name = pageFromHash();
  const access = name ? pageRole(name) : null;
  if (!access || (access === "admin" && mobileQuery.matches)) return false;
  const wanted = access === "any" ? role : access;
  if (wanted !== role) { pageHashReady = false; applyRole(wanted); pageHashReady = true; }
  showPage(name);
  return true;
}
document.addEventListener("click", (event) => {
  const pageButton = event.target.closest("[data-page]");
  if (pageButton) showPage(pageButton.dataset.page);
});
document.querySelectorAll("[data-accordion-toggle]").forEach((button) => button.addEventListener("click", () => {
  const group = button.closest("[data-nav-group]");
  // 아이콘만 보이는 접힌 사이드바에서는 첫 하위 화면으로 바로 이동한다.
  if (document.body.classList.contains("sidebar-collapsed")) { showPage(group.querySelector("[data-page]").dataset.page); return; }
  if (group) group.classList.toggle("open");
}));

const recordBody = document.querySelector("#recordBody");
const filters = ["recordSearch","academyFilter","classFilter","categoryFilter","statusFilter"].map((id) => document.querySelector(`#${id}`));
let currentRecords = [];
/**
 * 채점 기록 날짜("MM.DD HH:MM")를 비교 가능한 ISO("2026-MM-DD")로 바꾼다.
 * @param {object} record - 채점 기록
 * @returns {string} ISO 날짜
 */
function recordDateISO(record) {
  const [month,day] = record.date.split(" ")[0].split(".");
  return `2026-${month}-${day}`;
}
function renderRecords() {
  const [search,academy,className,category,status] = filters.map((filter) => filter.value);
  const query = search.trim().toLowerCase();
  const from = document.querySelector("#recordDateFrom").value;
  const to = document.querySelector("#recordDateTo").value;
  const filtered = records.filter((record) => { const iso = recordDateISO(record); return (!query || `${record.student} ${record.paper}`.toLowerCase().includes(query)) && (academy === "all" || record.academy === academy) && (className === "all" || record.className === className) && (category === "all" || record.category === category) && (status === "all" || record.status === status) && (!from || iso >= from) && (!to || iso <= to); });
  currentRecords = filtered;
  document.querySelector("#recordCount").textContent = filtered.length;
  recordBody.innerHTML = filtered.map((record,index) => `<tr class="record-row" data-record-index="${index}"><td>${record.date}</td><td class="student-cell"><strong>${record.student}</strong><span>${record.grade}</span></td><td>${record.academy}<br>${record.className}</td><td>${record.category}</td><td class="paper-cell"><strong>${record.paper}</strong><span>${record.type === "mc" ? "객관식 시험" : "단답형 시험"}</span></td><td><span class="status ${record.status === "채점 완료" ? "done" : "review"}">${record.status}</span></td><td class="row-actions"><button class="detail-button" type="button">⋯</button></td></tr>`).join("");
}
filters.forEach((filter) => filter.addEventListener("input", renderRecords));
["recordDateFrom","recordDateTo"].forEach((id) => document.querySelector(`#${id}`).addEventListener("input", renderRecords));
document.querySelector("#recordReset").addEventListener("click", () => {
  document.querySelector("#recordSearch").value = "";
  ["academyFilter","classFilter","categoryFilter","statusFilter"].forEach((id) => { document.querySelector(`#${id}`).value = "all"; });
  document.querySelector("#recordDateFrom").value = "";
  document.querySelector("#recordDateTo").value = "";
  renderRecords();
});
recordBody.addEventListener("click", (event) => {
  const printButton = event.target.closest("[data-print-record]");
  if (printButton) { openPrintPreview(currentRecords[Number(printButton.dataset.printRecord)]); return; }
  const row = event.target.closest("[data-record-index]");
  if (!row) return;
  openExamDetail(currentRecords[Number(row.dataset.recordIndex)]);
});

function renderStaticCards() {
  const seenStudents = new Set();
  const students = records.filter((record) => { if (seenStudents.has(record.student)) return false; seenStudents.add(record.student); return true; });
  // 가입 승인을 마친 학생은 목록 앞에 '신규 가입'으로 보인다.
  const joined = accountStore.signups.filter((item) => item.type === "student" && item.status === "approved").reverse();
  // 데모 학생 계정 student@demo.com = 유재혁 (로그인 잠금 표시용)
  const lockOf = (email) => (email && accountStore.locks[email]?.lockedAt ? '<span class="account-badge locked">잠김</span>' : "");
  const mainAction = (name, email) => (email && accountStore.locks[email]?.lockedAt ? `<button class="unlock-button" type="button" data-unlock-email="${escapeHtml(email)}">잠금 해제</button>` : `<button type="button" data-student-detail="${escapeHtml(name)}">상세 보기</button>`);
  // 계정(이메일)이 있는 학생만 비밀번호를 재설정할 수 있다.
  const action = (name, email) => `<span class="manage-actions">${mainAction(name, email)}${email ? resetButton(name, email, "student") : ""}</span>`;
  const added = accountStore.users.filter((item) => item.role === "student").slice().reverse();
  document.querySelector("#studentCards").innerHTML = added.map((item) => `<article class="manage-card"><span class="avatar">${escapeHtml(item.name[0])}</span><div><h3>${escapeHtml(item.name)}${item.mustChange ? '<span class="account-badge first">첫 로그인 전</span>' : ""}${lockOf(item.email)}</h3><p>${escapeHtml(item.className)}</p><small>${escapeHtml(item.joinedAt)} 계정 추가</small></div>${action(item.name, item.email)}</article>`).join("") + joined.map((item) => `<article class="manage-card"><span class="avatar">${escapeHtml(item.name[0])}</span><div><h3>${escapeHtml(item.name)} <span class="new-badge">신규 가입</span>${lockOf(item.email)}</h3><p>${escapeHtml(item.className)}</p><small>${escapeHtml(item.decidedAt)} 승인</small></div>${action(item.name, item.email)}</article>`).join("") + students.map((record) => { const email = record.student === "유재혁" ? "student@demo.com" : null; const note = record.status === "검토 필요" ? "검토 필요 1건" : "최근 채점 완료"; return `<article class="manage-card"><span class="avatar">${record.student[0]}</span><div><h3>${record.student}${lockOf(email)}</h3><p>${record.className}</p><small>${note}</small></div>${action(record.student, email)}</article>`; }).join("");
  document.querySelector("#categoryCards").innerHTML = ["국어|맞춤법 · 고전 문학","영어|단어 · 숙어 · 문법","수학|일차방정식 · 분수와 소수 · 함수","과학|산화 환원 · 물질의 상태","사회|우리나라 지리 · 조선 시대"].map((item) => { const [title,units]=item.split("|"); return `<article class="category-card"><span>▦</span><h3>${title}</h3><p>${units}</p><button>카테고리 관리</button></article>`; }).join("");
}
/**
 * 시험지의 실제 문항 수. 저장한 문항이 있으면 그 수, 없으면 등록된 예시 문항 수.
 * @param {object} template - 시험지
 * @returns {number}
 */
function templateQuestionCount(template) {
  if (savedTemplateRegions[template.id]) return Object.keys(savedTemplateRegions[template.id]).length;
  return (templateQuestions[template.id] || []).length || template.count;
}
/**
 * 시험지 상태 배지 (작성 중 / 출제)
 * @param {string} status - draft | published
 * @returns {string} HTML
 */
function sheetStatusBadge(status) {
  return `<em class="sheet-status ${status}">${status === "published" ? "출제" : "작성 중"}</em>`;
}
/** @returns {object | undefined} 보고 있는 주관식 시험지 (새 양식 작성 중이면 없음) */
function currentSaTemplate() {
  return templates.find((item) => item.id === selectedTemplateId);
}
/** 확인 창에서 확인을 누르면 실행할 일 */
let sheetConfirmAction = null;
/**
 * 되돌릴 수 없는 일(출제·채점 제외·삭제) 전에 확인 창을 띄운다.
 * @param {{title: string, text: string, ok: string, danger?: boolean, onConfirm: Function}} options - 창 문구와 할 일
 * @returns {void}
 */
function openSheetConfirm({ title, text, ok, danger = false, onConfirm }) {
  document.querySelector("#sheetConfirmTitle").textContent = title;
  document.querySelector("#sheetConfirmText").textContent = text;
  const button = document.querySelector("#sheetConfirmOk");
  button.textContent = ok;
  button.className = danger ? "danger-button" : "primary-button";
  sheetConfirmAction = onConfirm;
  document.querySelector("#sheetConfirmModal").classList.remove("hidden");
}
/** @returns {void} 확인 창을 닫는다. */
function closeSheetConfirm() {
  sheetConfirmAction = null;
  document.querySelector("#sheetConfirmModal").classList.add("hidden");
}
/** 출제 확인 창 문구 */
const PUBLISH_TEXT = "출제하면 학생에게 보이고 업로드할 수 있습니다. 출제한 뒤에는 문항·정답·영역을 고칠 수 없고, 작성 중으로 되돌릴 수 없습니다.";
/** 채점 제외 확인 창 문구 */
const VOID_TEXT = "모든 학생이 이 문항을 맞은 것으로 처리하고, 이미 채점한 시험지 점수도 다시 계산합니다. 채점 제외는 되돌릴 수 없습니다.";
function renderTemplateList() {
  document.querySelector(".template-list-title small").textContent=`총 ${templates.length}개`;
  document.querySelector("#templateListItems").innerHTML=templates.map((template) => `<button class="template-item ${template.id === selectedTemplateId ? "active" : ""}" type="button" data-template-id="${template.id}"><span><strong>${template.name}</strong><small>${template.category} · ${templateQuestionCount(template)}문항</small></span>${sheetStatusBadge(template.status)}</button>`).join("");
}
/**
 * 채점 제외한 문항 표시 배지. (제외 버튼은 평소 화면 미리보기 위 '채점 제외' 줄에 있다)
 * @param {boolean} voided - 채점 제외했는지
 * @returns {string} HTML
 */
function voidBadgeMarkup(voided) {
  return voided ? '<em class="void-badge">채점 제외</em>' : "";
}
/** 휴지통 아이콘 (문항 삭제 버튼) */
const TRASH_ICON = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>';
/**
 * 문항 질문 줄 오른쪽 끝의 휴지통 버튼. 문항이 하나뿐이면 지울 수 없게 끈다. (주관식·객관식 공통)
 * @param {number} number - 문항 번호 (1부터)
 * @param {string} attr - 버튼에 붙일 data 속성
 * @param {boolean} only - 문항이 하나뿐인지
 * @returns {string} HTML
 */
function questionDeleteMarkup(number, attr, only) {
  const label = only ? "문항이 하나뿐이라 지울 수 없습니다" : `${number}번 문항 삭제`;
  return `<button class="question-delete" type="button" ${attr} aria-label="${label}" title="${label}" ${only ? "disabled" : ""}>${TRASH_ICON}</button>`;
}
function createQuestionMarkup(number) {
  const region=templateRegions[number] || { question:"문항 질문을 입력하세요.", answer:"" };
  const template=currentSaTemplate();
  const voided=Boolean(template?.voided?.includes(Number(number)));
  const voidMark=voidBadgeMarkup(voided);
  return `<div class="paper-question ${voided ? "voided" : ""}" data-paper-question="${number}"><label><span>${number}.</span><input class="paper-question-input" value="${region.question}" data-paper-question-input="${number}" />${voidMark}${questionDeleteMarkup(number, `data-delete-question="${number}"`, Object.keys(templateRegions).length === 1)}</label><div class="answer-row"><label class="ocr-region ${number === 1 ? "active" : ""}" data-region="${number}" style="width:${region.w}px;height:${region.h}px"><textarea class="paper-answer-input" placeholder="기준 답안 입력" data-paper-answer-input="${number}">${region.answer}</textarea><span class="resize-handle" data-resize-region="${number}" title="드래그하여 OCR 영역 크기 조절"></span></label></div></div>`;
}
/**
 * OCR 영역 옆 채점 기호 영역이 차지하는 폭(영역 폭 + 간격)을 구한다.
 * 답 영역 최대 너비를 제한할 때 빼주어 채점 영역이 종이 밖으로 넘어가지 않게 한다.
 * @param {HTMLElement} box - OCR 영역(.ocr-region) 요소
 * @returns {number} 예약할 폭(px)
 */
function gradeReserve(box) {
  const row=box.parentElement;
  const grade=row && row.querySelector(".grade-region");
  if (!grade) return 0;
  const gap=parseFloat(getComputedStyle(row).columnGap) || 0;
  return grade.offsetWidth + gap;
}
function bindTemplateRegionInputs() {
  document.querySelectorAll("[data-region]").forEach((button) => button.addEventListener("click", () => selectRegion(button)));
  document.querySelectorAll("[data-paper-question-input]").forEach((input) => input.addEventListener("input", () => { const number=input.dataset.paperQuestionInput; templateRegions[number].question=input.value; }));
  document.querySelectorAll("[data-paper-answer-input]").forEach((input) => input.addEventListener("focus", () => input.closest("[data-region]").click()));
  document.querySelectorAll("[data-paper-answer-input]").forEach((input) => input.addEventListener("input", () => { const number=input.dataset.paperAnswerInput; templateRegions[number].answer=input.value; }));
}
function selectRegion(button) {
  const region=templateRegions[button?.dataset.region];
  // 방금 지운 문항(삭제 버튼 클릭이 답 칸까지 올라옴)은 고를 수 없다.
  if (!region || !button.isConnected) return;
  document.querySelectorAll("[data-region]").forEach((item) => item.classList.toggle("active", item === button));
  document.querySelector("#selectedQuestion").textContent=button.dataset.region;
  document.querySelector("#regionAliases").value=region.aliases || "";
  const coordinateInputs=document.querySelectorAll(".region-editor .coordinate-grid input");
  [region.x,region.y,region.w,region.h].forEach((value,index) => coordinateInputs[index].value=value);
}
function syncOuterTemplatePreview() {
  const outer=document.querySelector("#printableTemplate");
  outer.querySelectorAll(".paper-question,.add-question").forEach((item) => item.remove());
  // 편집기에서는 문항 추가 버튼을 시험지 맨 아래에 둔다.
  outer.insertAdjacentHTML("beforeend",Object.keys(templateRegions).map((number) => createQuestionMarkup(number)).join("") + (inlineEditing ? '<button class="add-question" type="button" data-add-question>＋ 문항 추가</button>' : ""));
  outer.querySelectorAll("input,textarea").forEach((input) => input.setAttribute("readonly",""));
  outer.querySelectorAll("select").forEach((select) => select.setAttribute("disabled",""));
  outer.querySelectorAll("[data-region],input,select,button").forEach((element) => element.setAttribute("tabindex","-1"));
  const template=templates.find((item) => item.id === selectedTemplateId);
  if (template) template.count=Object.keys(templateRegions).length;
  renderTemplateList();
}
function savePersistedTemplate() {
  persistedTemplateRegions=structuredClone(templateRegions);
}
function reloadPersistedTemplate() {
  Object.keys(templateRegions).forEach((key) => delete templateRegions[key]);
  Object.assign(templateRegions,structuredClone(persistedTemplateRegions));
  syncOuterTemplatePreview();
}
function setInlineEditMode(enabled) {
  if (!enabled && inlineEditing) savePersistedTemplate();
  inlineEditing=enabled;
  document.body.classList.toggle("inline-editing",enabled);
  const outer=document.querySelector("#printableTemplate");
  outer.querySelectorAll("input,textarea").forEach((input) => enabled ? input.removeAttribute("readonly") : input.setAttribute("readonly",""));
  outer.querySelectorAll("select").forEach((select) => enabled ? select.removeAttribute("disabled") : select.setAttribute("disabled",""));
  document.querySelectorAll(".region-editor input").forEach((input) => { input.disabled = !enabled; });
  if (enabled) outer.querySelectorAll("[tabindex]").forEach((element) => element.removeAttribute("tabindex"));
  if (enabled) bindInlineTemplateEditor();
  syncSheetEditorOpen();
  if (enabled) syncSaAddButton();
  syncSaToolbar();
}
/** A4 한 장 (96dpi 기준 794×1123px). 쪽지시험은 무조건 한 장으로만 낸다. */
const A4_PAGE = { width:794, height:1123 };
/** 꽉 찼을 때 문항 추가 버튼 문구 */
const A4_FULL_TEXT = "A4 한 장이 가득 차서 문항을 더 넣을 수 없습니다";
/**
 * 편집기 시험지(A4 한 장)에서 마지막 문항 아래에 남은 높이. 맨 아래 문항 추가 버튼 자리는 뺀다. (주관식·객관식 공통)
 * @param {HTMLElement} paper - 시험지(.template-canvas)
 * @param {string} itemSelector - 문항 선택자
 * @param {string} addSelector - 문항 추가 버튼 선택자
 * @returns {number} px (넘쳤으면 음수)
 */
function paperFreeSpace(paper, itemSelector, addSelector) {
  const last=[...paper.querySelectorAll(itemSelector)].pop();
  if (!last) return Infinity;
  const add=paper.querySelector(addSelector);
  const addRoom=add ? add.offsetHeight + parseFloat(getComputedStyle(add).marginTop) : 0;
  const bottom=paper.getBoundingClientRect().top + paper.clientTop + paper.clientHeight - parseFloat(getComputedStyle(paper).paddingBottom);
  const lastBottom=last.getBoundingClientRect().top + last.offsetHeight + parseFloat(getComputedStyle(last).marginBottom);
  return Math.floor(bottom - addRoom - lastBottom);
}
/** @returns {number} 주관식 편집기 시험지에 남은 높이(px) */
function saFreeSpace() {
  return paperFreeSpace(document.querySelector("#printableTemplate"), ".paper-question", "[data-add-question]");
}
/**
 * 문항 추가 버튼을 남은 자리에 맞춰 켜고 끈다. 넘쳤으면 경고 문구. (주관식·객관식 공통)
 * @param {HTMLButtonElement | null} add - 문항 추가 버튼
 * @param {number} free - 남은 높이(px)
 * @param {number} need - 새 문항 하나에 필요한 높이(px)
 * @returns {void}
 */
function setAddButtonRoom(add, free, need) {
  if (!add) return;
  const full=free < need;
  add.disabled=full;
  add.classList.toggle("over",free < 0);
  add.textContent=free < 0 ? "A4 한 장을 넘었습니다 · 문항을 빼거나 칸 크기를 줄여주세요" : full ? A4_FULL_TEXT : "＋ 문항 추가";
}
/**
 * 기본 크기(답 칸 높이 54px) 문항 하나가 차지하는 높이. 지금 있는 문항으로 잰다.
 * @returns {number} px
 */
function saNewQuestionHeight() {
  const sample=document.querySelector("#printableTemplate .paper-question");
  const row=sample?.querySelector(".answer-row");
  if (!row) return 120;
  const grade=row.querySelector(".grade-region")?.offsetHeight ?? 42;
  return Math.ceil(sample.getBoundingClientRect().height - row.getBoundingClientRect().height + Math.max(54, grade) + parseFloat(getComputedStyle(sample).marginTop));
}
/**
 * 남은 자리에 맞춰 문항 추가 버튼을 켜고 끈다. 자리가 없으면 끄고 문구를 바꾼다.
 * @returns {void}
 */
function syncSaAddButton() {
  setAddButtonRoom(document.querySelector("#printableTemplate [data-add-question]"), saFreeSpace(), saNewQuestionHeight());
  scheduleLivePreview();
}
/**
 * 주관식·객관식 중 하나라도 편집 중이면 화면 전체 편집기를 연다. (평소 화면은 목록 + 미리보기만)
 * @returns {void}
 */
function syncSheetEditorOpen() {
  const open = inlineEditing || Boolean(mcDraft);
  document.body.classList.toggle("sheet-editor-open", open);
  // 편집기를 닫으면 큰 미리보기도 접는다. 열려 있으면 미리보기를 지금 내용으로.
  if (!open && document.body.classList.contains("sheet-preview-open")) setLivePreviewOpen(false);
  if (open) scheduleLivePreview();
}
/**
 * 상태에 맞춰 주관식 도구 버튼과 안내를 바꾼다. (편집 버튼은 편집기 오른쪽 위에 따로 있다)
 *   작성 중: 삭제 · 복사 · 인쇄 · 편집하기 · 출제 / 출제: 인쇄 · 복사해서 새 양식
 * @returns {void}
 */
function syncSaToolbar() {
  const published=currentSaTemplate()?.status === "published";
  document.querySelector("#saEdit").hidden=published;
  document.querySelector("#saRemove").hidden=published;
  document.querySelector("#saPublish").hidden=published;
  const copy=document.querySelector("#saCopy");
  copy.textContent=published ? "복사해서 새 양식" : "복사";
  copy.style.order=published ? "1" : "";
  document.querySelector("#saToolbarHint").textContent=published
    ? "출제한 시험지입니다. 학생에게 보이고 고칠 수 없습니다. 잘못 낸 문항은 아래 기준 답안에서 채점 제외하세요."
    : "작성 중입니다. 편집하기로 고치고, 다 만들면 출제하세요. 출제하면 학생에게 보이고 더 이상 고칠 수 없습니다.";
}
/**
 * 주관식 문항 저장 전 검사. 첫 번째 문제를 알려준다. (객관식과 같은 기준: 질문·답이 비어 있으면 저장하지 않음)
 * @returns {{message: string, number: string} | null} 문제가 없으면 null
 */
function validateTemplateRegions() {
  for (const [number, region] of Object.entries(templateRegions)) {
    const question=(region.question || "").trim();
    if (!question || question === "문항 질문을 입력하세요.") return { message:`${number}번 문항 질문을 입력해주세요.`, number };
    if (!(region.answer || "").trim()) return { message:`${number}번 문항 기준 답안을 입력해주세요.`, number };
  }
  return null;
}
/**
 * 검사에 걸린 문항을 선택하고 화면 가운데로 보여준다.
 * @param {{message: string, number: string}} problem - 검사 결과
 * @returns {void}
 */
function showTemplateProblem(problem) {
  const region=document.querySelector(`#printableTemplate [data-region="${problem.number}"]`);
  if (region) { selectRegion(region); region.scrollIntoView({ block:"center", behavior:"smooth" }); }
  sysToast(problem.message,true);
}
/** @returns {void} 지금 문항을 선택된 시험지에 보관하고 목록 문항 수를 맞춘다. */
function storeTemplateRegions() {
  savedTemplateRegions[selectedTemplateId]=structuredClone(templateRegions);
  renderTemplateList();
}
function bindInlineTemplateEditor() {
  const outer=document.querySelector("#printableTemplate");
  outer.querySelectorAll("[data-paper-question-input]").forEach((input) => input.addEventListener("input", () => { const number=input.dataset.paperQuestionInput; templateRegions[number].question=input.value; }));
  outer.querySelectorAll("[data-paper-answer-input]").forEach((input) => input.addEventListener("focus", () => selectRegion(input.closest("[data-region]"))));
  outer.querySelectorAll("[data-paper-answer-input]").forEach((input) => input.addEventListener("input", () => { const number=input.dataset.paperAnswerInput; templateRegions[number].answer=input.value; }));
  outer.querySelectorAll("[data-resize-region]").forEach((handle) => handle.addEventListener("pointerdown", (event) => startRegionResize(event,handle)));
  outer.querySelectorAll("[data-delete-question]").forEach((button) => button.addEventListener("click", (event) => {
    event.preventDefault();
    if (Object.keys(templateRegions).length === 1) return;
    delete templateRegions[button.dataset.deleteQuestion];
    const normalized={};
    Object.values(templateRegions).forEach((region,index) => normalized[index + 1]={ ...region, y:100 + (index + 1) * 89 });
    Object.keys(templateRegions).forEach((key) => delete templateRegions[key]);
    Object.assign(templateRegions,normalized);
    syncOuterTemplatePreview();
    setInlineEditMode(true);
  }));
}
/**
 * 드래그로 크기를 바꾸는 동안 문항 요약의 W·H 칸을 바로 맞춘다. (놓을 때까지 기다리지 않음)
 * @param {number} width - 영역 너비(px)
 * @param {number} height - 영역 높이(px)
 * @returns {void}
 */
function syncRegionSizeFields(width,height) {
  const coordinateInputs=document.querySelectorAll(".region-editor .coordinate-grid input");
  coordinateInputs[2].value=width; coordinateInputs[3].value=height;
}
/**
 * 답 영역 모서리를 끌어 OCR 영역 크기를 바꾼다.
 * @param {PointerEvent} event - 누른 이벤트
 * @param {HTMLElement} handle - 모서리 손잡이
 * @returns {void}
 */
function startRegionResize(event,handle) {
  event.preventDefault();
  event.stopPropagation();
  const number=handle.dataset.resizeRegion;
  const box=handle.closest("[data-region]");
  const paper=box.closest(".template-canvas");
  selectRegion(box);
  const startX=event.clientX, startY=event.clientY, startW=box.offsetWidth, startH=box.offsetHeight;
  const paperRect=paper.getBoundingClientRect();
  const boxRect=box.getBoundingClientRect();
  const paperStyle=getComputedStyle(paper);
  const maxW=Math.max(160,Math.floor(paperRect.right - parseFloat(paperStyle.paddingRight) - boxRect.left - gradeReserve(box)));
  // A4 한 장을 넘지 않게, 남은 자리만큼만 키울 수 있다.
  const maxH=Math.min(MAX_REGION_H,startH + Math.max(0,saFreeSpace()));
  const onMove=(moveEvent) => {
    const width=Math.min(maxW,Math.max(160,Math.round(startW + moveEvent.clientX - startX)));
    const height=Math.min(maxH,Math.max(34,Math.round(startH + moveEvent.clientY - startY)));
    box.style.width=`${width}px`; box.style.height=`${height}px`;
    templateRegions[number].w=width; templateRegions[number].h=height;
    syncRegionSizeFields(width,height);
    syncSaAddButton();
  };
  const onUp=() => { window.removeEventListener("pointermove",onMove); window.removeEventListener("pointerup",onUp); };
  window.addEventListener("pointermove",onMove); window.addEventListener("pointerup",onUp);
}
/**
 * 이름 OCR 영역의 왼쪽 손잡이를 끌어 너비를 바꾼다. (편집기에서만)
 * @param {PointerEvent} event - 누른 이벤트
 * @param {HTMLElement} nameRegion - 이름 영역
 * @returns {void}
 */
function startNameResize(event,nameRegion) {
  event.preventDefault();
  const startX=event.clientX, startW=nameRegion.offsetWidth;
  const heading=nameRegion.closest(".paper-heading");
  // 옆 분류 칸(카테고리·과목·판정 규칙)과 겹치지 않는 만큼만 넓힐 수 있다.
  const used=heading.querySelector(".paper-classification")?.offsetWidth ?? 0;
  const maxW=Math.max(130,heading.clientWidth - used - parseFloat(getComputedStyle(heading).columnGap || 14) - 2);
  const onMove=(moveEvent) => {
    studentNameRegion.w=Math.min(maxW,Math.max(130,Math.round(startW + startX - moveEvent.clientX)));
    nameRegion.style.width=`${studentNameRegion.w}px`;
    // 옆 분류 칸 때문에 덜 넓어질 수 있으니 실제로 보이는 너비를 저장한다. (인쇄·미리보기와 같게)
    studentNameRegion.w=Math.round(nameRegion.offsetWidth);
    nameRegion.style.width=`${studentNameRegion.w}px`;
    scheduleLivePreview();
  };
  const onUp=() => { window.removeEventListener("pointermove",onMove); window.removeEventListener("pointerup",onUp); };
  window.addEventListener("pointermove",onMove);
  window.addEventListener("pointerup",onUp);
}
function renderMyPapers() {
  const period = document.querySelector("#historyPeriod").value;
  const status = document.querySelector("#historyStatus").value;
  const filtered = myPapers.filter((paper) => {
    const matchesStatus = status === "all" || paper.status === status;
    const matchesPeriod = period === "all" || (historyPeriodType === "month" ? paper.date.startsWith(period) : getWeekKey(paper.date) === period);
    return matchesStatus && matchesPeriod;
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / papersPerPage));
  paperPage = Math.min(paperPage, totalPages);
  const visible = filtered.slice((paperPage - 1) * papersPerPage, paperPage * papersPerPage);
  document.querySelector("#myPaperCount").textContent = filtered.length;
  document.querySelector("#myPaperCards").innerHTML = visible.length ? visible.map((paper) => `<article class="paper-card"><div class="paper-thumb">${paperThumb(paper)}${paper.status === "채점 완료" ? '<b class="thumb-mark">○ ○ ○</b>' : ""}</div><div class="paper-info"><button class="secondary-button paper-original-btn" type="button" data-original-paper="${paper.id}">원본 보기</button><span class="card-tag">${paper.category}${paper.type === "mc" ? " · 객관식" : ""}</span><h3>${paper.title}</h3><p>${paper.uploaded} · <strong>${paper.status}</strong></p><div class="paper-actions">${paperActions(paper)}</div></div></article>`).join("") : '<p class="empty-history">조건에 맞는 시험지 이력이 없습니다.</p>';
  document.querySelector("#paperPagination").innerHTML = Array.from({ length:totalPages }, (_,index) => `<button class="${index + 1 === paperPage ? "active" : ""}" type="button" data-paper-page="${index + 1}">${index + 1}</button>`).join("");
}
/**
 * 시험지 카드의 미리보기 (올린 사진이 있으면 사진, 없으면 시험지 그림)
 * @param {object} paper - myPapers 항목
 * @returns {string} HTML
 */
function paperThumb(paper) {
  if (!paper.photo) return "<span>시험지</span>";
  return `<img src="${paper.photo}" alt="${escapeHtml(paper.title)} 올린 사진" />`;
}
/**
 * 시험지 카드의 버튼 (업로드 완료: 삭제·채점하기, 채점 중: 안내, 채점 완료: 결과 보기)
 * @param {object} paper - myPapers 항목
 * @returns {string} HTML
 */
function paperActions(paper) {
  if (paper.status === "업로드 완료") return `<button class="secondary-button paper-delete-btn" type="button" data-delete-paper="${paper.id}">삭제 후 재업로드</button><button class="primary-button" type="button" data-grade-paper="${paper.id}">채점하기</button>`;
  if (paper.status === "채점 중") return '<p class="paper-wait">채점하는 중입니다. 끝나면 결과를 볼 수 있어요.</p>';
  return `<button class="primary-button" type="button" data-result-paper="${paper.id}">채점 결과</button>`;
}
function getWeekKey(date) {
  const value = new Date(`${date}T00:00:00`);
  const first = new Date(value.getFullYear(), 0, 1);
  const week = Math.ceil((((value - first) / 86400000) + first.getDay() + 1) / 7);
  return `${value.getFullYear()}-${String(week).padStart(2,"0")}`;
}
function updateHistoryPeriodOptions() {
  const select = document.querySelector("#historyPeriod");
  if (historyPeriodType === "month") {
    const months = [...new Set(myPapers.map((paper) => paper.date.slice(0,7)))];
    select.innerHTML = '<option value="all">전체 월</option>' + months.map((month) => `<option value="${month}">${month.replace("-","년 ")}월</option>`).join("");
  } else if (historyPeriodType === "week") {
    const weeks = [...new Set(myPapers.map((paper) => getWeekKey(paper.date)))];
    select.innerHTML = '<option value="all">전체 주</option>' + weeks.map((week) => `<option value="${week}">${week.slice(0,4)}년 ${Number(week.slice(5))}주차</option>`).join("");
  } else select.innerHTML = '<option value="all">전체 기간</option>';
  paperPage = 1;
  renderMyPapers();
}

let qualityTimers = [];
function clearQualityTimers() { qualityTimers.forEach((id) => clearTimeout(id)); qualityTimers = []; }
/**
 * 촬영 품질 상태를 표시한다(warn=빨강 경고, ok=초록 정상).
 * @param {string} state - "warn" | "ok" | ""
 * @param {string} message - 안내 문구
 * @returns {void}
 */
function setCameraQuality(state, message) {
  const stage = document.querySelector(".camera-stage");
  if (stage) { stage.classList.remove("quality-warn","quality-ok"); if (state) stage.classList.add(`quality-${state}`); }
  const badge = document.querySelector("#recognitionBadge");
  badge.classList.toggle("success", state === "ok");
  badge.classList.toggle("warn", state === "warn");
  document.querySelector("#recognitionBadge strong").textContent = message;
}
function stopCamera() {
  clearQualityTimers();
  if (cameraStream) cameraStream.getTracks().forEach((track) => track.stop());
  cameraStream = undefined;
  document.querySelector("#cameraPreview").srcObject = null;
  const stage = document.querySelector(".camera-stage");
  if (stage) stage.classList.remove("quality-warn","quality-ok");
}
const uploadModal = document.querySelector("#uploadModal");
/** 데모 학생(유재혁)의 학년·학원·클래스 (채점 관리에 올라갈 때 쓴다) */
const DEMO_STUDENT = { grade:"고2", academy:"라온 학원", className:"고2 과학" };
/** 사진을 줄일 때 긴 변 최대 길이 (px) */
const PHOTO_MAX_EDGE = 1600;
/** 올릴 시험지 사진 (data URL, 아직 없으면 null) */
let pendingPhoto = null;
/**
 * 사진을 긴 변 1600px 이하 JPEG로 줄여 data URL로 만든다.
 * @param {CanvasImageSource} source - 이미지·영상
 * @param {number} width - 원본 너비
 * @param {number} height - 원본 높이
 * @returns {string} JPEG data URL
 */
function photoToDataUrl(source, width, height) {
  const scale = Math.min(1, PHOTO_MAX_EDGE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const context = canvas.getContext("2d");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.8);
}
/**
 * 올릴 사진을 정하고 미리보기·저장 버튼·안내를 맞춘다.
 * @param {string|null} dataUrl - 사진 (null이면 비움)
 * @returns {void}
 */
function setPendingPhoto(dataUrl) {
  pendingPhoto = dataUrl;
  const image = document.querySelector("#uploadPreviewImg");
  if (dataUrl) image.src = dataUrl; else image.removeAttribute("src");
  document.querySelector("#uploadPreview").hidden = !dataUrl;
  document.querySelector(".upload-zone").hidden = Boolean(dataUrl);
  document.querySelector("#saveUpload").disabled = !dataUrl;
  document.querySelector("#uploadHint").textContent = dataUrl ? "사진을 확인하고 업로드 저장을 눌러주세요." : "사진을 올리거나 찍으면 업로드할 수 있어요.";
}
/** @returns {void} 업로드 창을 닫고 카메라·사진을 정리한다. */
function closeUpload() { stopCamera(); setPendingPhoto(null); uploadModal.classList.add("hidden"); }
document.querySelectorAll("[data-open-upload]").forEach((button) => button.addEventListener("click", () => uploadModal.classList.remove("hidden")));
document.querySelectorAll("[data-close-upload]").forEach((button) => button.addEventListener("click", closeUpload));
document.querySelector("#paperFiles").addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    setPendingPhoto(photoToDataUrl(image, image.naturalWidth, image.naturalHeight));
  } catch { sysToast("사진을 열지 못했습니다. JPG·PNG 사진으로 다시 올려주세요.", true); }
  finally { URL.revokeObjectURL(url); }
});
// 시험지를 고르면 카테고리를 맞추고, 카테고리를 고르면 그 카테고리의 첫 시험지를 고른다.
document.querySelector("#uploadSheet").addEventListener("change", (event) => { document.querySelector("#uploadCategory").value = event.target.selectedOptions[0].dataset.category; });
document.querySelector("#uploadCategory").addEventListener("change", (event) => {
  const sheet = document.querySelector("#uploadSheet");
  const match = [...sheet.options].find((option) => option.dataset.category === event.target.value);
  if (match) sheet.value = match.value;
});
/**
 * 실시간 촬영 중인 화면을 사진으로 찍는다.
 * @returns {string|null} JPEG data URL (영상이 아직 없으면 null)
 */
function captureFrame() {
  const video = document.querySelector("#cameraPreview");
  return video.videoWidth ? photoToDataUrl(video, video.videoWidth, video.videoHeight) : null;
}
/** @returns {void} 촬영 화면을 찍어 바로 올린다. */
function captureAndSave() {
  const photo = captureFrame();
  if (photo) setPendingPhoto(photo);
  saveUploadedPaper();
}
/**
 * 고른 시험지와 사진으로 업로드 1건을 만들고 내 시험지로 간다. 사진이 없으면 올리지 않는다.
 * @returns {void}
 */
function saveUploadedPaper() {
  if (!pendingPhoto) { sysToast("사진을 올리거나 찍어주세요.", true); return; }
  const sheet = document.querySelector("#uploadSheet");
  const stamp = nowStamp();
  myPapers.unshift({ id:Date.now(), title:sheet.value, category:sheet.selectedOptions[0].dataset.category, uploaded:`${stamp.slice(5,7)}.${stamp.slice(8,10)} ${stamp.slice(11)}`, date:stamp.slice(0,10), status:"업로드 완료", photo:pendingPhoto });
  closeUpload();
  paperPage = 1;
  updateHistoryPeriodOptions();
  showPage("my-papers");
  sysToast("시험지를 올렸습니다. 사진을 확인하고 채점하기를 눌러주세요.");
}
/**
 * 학생이 채점을 시작한 시험지를 채점 관리 목록 맨 위에 올린다. (데모: 바로 채점 완료)
 * @param {object} paper - myPapers 항목
 * @returns {void}
 */
function addGradedRecord(paper) {
  const stamp = nowStamp();
  records.unshift({ date:`${stamp.slice(5,7)}.${stamp.slice(8,10)} ${stamp.slice(11)}`, student:document.querySelector("#profileName").textContent || "학생", ...DEMO_STUDENT, category:paper.category, paper:paper.title, score:paper.score, status:"채점 완료" });
  renderRecords();
}
/**
 * 촬영 품질을 실시간 검사하는 것처럼 상태를 진행하고, 인식 성공이 안정되면 자동 촬영·업로드한다.
 * @returns {void}
 */
function runQualityCheck() {
  clearQualityTimers();
  setCameraQuality("warn", "시험지를 프레임 안에 맞춰주세요");
  qualityTimers.push(setTimeout(() => setCameraQuality("warn", "기울기·흔들림을 확인하는 중…"), 1400));
  qualityTimers.push(setTimeout(() => { setCameraQuality("ok", "인식 성공 · 자동 촬영합니다"); document.querySelector("#capturePaper").disabled = false; }, 2700));
  qualityTimers.push(setTimeout(captureAndSave, 3800));
}
/**
 * 후면 카메라를 연결하고 품질 검사를 시작한다. 이미 연결돼 있으면 아무 작업도 하지 않는다.
 * @returns {Promise<void>}
 */
async function startCamera() {
  if (cameraStream) return;
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({ video:{ facingMode:{ ideal:"environment" } }, audio:false });
    const video=document.querySelector("#cameraPreview"); video.srcObject=cameraStream; await video.play();
    document.querySelector("#cameraPlaceholder").classList.add("hidden");
    runQualityCheck();
  } catch { setCameraQuality("warn", "카메라 권한을 확인해주세요"); }
}
document.querySelectorAll("[data-capture-tab]").forEach((tab) => tab.addEventListener("click", () => { document.querySelectorAll("[data-capture-tab]").forEach((item) => item.classList.toggle("active", item === tab)); document.querySelectorAll("[data-capture-panel]").forEach((panel) => panel.classList.toggle("hidden", panel.dataset.capturePanel !== tab.dataset.captureTab)); if (tab.dataset.captureTab === "camera" && mobileQuery.matches) startCamera(); }));
document.querySelector("#startCamera").addEventListener("click", startCamera);
document.querySelector("#capturePaper").addEventListener("click", captureAndSave);
document.querySelector("#saveUpload").addEventListener("click", saveUploadedPaper);
document.querySelector("[data-show-records]").addEventListener("click", () => { document.querySelector("#statusFilter").value="검토 필요"; renderRecords(); showPage("records"); });

document.querySelector("#myPaperCards").addEventListener("click", (event) => {
  const deleteButton=event.target.closest("[data-delete-paper]"), gradeButton=event.target.closest("[data-grade-paper]"), resultButton=event.target.closest("[data-result-paper]"), originalButton=event.target.closest("[data-original-paper]");
  if (deleteButton) { myPapers=myPapers.filter((paper) => paper.id !== Number(deleteButton.dataset.deletePaper)); renderMyPapers(); }
  if (originalButton) { const paper=myPapers.find((item) => item.id === Number(originalButton.dataset.originalPaper)); if (paper) showOriginalScan(paper); }
  if (gradeButton) { const paper=myPapers.find((item) => item.id === Number(gradeButton.dataset.gradePaper)); paper.status="채점 완료"; paper.score=80; addGradedRecord(paper); renderMyPapers(); showResultScan(paper); }
  if (resultButton) { const paper=myPapers.find((item) => item.id === Number(resultButton.dataset.resultPaper)); if (paper) showResultScan(paper); }
});
document.querySelector("#paperPagination").addEventListener("click", (event) => { const button=event.target.closest("[data-paper-page]"); if (!button) return; paperPage=Number(button.dataset.paperPage); renderMyPapers(); });
document.querySelectorAll("[data-period]").forEach((button) => button.addEventListener("click", () => { historyPeriodType=button.dataset.period; document.querySelectorAll("[data-period]").forEach((item) => item.classList.toggle("active", item === button)); updateHistoryPeriodOptions(); }));
document.querySelector("#historyPeriod").addEventListener("change", () => { paperPage=1; renderMyPapers(); });
document.querySelector("#historyStatus").addEventListener("change", () => { paperPage=1; renderMyPapers(); });
bindTemplateRegionInputs();
/** 편집기를 열 때의 상태: 취소하면 되돌리고, 고친 내용이 있는지 비교한다. */
let saEditStart = null;
/** 새 양식을 만들기 전에 보던 시험지 (새 양식을 취소하면 돌아간다) */
let saPrevTemplateId = null;
/** @returns {object | undefined} 편집기에서 고치는 주관식 시험지 (새 양식이면 작성 중 사본) */
function saEditingTemplate() {
  return draftTemplate ?? currentSaTemplate();
}
/**
 * 시험지 위 이름·분류 칸과 문항을 한 문자열로 만든다. (고친 내용이 있는지 비교용)
 * @returns {string}
 */
function saPaperState() {
  const outer=document.querySelector("#printableTemplate");
  const field=(selector) => outer.querySelector(selector)?.value ?? "";
  return JSON.stringify({ regions:templateRegions, name:field("[data-paper-title]"), category:field("[data-paper-category]"), subject:field("[data-paper-subject]"), rule:field("[data-paper-rule]"), nameW:studentNameRegion.w });
}
/**
 * 시험지 위 이름·분류 칸을 시험지 정보로 채운다.
 * @param {object} template - 주관식 시험지
 * @returns {void}
 */
function fillSaPaperFields(template) {
  const outer=document.querySelector("#printableTemplate");
  outer.querySelector("[data-paper-title]").value=template?.name ?? "";
  if (!template) return;
  outer.querySelector("[data-paper-category]").value=template.category;
  outer.querySelector("[data-paper-subject]").value=template.subject;
  outer.querySelector("[data-paper-rule]").value=template.judgeRule;
  // 이름 OCR 영역 너비는 시험지마다 저장한다. (없으면 기본 170px)
  studentNameRegion.w=template.nameW ?? 170;
  outer.querySelector("[data-name-region]").style.width=`${studentNameRegion.w}px`;
}
/**
 * 양식 편집 탭으로 돌려놓는다. (답안만 보기 탭에서 편집기를 열 때)
 * @returns {void}
 */
function showTemplateEditorTab() {
  document.querySelectorAll("[data-template-tab]").forEach((item) => item.classList.toggle("active",item.dataset.templateTab === "editor"));
  document.querySelectorAll("[data-template-panel]").forEach((panel) => panel.classList.toggle("hidden",panel.dataset.templatePanel !== "editor"));
}
/**
 * 화면 전체 편집기를 연다. (새 양식·편집하기 공통)
 * @returns {void}
 */
function openSaEditor() {
  showTemplateEditorTab();
  inlineEditing=true; // 먼저 켜야 시험지를 다시 그릴 때 문항 추가 버튼이 붙는다.
  syncOuterTemplatePreview();
  setInlineEditMode(true);
  saEditStart={ meta:{ ...saEditingTemplate() }, state:saPaperState() };
  selectRegion(document.querySelector('#printableTemplate [data-region="1"]'));
  document.querySelector("#printableTemplate").closest(".template-canvas-viewport").scrollTop=0;
}
function createBlankTemplate() {
  if (inlineEditing) { sysToast("편집 중입니다. 저장하거나 취소해주세요.", true); return; }
  const subject="과학";
  saPrevTemplateId=selectedTemplateId;
  draftTemplate={ id:Date.now(), name:"", category:"과학 · 산화 환원", subject, count:1, judgeRule:suggestJudgeRule(subject), status:"draft", voided:[] };
  selectedTemplateId=draftTemplate.id;
  Object.keys(templateRegions).forEach((key) => delete templateRegions[key]);
  templateRegions[1]={ question:"문항 질문을 입력하세요.", answer:"", aliases:"", x:72, y:189, w:420, h:54 };
  fillSaPaperFields(draftTemplate);
  openSaEditor();
  document.querySelector("#printableTemplate [data-paper-title]").focus();
}
/** @returns {void} 선택한 작성 중 시험지를 편집기로 연다. */
function startSaEdit() {
  if (inlineEditing) return;
  if (currentSaTemplate()?.status === "published") { sysToast("출제한 시험지는 고칠 수 없습니다. 복사해서 새 양식으로 만들어주세요.", true); return; }
  openSaEditor();
}
/** @returns {void} 편집기 내용을 저장하고 닫는다. (작성 중에는 빈 질문·정답도 저장, 출제할 때 검사) */
function saveSaEdit() {
  if (!inlineEditing) return;
  const outer=document.querySelector("#printableTemplate");
  const titleInput=outer.querySelector("[data-paper-title]");
  const name=titleInput.value.trim();
  if (!name) { sysToast("시험지 이름을 입력해주세요.", true); titleInput.focus(); return; }
  if (saFreeSpace() < 0) { sysToast("A4 한 장을 넘었습니다. 문항을 빼거나 답 칸 높이를 줄여주세요.", true); return; }
  const template=saEditingTemplate();
  const isNew=Boolean(draftTemplate);
  Object.assign(template, { name, category:outer.querySelector("[data-paper-category]").value, subject:outer.querySelector("[data-paper-subject]").value, judgeRule:outer.querySelector("[data-paper-rule]").value, nameW:studentNameRegion.w, count:Object.keys(templateRegions).length });
  if (isNew) { templates.unshift(draftTemplate); draftTemplate=null; }
  saEditStart=null;
  setInlineEditMode(false);
  titleInput.value=name;
  storeTemplateRegions();
  syncOuterTemplatePreview();
  selectRegion(outer.querySelector('[data-region="1"]'));
  renderSheetViews();
  sysToast(isNew ? "새 주관식 양식을 저장했습니다. 다 만들면 출제해주세요." : "저장했습니다.");
}
/** @returns {void} 고친 내용을 버리고 편집기를 닫는다. (새 양식이면 보던 시험지로 돌아간다) */
function discardSaEdit() {
  if (draftTemplate) { draftTemplate=null; selectedTemplateId=saPrevTemplateId; }
  else if (saEditStart) Object.assign(currentSaTemplate(), saEditStart.meta);
  saEditStart=null;
  inlineEditing=false;
  setInlineEditMode(false);
  loadTemplate(selectedTemplateId);
}
/** @returns {void} 취소. 고친 내용이 있으면 저장하지 않고 닫을지 먼저 묻는다. */
function cancelSaEdit() {
  if (!inlineEditing) return;
  if (saEditStart && saPaperState() === saEditStart.state) { discardSaEdit(); return; }
  openSheetConfirm({ title:"저장하지 않고 닫을까요?", text:"고친 내용이 모두 사라집니다.", ok:"닫기", danger:true, onConfirm:discardSaEdit });
}
/**
 * 편집기에서 문항을 하나 더한다. (시험지 맨 아래 버튼)
 * @returns {void}
 */
function addSaQuestion() {
  if (document.querySelector("#printableTemplate [data-add-question]")?.disabled) return;
  const number=Object.keys(templateRegions).length + 1;
  templateRegions[number]={ question:"문항 질문을 입력하세요.", answer:"", aliases:"", x:72, y:100 + number * 89, w:420, h:54 };
  syncOuterTemplatePreview();
  setInlineEditMode(true);
  const region=document.querySelector(`#printableTemplate [data-region="${number}"]`);
  selectRegion(region);
  region.scrollIntoView({ block:"center", behavior:"smooth" });
  document.querySelector(`#printableTemplate [data-paper-question-input="${number}"]`)?.focus();
}
/**
 * 출제한 주관식 시험지의 문항을 채점 제외한다. (확인 후)
 * @param {number} number - 문항 번호
 * @returns {void}
 */
function voidSaQuestion(number) {
  const template=currentSaTemplate();
  if (!template || template.status !== "published" || template.voided.includes(number)) return;
  openSheetConfirm({ title:`${number}번 문항을 채점 제외할까요?`, text:VOID_TEXT, ok:"채점 제외", danger:true, onConfirm:() => {
    template.voided.push(number);
    syncOuterTemplatePreview();
    selectRegion(document.querySelector(`#printableTemplate [data-region="${number}"]`));
    renderSheetViews();
    sysToast(`${number}번 문항을 채점 제외했습니다. 모두 정답으로 처리합니다.`);
  } });
}
document.querySelector("[data-new-template]").addEventListener("click", createBlankTemplate);
document.addEventListener("change", (event) => {
  const template = draftTemplate?.id === selectedTemplateId ? draftTemplate : currentSaTemplate();
  if (!template) return;
  const rule = event.target.closest("[data-paper-rule]");
  if (rule) { template.judgeRule = rule.value; template.judgeRuleManual = true; return; }
  const subject = event.target.closest("[data-paper-subject]");
  if (!subject || template.judgeRuleManual) return;
  template.judgeRule = suggestJudgeRule(subject.value);
  const select = subject.closest(".paper-classification")?.querySelector("[data-paper-rule]");
  if (select) select.value = template.judgeRule;
});
document.querySelector("#saEdit").addEventListener("click", startSaEdit);
document.querySelector("#saSave").addEventListener("click", saveSaEdit);
document.querySelector("#saCancel").addEventListener("click", cancelSaEdit);
document.querySelector("#saPrint").addEventListener("click", () => printTemplate(true));
document.querySelector("#saPublish").addEventListener("click", () => {
  const template=currentSaTemplate();
  if (!template || inlineEditing) return;
  const problem=validateTemplateRegions();
  if (problem) { showTemplateProblem(problem); return; }
  openSheetConfirm({ title:"출제할까요?", text:`"${template.name}" ${PUBLISH_TEXT}`, ok:"출제", onConfirm:() => {
    template.status="published";
    renderTemplateList(); syncSaToolbar(); syncOuterTemplatePreview(); renderSheetViews();
    sysToast("출제했습니다. 이제 학생에게 보이고, 더 이상 고칠 수 없습니다.");
  } });
});
document.querySelector("#saCopy").addEventListener("click", () => {
  const source=currentSaTemplate();
  if (!source || inlineEditing) return;
  const copy={ ...source, id:Date.now(), name:`${source.name} (복사본)`, status:"draft", voided:[] };
  savedTemplateRegions[copy.id]=structuredClone(templateRegions);
  templates.unshift(copy);
  loadTemplate(copy.id);
  sysToast("복사본을 만들었습니다. 작성 중 상태라 고칠 수 있습니다.");
});
document.querySelector("#saRemove").addEventListener("click", () => {
  const template=currentSaTemplate();
  if (!template || inlineEditing || template.status === "published") return;
  openSheetConfirm({ title:"시험지를 삭제할까요?", text:`"${template.name}" 양식과 문항을 모두 지웁니다. 되돌릴 수 없습니다.`, ok:"삭제", danger:true, onConfirm:() => {
    templates=templates.filter((item) => item.id !== template.id);
    delete savedTemplateRegions[template.id];
    loadTemplate(templates[0].id);
    sysToast("시험지를 삭제했습니다.");
  } });
});
/**
 * 등록된 시험지를 선택해 해당 문항을 미리보기에 로드한다.
 * @param {number} id - 시험지 id
 * @returns {void}
 */
function loadTemplate(id) {
  if (inlineEditing) { sysToast("편집 중입니다. 저장하거나 취소해주세요.", true); return; }
  selectedTemplateId = id;
  Object.keys(templateRegions).forEach((key) => delete templateRegions[key]);
  Object.assign(templateRegions, savedTemplateRegions[id] ? structuredClone(savedTemplateRegions[id]) : regionsFromQuestions(templateQuestions[id] || templateQuestions[1]));
  fillSaPaperFields(templates.find((item) => item.id === id));
  syncOuterTemplatePreview();
  savePersistedTemplate();
  selectRegion(document.querySelector('#printableTemplate [data-region="1"]'));
  syncSaToolbar();
  renderSheetViews();
}
document.querySelector("#templateListItems").addEventListener("click", (event) => { const button=event.target.closest("[data-template-id]"); if (!button) return; loadTemplate(Number(button.dataset.templateId)); });
document.querySelectorAll(".region-editor .coordinate-grid input").forEach((input, index) => {
  const key=["X","Y","W","H"][index];
  input.addEventListener("input", (event) => {
    const number=document.querySelector("#selectedQuestion").textContent;
    const box=document.querySelector(`#printableTemplate [data-region="${number}"]`);
    if (!box) return;
    const value=Number(event.target.value) || 0;
    const paper=box.closest(".template-canvas");
    const paperRect=paper.getBoundingClientRect();
    const boxRect=box.getBoundingClientRect();
    const paperStyle=getComputedStyle(paper);
    let constrained=value;
    if (key === "W") constrained=Math.min(Math.max(160,value),Math.max(160,Math.floor(paperRect.right - parseFloat(paperStyle.paddingRight) - boxRect.left - gradeReserve(box))));
    // 높이는 A4 한 장을 넘지 않게 남은 자리만큼만
    if (key === "H") constrained=Math.min(Math.max(34,value),MAX_REGION_H,box.offsetHeight + Math.max(0,saFreeSpace()));
    templateRegions[number][key.toLowerCase()]=constrained;
    event.target.value=constrained;
    if (key === "W") box.style.width=`${constrained}px`;
    if (key === "H") { box.style.height=`${constrained}px`; syncSaAddButton(); }
  });
});
document.querySelector("#regionAliases").addEventListener("input", (event) => { const number=document.querySelector("#selectedQuestion").textContent; if (templateRegions[number]) templateRegions[number].aliases=event.target.value; });
document.querySelector("#printableTemplate").addEventListener("click", (event) => {
  const voidButton=event.target.closest("[data-void-question]");
  if (voidButton) { voidSaQuestion(Number(voidButton.dataset.voidQuestion)); return; }
  if (event.target.closest("[data-add-question]") && inlineEditing) { addSaQuestion(); return; }
  const region=event.target.closest("[data-region]");
  if (region) selectRegion(region);
});
document.querySelector("#printableTemplate").addEventListener("pointerdown", (event) => {
  const handle=event.target.closest("[data-resize-name]");
  if (handle && inlineEditing) startNameResize(event,handle.closest("[data-name-region]"));
});
document.querySelector("[data-close-result]").addEventListener("click", () => document.querySelector("#resultModal").classList.add("hidden"));
const examAnswerBank = {
  "과학 · 산화 환원": [["전자를 잃는 반응을 무엇이라고 하는가?","산화"],["전자를 얻는 반응을 무엇이라고 하는가?","환원"],["원소의 산화 상태를 나타내는 값을 쓰시오.","산화수"],["산화와 환원이 동시에 일어나는 반응은?","산화 환원 반응"],["산소를 잃는 반응을 쓰시오.","환원"]],
  "중3 수학 · 일차방정식": [["2x + 3 = 11일 때 x의 값은?","4"],["3x − 5 = 10일 때 x의 값은?","5"],["x ÷ 2 = 3일 때 x의 값은?","6"],["4x = 2일 때 x의 값은?","1/2"],["5x + 2 = 3x + 8일 때 x의 값은?","3"]],
  "고1 영어 · 단어": [["'사과'를 영어로 쓰시오.","apple"],["'도서관'을 영어로 쓰시오.","library"],["'환경'을 영어로 쓰시오.","environment"],["'중요한'을 영어로 쓰시오.","important"],["'아이스크림'을 영어로 쓰시오.","ice cream"]],
  "국어 · 맞춤법": [["'몇 일'을 바르게 고쳐 쓰시오.","며칠"],["'어떻해'를 바르게 고쳐 쓰시오.","어떡해"],["'되요'를 바르게 고쳐 쓰시오.","돼요"],["'금새'를 바르게 고쳐 쓰시오.","금세"],["'설겆이'를 바르게 고쳐 쓰시오.","설거지"]],
  "사회 · 우리나라 지리": [["우리나라의 수도는?","서울"],["남한에서 가장 높은 산은?","한라산"],["남한에서 가장 긴 강은?","낙동강"],["우리나라에서 가장 큰 섬은?","제주도"],["울릉도 동남쪽에 있는 우리나라 섬은?","독도"]],
  "한국사 · 조선 시대": [["조선을 세운 왕은?","태조"],["훈민정음을 만든 왕은?","세종"],["1592년 일본이 조선을 침략한 전쟁은?","임진왜란"],["거북선을 만든 장군은?","이순신"],["조선의 기본 법전은?","경국대전"]],
  "수학 · 분수와 소수": [["1/2 + 1/4 = ?","3/4"],["0.3 × 4 = ?","1.2"],["3/5를 소수로 나타내시오.","0.6"],["2.5 ÷ 0.5 = ?","5"],["1/3 × 6 = ?","2"]],
  "과학 · 물질의 상태": [["액체가 기체로 변하는 현상은?","기화"],["기체가 액체로 변하는 현상은?","액화"],["고체가 액체로 변하는 현상은?","융해"],["물의 화학식을 쓰시오.","H₂O"],["고체가 바로 기체로 변하는 현상은?","승화"]],
  "고1 영어 · 숙어": [["'포기하다'를 뜻하는 숙어는?","give up"],["'찾다'를 뜻하는 숙어는?","look for"],["'돌보다'를 뜻하는 숙어는?","take care of"],["'~에 관심이 있다'를 뜻하는 숙어는?","be interested in"],["'(잠에서) 일어나다'를 뜻하는 숙어는?","get up"]],
  "국어 · 고전 문학": [["'춘향전'의 남자 주인공은?","이몽룡"],["허균이 쓴 것으로 알려진 한글 소설은?","홍길동전"],["'심청전'에서 심청이 몸을 던진 곳은?","인당수"],["'흥부전'에서 제비가 물어다 준 것은?","박씨"],["김만중이 쓴 소설로, 성진이 주인공인 작품은?","구운몽"]]
};
/**
 * 채점된 시험지 이미지(목업)를 만든다. photo=true면 학생 업로드 사진처럼 보이게 한다.
 * @param {object} record - 채점 관리 형태의 객체
 * @param {boolean} photo - 학생 업로드 사진 스타일 여부
 * @returns {string} 시험지 이미지 HTML
 */
function buildScanPaper(record, photo) {
  const set = examAnswerBank[record.category] || examAnswerBank["과학 · 산화 환원"];
  const total = set.length;
  const correct = Math.max(0,Math.min(total,Math.round(record.score / 100 * total)));
  const lines = set.map(([question,answer],index) => { const ok = index < correct; return `<div class="scan-line"><span class="scan-q">${index + 1}. ${question}</span><span class="scan-ans">${answer}</span><b class="scan-mark ${ok ? "ok" : "no"}">${ok ? "○" : "×"}</b></div>`; }).join("");
  return `<div class="scan-sheet ${photo ? "scan-photo" : ""}"><div class="scan-head"><strong>${record.paper}</strong><span>이름: ${record.student}</span></div>${lines}<b class="scan-score">${record.score}</b></div>`;
}
/**
 * 내 시험지(myPapers) 항목을 채점 관리 형태로 변환한다.
 * @param {object} paper - myPapers 항목
 * @returns {object} 채점 관리 형태 객체
 */
function paperToRecord(paper) {
  const record = mcPaperRecord(paper);
  if (record) return record;
  return { student: document.querySelector("#profileName").textContent || "학생", grade:"-", academy:"라온 학원", className:"-", category: paper.category, paper: paper.title, date: paper.uploaded, score: paper.score ?? 0, status: paper.status };
}
/**
 * 객관식 이력을 채점 기록으로 만든다. 점수만큼 앞 문항은 정답을, 나머지는 다른 번호를 칠한 것으로 본다. (데모)
 * @param {object} paper - myPapers 항목
 * @returns {object | null} 객관식이 아니면 null
 */
function mcPaperRecord(paper) {
  if (paper.type !== "mc") return null;
  return { student: document.querySelector("#profileName").textContent || "학생", grade:"-", academy:"라온 학원", className:"-", category: paper.category, paper: paper.title, date: paper.uploaded, score: paper.score ?? 0, status: paper.status, type:"mc", mcId:paper.mcId, grading:mcGrading(paper.mcId, paper.score, true) };
}
/**
 * 객관식 채점 상태(데모). 점수만큼 앞 문항은 정답 칸을, 나머지는 다른 칸을 칠한 것으로 본다.
 * 채점 전(검토 필요)이면 2번 문항은 두 칸을 칠해 판독이 애매한 것으로 둔다.
 * @param {number} mcId - 객관식 시험지 id
 * @param {number} score - 점수
 * @param {boolean} done - 채점 완료인지
 * @returns {Array<object>} 문항별 채점 상태
 */
function mcGrading(mcId, score, done) {
  const questions = mcQuestions[mcId] || [];
  const write = mcModeOf(mcTemplates.find((item) => item.id === mcId)) === "write";
  const correctCount = Math.round((score ?? 0) / 100 * questions.length);
  const marksOf = (list) => list.map((ci) => mcChoiceMarks[ci]).join(" ");
  return questions.map((item, index) => {
    const isCorrect = index < correctCount;
    const recognized = done || index !== 1;
    const wrong = (item.answers[0] + 1) % item.choices.length;
    let picks = [wrong];
    if (!recognized) picks = [...new Set([item.answers[0], wrong])];
    else if (isCorrect) picks = [...item.answers];
    let mark = null;
    if (recognized && isCorrect) mark = "o";
    else if (done) mark = "x";
    return { question:item.q, answer:marksOf(item.answers), studentAnswer:marksOf(picks) + (recognized ? "" : write ? " (숫자 두 개)" : " (두 개 표시)"), picks, isCorrect, recognized, mark };
  });
}
/**
 * 학생 업로드 사진(실제 시험지) 기준 채점 결과 모달을 채워 표시한다.
 * @param {object} paper - myPapers 항목
 * @returns {void}
 */
function showResultScan(paper) {
  const record = paperToRecord(paper);
  ensureGrading(record);
  document.querySelector("#resultModal h2").textContent = "채점 결과";
  setResultScan(record.type === "mc" ? mcStudentSheetHtml(record, true) : buildPrintSheet(record, record.grading.map((item) => item.mark), gradedScore(record), true));
  if (typeof csRenderResultExtras === "function") csRenderResultExtras(record);
  document.querySelector("#resultModal").classList.remove("hidden");
  fitResultScan();
}
/**
 * 학생이 업로드한 원본 시험지(채점 표시 없음)를 모달에 표시한다.
 * @param {object} paper - myPapers 항목
 * @returns {void}
 */
function showOriginalScan(paper) {
  const record = paperToRecord(paper);
  ensureGrading(record);
  document.querySelector("#resultModal h2").textContent = "원본 시험지";
  // 실제로 올린 사진이 있으면 그 사진을, 없으면(데모 이력) 시험지 그림을 보여준다.
  setResultScan(paper.photo ? `<img class="scan-photo-img" src="${paper.photo}" alt="${escapeHtml(paper.title)} 올린 사진" />` : record.type === "mc" ? mcStudentSheetHtml(record, false) : buildPrintSheet(record, record.grading.map(() => null), null, true));
  if (typeof csRenderResultExtras === "function") csRenderResultExtras(null);
  document.querySelector("#resultModal").classList.remove("hidden");
  fitResultScan();
}
/**
 * 원본 시험지·채점 결과 창에 시험지를 넣는다. (줄여서 맞출 수 있게 A4 폭 종이 틀에 담는다)
 * @param {string} html - 시험지 그림 또는 올린 사진
 * @returns {void}
 */
function setResultScan(html) {
  const stage = document.querySelector("#resultScan");
  stage.innerHTML = `<div class="result-fit"><div class="result-paper">${html}</div></div>`;
  // 사진은 불러온 뒤 크기를 알 수 있으니 다시 맞춘다.
  stage.querySelector("img")?.addEventListener("load", fitResultScan);
}
/**
 * 시험지 전체가 스크롤 없이 창 높이에 꽉 차도록 맞춘다(줄이거나 키움). 채점 결과면 오른쪽 칸(피드백·요청·면담) 자리를 뺀다.
 * 휴대폰 폭에서는 폭에만 맞추고 오른쪽 칸은 아래로 내린다.
 * @returns {void}
 */
function fitResultScan() {
  const modal = document.querySelector("#resultModal");
  const stage = document.querySelector("#resultScan");
  const paper = stage.querySelector(".result-paper");
  if (!paper || modal.classList.contains("hidden")) return;
  const fit = stage.querySelector(".result-fit");
  const extras = document.querySelector("#resultExtras");
  const narrow = innerWidth <= 600;
  const side = !narrow && extras.childElementCount ? extras.offsetWidth + 22 : 0;
  paper.style.transform = "none";
  const width = paper.offsetWidth, height = paper.offsetHeight;
  const box = modal.querySelector(".result-modal");
  const pad = parseFloat(getComputedStyle(box).paddingLeft) * 2;
  const roomW = (narrow ? box.clientWidth : innerWidth * 0.96) - pad - side;
  const roomH = narrow ? Infinity : stage.clientHeight;
  // 창 높이를 꽉 채우도록 키우기도 한다. (너무 커지지 않게 2배까지)
  const scale = Math.min(2, roomW / width, roomH / height);
  paper.style.transform = `scale(${scale})`;
  fit.style.width = `${Math.floor(width * scale)}px`;
  fit.style.height = `${Math.floor(height * scale)}px`;
}
window.addEventListener("resize", fitResultScan);
let gradingRecord = null;
const wrongAnswers = ["미정","해당없음","오답 표기","판독 불가"];
/**
 * 채점 관리에 문항별 채점 상태를 1회 생성한다.
 * 완료 상태면 정답/오답을 그대로, 아니면 자동채점(명확 인식 정답만 ○)을 기본 적용한다.
 * @param {object} record - 채점 관리
 * @returns {Array<object>} 문항별 채점 상태 배열
 */
function ensureGrading(record) {
  if (record.grading) return record.grading;
  if (record.type === "mc") { record.grading = mcGrading(record.mcId, record.score, record.status === "채점 완료"); return record.grading; }
  const set = examAnswerBank[record.category] || examAnswerBank["과학 · 산화 환원"];
  const correctCount = Math.max(0,Math.min(set.length,Math.round((record.score || 0) / 100 * set.length)));
  const done = record.status === "채점 완료";
  record.grading = set.map(([question,answer],index) => {
    const isCorrect = index < correctCount;
    const recognized = index !== 1;
    let mark = null;
    if (done && isCorrect) mark = "o";
    else if (recognized && isCorrect) mark = "o";
    return { question, answer, recognized, isCorrect, studentAnswer: isCorrect ? answer : wrongAnswers[index % wrongAnswers.length], mark };
  });
  return record.grading;
}
/**
 * 현재 ○ 개수로 점수를 계산한다.
 * @param {object} record - 채점 관리
 * @returns {number} 0~100 점수
 */
function gradedScore(record) {
  const list = ensureGrading(record);
  return Math.round(list.filter((item) => item.mark === "o").length / list.length * 100);
}
/**
 * 채점된 시험지 이미지(원본 + ○/× 마크) HTML을 만든다.
 * @param {object} record - 채점 관리
 * @param {Array<string|null>} marks - 문항별 마크 배열("o"/"x"/null)
 * @param {number} score - 표시할 점수
 * @returns {string} 시험지 이미지 HTML
 */
function scanHTML(record, marks, score) {
  const lines = record.grading.map((item,index) => `<div class="scan-line"><span class="scan-q">${index + 1}. ${item.question}</span><span class="scan-ans">${item.studentAnswer}</span><b class="scan-mark">${marks[index] === "o" ? "○" : marks[index] === "x" ? "×" : ""}</b></div>`).join("");
  const scoreTag = (score === null || score === undefined) ? "" : `<b class="scan-score">${score}</b>`;
  return `<div class="scan-sheet"><div class="scan-head"><strong>${record.paper}</strong><span>이름: ${record.student}</span></div>${lines}${scoreTag}</div>`;
}
/**
 * 채점 모달(자동채점 결과 / 수동채점 / 수동채점 결과)을 다시 그린다.
 * @returns {void}
 */
function renderGrading() {
  const record = gradingRecord;
  const list = ensureGrading(record);
  const manualScore = gradedScore(record);
  const autoMarks = list.map((item) => (item.recognized && item.isCorrect) ? "o" : null);
  const autoCount = autoMarks.filter((mark) => mark === "o").length;
  const autoScore = Math.round(autoCount / list.length * 100);
  const notDone = list.filter((item) => !item.mark).length;
  document.querySelector("#detailTitle").textContent = record.paper;
  document.querySelector("#detailMeta").innerHTML = `<span>${record.student} · ${record.grade}</span><span>${record.academy} · ${record.className}</span><span>${record.category}</span><span class="status-chip ${record.status === "채점 완료" ? "done" : "review"}">${record.status}</span>`;
  const autoSummary = notDone > 0
    ? `명확히 인식된 정답 <b>${autoCount}</b>문항을 자동으로 ○ 처리했어요.<br>채점이 완료되지 않은 <b>${notDone}</b>문항은 가운데에서 수동으로 채점해 주세요.`
    : `명확히 인식된 정답 <b>${autoCount}</b>문항을 자동으로 ○ 처리했어요.<br>모든 문항 채점이 완료되었어요.`;
  document.querySelector("#autoResult").innerHTML = `${buildPrintSheet(record, autoMarks, autoScore)}<p class="auto-summary">${autoSummary}</p>`;
  const rows = list.map((item,index) => `<div class="grade-row"><div class="grade-q"><span class="qn">${index + 1}</span><div><p>${item.question}</p><small>인식 답안: <b>${item.studentAnswer}</b> <em class="rec ${item.recognized ? "ok" : "warn"}">${item.recognized ? "명확 인식" : "확인 필요"}</em></small></div></div><div class="grade-actions"><button type="button" class="mark-btn o ${item.mark === "o" ? "active" : ""}" data-mark="o" data-q="${index}" aria-label="${index + 1}번 정답">○</button><button type="button" class="mark-btn x ${item.mark === "x" ? "active" : ""}" data-mark="x" data-q="${index}" aria-label="${index + 1}번 오답">×</button></div></div>`).join("");
  document.querySelector("#manualControl").innerHTML = `<div class="manual-box"><div class="grade-list">${rows}</div></div>`;
  document.querySelector("#manualResult").innerHTML = buildPrintSheet(record, list.map((item) => item.mark), manualScore);
  const done = record.status === "채점 완료";
  if (typeof csRenderGradeFeedback === "function") csRenderGradeFeedback(record);
  document.querySelector("#gradeFooter").innerHTML = `<span class="grade-note">${done ? "채점 완료됨 · 언제든 수정 가능" : "평가자가 완료를 눌러야 채점 완료됩니다"}</span><div class="grade-actions-end"><button type="button" class="secondary-button" data-open-print>🖨 인쇄</button><button type="button" class="primary-button" data-complete>${done ? "다시 완료" : "채점 완료"}</button></div>`;
}
/**
 * 채점 모달을 연다.
 * @param {object} record - 채점 관리 한 건
 * @returns {void}
 */
function openExamDetail(record) {
  if (!record) return;
  gradingRecord = record;
  ensureGrading(record);
  renderGrading();
  document.querySelector("#examDetailModal").classList.remove("hidden");
}
/**
 * 완료된 기록은 채점 수정이 즉시 표/이미지에 반영되도록 점수를 동기화한다.
 * @returns {void}
 */
function syncGradedRecord() {
  if (gradingRecord && gradingRecord.status === "채점 완료") { gradingRecord.score = gradedScore(gradingRecord); renderRecords(); }
}
const examDetailModal = document.querySelector("#examDetailModal");
document.querySelectorAll("[data-close-detail]").forEach((button) => button.addEventListener("click", () => examDetailModal.classList.add("hidden")));
examDetailModal.addEventListener("click", (event) => {
  if (event.target === examDetailModal) { examDetailModal.classList.add("hidden"); return; }
  if (!gradingRecord) return;
  const markButton = event.target.closest("[data-mark]");
  if (markButton) { const item = gradingRecord.grading[Number(markButton.dataset.q)]; const value = markButton.dataset.mark; item.mark = item.mark === value ? null : value; syncGradedRecord(); renderGrading(); return; }
  if (event.target.closest("[data-open-print]")) { openPrintPreview(gradingRecord); return; }
  if (event.target.closest("[data-complete]")) { gradingRecord.status = "채점 완료"; gradingRecord.score = gradedScore(gradingRecord); renderRecords(); renderGrading(); return; }
});
/**
 * 인쇄/미리보기용 3종(원본·자동채점·수동채점) 변형 데이터를 만든다.
 * @param {object} record - 채점 관리
 * @returns {Array<{key:string,label:string,marks:Array,score:(number|null)}>}
 */
function gradeVariants(record) {
  const list = ensureGrading(record);
  const autoMarks = list.map((item) => (item.recognized && item.isCorrect) ? "o" : null);
  const autoScore = Math.round(autoMarks.filter((mark) => mark === "o").length / list.length * 100);
  return [
    { key:"original", label:"채점되지 않은 원본 시험지", marks: list.map(() => null), score: null },
    { key:"auto", label:"자동채점된 시험지", marks: autoMarks, score: autoScore },
    { key:"manual", label:"수동채점까지 완료된 시험지", marks: list.map((item) => item.mark), score: gradedScore(record) }
  ];
}
/**
 * 원본 시험지에 채점 표시(○/×)를 얹은 인쇄용 시트 HTML을 만든다.
 * @param {object} record - 채점 관리
 * @param {Array<string|null>} marks - 문항별 마크 배열
 * @param {(number|null)} score - 표시할 점수(null이면 미표시)
 * @returns {string} 인쇄 시트 HTML
 */
/**
 * 문항 번호 위에 얹는 채점 표시 (주관식·객관식 공통). 선생님이 번호에 동그라미·빗금을 치는 자리.
 * @param {(string|null|undefined)} mark - "o" / "x" / 없음
 * @returns {string} HTML
 */
function qMarkHtml(mark) {
  if (mark !== "o" && mark !== "x") return "";
  return `<b class="q-mark">${mark === "o" ? "○" : "✕"}</b>`;
}
function buildPrintSheet(record, marks, score, photo) {
  if (record.type === "mc") return mcRecordSheetHtml(record, marks, score, photo);
  const lines = record.grading.map((item,index) => `<div class="print-line">${qMarkHtml(marks[index])}<div class="print-q">${index + 1}. ${item.question}</div><div class="print-answer-row"><span class="print-ans">${item.studentAnswer}</span></div></div>`).join("");
  return `<div class="print-sheet ${photo ? "print-photo" : ""}"><div class="fiducials"><i></i><i></i><i></i><i></i></div><div class="print-head"><div><strong>${record.paper}</strong><span>${record.category}</span></div><span>${record.student}</span></div><p class="print-sub">다음 문항의 답을 빈칸에 작성하세요.</p>${lines}${score === null || score === undefined ? "" : `<b class="print-score">${score}</b>`}</div>`;
}
/**
 * 선택한 변형을 인쇄한다.
 * @param {object} record - 채점 관리
 * @param {Array<string|null>} marks - 문항별 마크 배열
 * @param {(number|null)} score - 점수
 * @returns {void}
 */
function printVariant(record, marks, score) {
  document.querySelector("#printArea").innerHTML = buildPrintSheet(record, marks, score);
  document.body.classList.add("print-record");
  window.print();
}
window.addEventListener("afterprint", () => document.body.classList.remove("print-record"));
/**
 * 현재 시험지 양식(문항 + 빈 답란 + 채점 영역)을 원본 시험지 모양으로 인쇄 미리보기에 띄운다.
 * @param {boolean} printable - 미리보기에 인쇄 버튼을 둘지 (편집기의 '인쇄 미리보기'는 보기만)
 * @returns {void}
 */
function printTemplate(printable) {
  openSheetPrintPreview(saSheetHtml(), printable);
}
/**
 * 주관식 시험지 인쇄 모양(.print-sheet). 인쇄 미리보기·실시간 미리보기에 같이 쓴다. 편집기에서는 고치는 중인 내용으로.
 * @returns {string} HTML
 */
function saSheetHtml() {
  const scope = "#printableTemplate";
  // 편집기에서는 고치는 중인 이름으로 인쇄한다.
  const title = document.querySelector(`${scope} [data-paper-title]`)?.value.trim() || saEditingTemplate()?.name || "시험지";
  const category = document.querySelector(`${scope} [data-paper-category]`)?.value || "";
  const subject = document.querySelector(`${scope} [data-paper-subject]`)?.value || "";
  const lines = Object.entries(templateRegions).map(([number,region]) => `<div class="print-line"><div class="print-q">${number}. ${region.question}</div><div class="print-answer-row"><span class="print-ans print-blank" style="width:${region.w}px;height:${region.h}px"></span></div></div>`).join("");
  return `<div class="print-sheet"><div class="fiducials"><i></i><i></i><i></i><i></i></div><div class="print-head"><div><strong>${title}</strong><span>시험 카테고리: ${category}${subject ? ` · 과목: ${subject}` : ""}</span></div><span class="print-name">이름<b class="print-name-box" style="width:${studentNameRegion.w}px"></b></span></div><p class="print-sub">다음 문항의 답을 빈칸에 작성하세요.</p>${lines}</div>`;
}
/** 인쇄 미리보기에 띄운 시험지 (인쇄를 누르면 이걸 그대로 인쇄한다) */
let sheetPrintHtml = "";
/**
 * 시험지를 바로 인쇄하지 않고, 종이에 찍힐 모양을 미리보기 창으로 먼저 보여준다.
 * @param {string} html - 인쇄할 시험지 마크업(.print-sheet)
 * @param {boolean} printable - 인쇄 버튼을 둘지 (false면 보기만)
 * @returns {void}
 */
function openSheetPrintPreview(html, printable) {
  sheetPrintHtml = html;
  document.querySelector("#sheetPrintBody").innerHTML = html;
  document.querySelector("#sheetPrintGo").hidden = !printable;
  document.querySelector("#sheetPrintModal").classList.remove("hidden");
  fitSheetPrintPreview();
}
/**
 * 시험지 한 장 전체가 스크롤 없이 미리보기 창에 들어오도록 배율을 줄인다.
 * @returns {void}
 */
function fitSheetPrintPreview() {
  const stage = document.querySelector("#sheetPrintModal .sheet-print-stage");
  const paper = document.querySelector("#sheetPrintBody");
  const fit = stage.querySelector(".sheet-print-fit");
  // 창 폭은 종이 + 오른쪽 버튼 칸에 맞춘다. 높이를 꽉 채우되 화면 폭을 넘지 않게.
  const actions = stage.querySelector(".sheet-print-actions");
  const style = getComputedStyle(stage);
  const side = actions.offsetWidth + parseFloat(style.columnGap || 0);
  paper.style.transform = "none";
  const width = paper.offsetWidth, height = paper.offsetHeight;
  const roomW = innerWidth * 0.96 - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - side;
  const roomH = stage.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
  const scale = Math.min(2, roomW / width, roomH / height);
  paper.style.transform = `scale(${scale})`;
  fit.style.width = `${Math.floor(width * scale)}px`;
  fit.style.height = `${Math.floor(height * scale)}px`;
}
/**
 * 종이(A4 폭 794px로 그린 시험지)를 자리(stage) 안에 스크롤 없이 꽉 차도록 맞춘다(줄이거나 키움). fit은 줄어든 크기만큼의 자리.
 * @param {HTMLElement} stage - 종이를 놓을 곳 (안쪽 여백 포함)
 * @param {HTMLElement} fit - 줄어든 종이 크기의 틀
 * @param {HTMLElement} paper - 종이
 * @returns {void}
 */
function fitPaperInto(stage, fit, paper) {
  paper.style.transform = "none";
  const width = paper.offsetWidth, height = paper.offsetHeight;
  const style = getComputedStyle(stage);
  const roomW = stage.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const roomH = stage.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
  // 해상도와 상관없이 높이(또는 폭)를 꽉 채운다. 큰 화면(WQHD 등)에서는 원래 크기보다 키운다. (2배까지)
  const scale = Math.min(2, roomW / width, roomH / height);
  paper.style.transform = `scale(${scale})`;
  fit.style.width = `${Math.floor(width * scale)}px`;
  fit.style.height = `${Math.floor(height * scale)}px`;
}
window.addEventListener("resize", () => {
  if (!document.querySelector("#sheetPrintModal").classList.contains("hidden")) fitSheetPrintPreview();
  if (document.body.classList.contains("sheet-editor-open")) { sizeLivePreviewColumn(); renderLivePreview(); }
});

/* ── 편집기 실시간 인쇄 미리보기: 오른쪽 칸 아래 축소본 → 누르면 모달이 오른쪽으로 넓어지며 크게 ── */
/** 입력이 이어질 때 미리보기를 매번 다시 그리지 않도록 잠깐 모았다 그린다. */
let livePreviewTimer = 0;
/** @returns {HTMLElement | null} 지금 열린 시험지 화면 (주관식·객관식) */
function activeSheetPanel() {
  return document.querySelector('.app-page.active:is([data-page-panel="templates"], [data-page-panel="templates-mc"])');
}
/** @returns {string} 편집 중인 시험지의 인쇄 모양 (편집 중이 아니면 빈 문자열) */
function editingSheetHtml() {
  if (inlineEditing) return saSheetHtml();
  return mcDraft ? mcSheetHtml(mcDraft.template, mcDraft.questions) : "";
}
/** @returns {void} 입력·문항 변경 뒤 미리보기를 곧 다시 그린다. */
function scheduleLivePreview() {
  if (!document.body.classList.contains("sheet-editor-open")) return;
  clearTimeout(livePreviewTimer);
  livePreviewTimer = setTimeout(renderLivePreview, 120);
}
/** @returns {void} 축소본과(펼쳤으면) 큰 미리보기를 지금 내용으로 그린다. */
function renderLivePreview() {
  const panel = activeSheetPanel();
  const html = editingSheetHtml();
  if (!panel || !html) return;
  const thumb = panel.querySelector(".live-thumb .live-paper");
  const sheet = panel.querySelector(".live-thumb-sheet");
  if (thumb && sheet?.clientWidth) {
    thumb.innerHTML = html;
    thumb.style.transform = `scale(${sheet.clientWidth / A4_PAGE.width})`;
  }
  if (document.body.classList.contains("sheet-preview-open")) {
    const stage = panel.querySelector(".live-preview-stage");
    const paper = stage.querySelector(".live-paper");
    paper.innerHTML = html;
    fitPaperInto(stage, stage.querySelector(".live-preview-fit"), paper);
  }
}
/**
 * 큰 미리보기 칸 폭: 화면 높이에 A4가 꽉 차는 폭, 단 편집 시험지 칸이 너무 좁아지지 않게.
 * @returns {void}
 */
function sizeLivePreviewColumn() {
  const byHeight = Math.round((innerHeight - 100) * A4_PAGE.width / A4_PAGE.height) + 40;
  // 편집 시험지(A4 폭 794 + 여백 32)가 먼저 다 들어가고, 남는 폭을 미리보기에 준다.
  const room = innerWidth - 48 - 320 - (A4_PAGE.width + 32);
  document.body.style.setProperty("--live-preview-w", `${Math.max(380, Math.min(byHeight, room))}px`);
}
/**
 * 큰 미리보기를 펼치거나 접는다. 펼치면 모달이 오른쪽으로 넓어진다.
 * @param {boolean} open - 펼칠지
 * @returns {void}
 */
function setLivePreviewOpen(open) {
  document.body.classList.toggle("sheet-preview-open", open);
  if (open) sizeLivePreviewColumn();
  renderLivePreview();
}
document.addEventListener("click", (event) => {
  if (event.target.closest("[data-live-preview-open]")) setLivePreviewOpen(true);
  else if (event.target.closest("[data-live-preview-close]")) setLivePreviewOpen(false);
});
/* ── 평소 화면 미리보기: 실제 인쇄될 시험지 한 장을 스크롤 없이, 누르면 크게 ── */
/**
 * 평소 화면(목록 + 미리보기)의 시험지 미리보기를 그린다. 편집기를 연 동안·안 보이는 화면은 건너뛴다.
 * @returns {void}
 */
function renderSheetViews() {
  if (document.body.classList.contains("sheet-editor-open")) return;
  syncSheetPageHeight();
  document.querySelectorAll("[data-sheet-view]").forEach((view) => {
    if (!view.offsetParent) return;
    const mc = view.dataset.sheetView === "templates-mc";
    const { template, questions } = mcCurrent();
    const paper = view.querySelector(".sheet-view-paper");
    paper.innerHTML = mc ? mcSheetHtml(template, questions) : saSheetHtml();
    renderSheetInfo(view, mc);
    const stage = view.querySelector(".sheet-view-stage");
    fitPaperInto(stage, stage.querySelector(".sheet-view-fit"), paper);
  });
}
/**
 * 시험지 관리 화면의 목록·미리보기 높이를 화면 아래까지 채운다. (위쪽 줄을 없앤 만큼 시험지가 커진다)
 * 아래 바닥글 자리(72px)만 남긴다.
 * @returns {void}
 */
function syncSheetPageHeight() {
  const workspace = activeSheetPanel()?.querySelector(".template-workspace");
  if (!workspace) return;
  const top = workspace.getBoundingClientRect().top + scrollY;
  document.documentElement.style.setProperty("--sheet-page-h", `${Math.max(420, Math.floor(innerHeight - top - 72))}px`);
}
/**
 * 미리보기 오른쪽 칸: 시험지 이름·상태·분류, 기준 답안 목록. 출제한 시험지는 답안 줄 끝에 채점 제외.
 * @param {HTMLElement} view - 미리보기 자리
 * @param {boolean} mc - 객관식인지
 * @returns {void}
 */
function renderSheetInfo(view, mc) {
  const template = mc ? mcTemplates.find((item) => item.id === mcSelectedId) : currentSaTemplate();
  const published = template?.status === "published";
  const items = mc
    ? (mcQuestions[mcSelectedId] || []).map((item) => ({ q:mcEscape(item.q), a:item.answers.map((ci) => mcChoiceMarks[ci]).join(" ") || "-" }))
    : Object.values(templateRegions).map((region) => ({ q:mcEscape(region.question), a:mcEscape(region.answer) || "-", aliases:mcEscape(region.aliases || "") }));
  view.querySelector("[data-info-title]").textContent = template?.name || "시험지";
  view.querySelector("[data-info-status]").innerHTML = sheetStatusBadge(template?.status);
  view.querySelector("[data-info-meta]").textContent = mc ? `${template?.category || ""} · ${template?.choiceCount || ""}지선다 · ${MC_MODE_LABEL[mcModeOf(template)]} · ${items.length}문항` : `${template?.category || ""} · ${items.length}문항`;
  const attr = mc ? "data-mc-void" : "data-void-question";
  view.querySelector("[data-answer-list]").innerHTML = items.map((item, i) => {
    const number = i + 1;
    const voided = Boolean(template?.voided?.includes(number));
    const action = !published ? "" : voided
      ? '<em class="void-chip done" title="채점 제외한 문항 · 모두 정답 처리">제외됨</em>'
      : `<button class="void-chip" type="button" ${attr}="${number}" title="${number}번 문항을 채점 제외 (되돌릴 수 없음)">채점 제외</button>`;
    return `<li class="${voided ? "voided" : ""}"><b>${number}</b><span class="sheet-answer-q" title="${item.q}">${item.q || "(질문 없음)"}</span><span class="sheet-answer-a">${item.a}${item.aliases ? `<small>${item.aliases}</small>` : ""}</span>${action}</li>`;
  }).join("");
}
document.addEventListener("click", (event) => {
  const zoom = event.target.closest("[data-sheet-zoom]");
  if (zoom) { openSheetPrintPreview(zoom.querySelector(".sheet-view-paper").innerHTML, true); return; }
  const saVoid = event.target.closest(".sheet-answers [data-void-question]");
  if (saVoid) { voidSaQuestion(Number(saVoid.dataset.voidQuestion)); return; }
  const mcVoid = event.target.closest(".sheet-answers [data-mc-void]");
  if (mcVoid) voidMcQuestion(Number(mcVoid.dataset.mcVoid));
});
document.addEventListener("pagechange", () => requestAnimationFrame(renderSheetViews));
window.addEventListener("resize", renderSheetViews);
// 편집기 안에서 입력하면 미리보기도 따라 바뀐다.
["input", "change"].forEach((type) => document.addEventListener(type, scheduleLivePreview));
/** @returns {void} 인쇄 미리보기를 닫는다. */
function closeSheetPrintPreview() {
  document.querySelector("#sheetPrintModal").classList.add("hidden");
}
document.querySelectorAll("[data-sheet-print-close]").forEach((button) => button.addEventListener("click", closeSheetPrintPreview));
document.querySelector("#sheetPrintModal").addEventListener("click", (event) => { if (event.target.id === "sheetPrintModal") closeSheetPrintPreview(); });
document.querySelector("#sheetPrintGo").addEventListener("click", () => {
  closeSheetPrintPreview();
  document.querySelector("#printArea").innerHTML = sheetPrintHtml;
  document.body.classList.add("print-record");
  window.print();
});
let printRecordRef = null;
let printSelectedIndex = 2;
/**
 * 인쇄 미리보기 모달을 연다.
 * @param {object} record - 채점 관리
 * @returns {void}
 */
function openPrintPreview(record) {
  if (!record) return;
  printRecordRef = record;
  printSelectedIndex = 2;
  renderPrintPreview();
  document.querySelector("#printPreviewModal").classList.remove("hidden");
}
/**
 * 인쇄 미리보기 3종 카드를 다시 그린다.
 * @returns {void}
 */
function renderPrintPreview() {
  const record = printRecordRef;
  document.querySelector("#printOptions").innerHTML = gradeVariants(record).map((variant,index) => `<button type="button" class="print-option ${index === printSelectedIndex ? "selected" : ""}" data-print-option="${index}"><span class="po-label"><b>${index + 1}</b> ${variant.label}</span><div class="po-preview">${buildPrintSheet(record, variant.marks, variant.score)}</div></button>`).join("");
}
const printPreviewModal = document.querySelector("#printPreviewModal");
document.querySelectorAll("[data-close-print]").forEach((button) => button.addEventListener("click", () => printPreviewModal.classList.add("hidden")));
printPreviewModal.addEventListener("click", (event) => {
  if (event.target === printPreviewModal) { printPreviewModal.classList.add("hidden"); return; }
  const option = event.target.closest("[data-print-option]");
  if (option) { printSelectedIndex = Number(option.dataset.printOption); renderPrintPreview(); return; }
  // 인쇄 창을 닫거나 취소해도 선택 인쇄 창은 그대로 둔다. (인쇄할 때는 인쇄용 시험지만 찍힌다)
  if (event.target.closest("[data-do-print]")) { const variant = gradeVariants(printRecordRef)[printSelectedIndex]; printVariant(printRecordRef, variant.marks, variant.score); return; }
});
document.querySelector("#studentCards").addEventListener("click", (event) => {
  const button = event.target.closest("[data-student-detail]");
  if (!button) return;
  csOpenStudentDetail(button.dataset.studentDetail);
});
const mobileQuery = globalThis.matchMedia("(max-width: 600px)");
let desktopRole = "admin";
/**
 * 화면 모드(선생님/학생)를 적용한다. 모바일 폭에서는 항상 학생 모드로 고정한다.
 * @param {string} nextRole - 적용할 역할("admin" 또는 "student")
 * @returns {void}
 */
function applyRole(nextRole, keepPage = false) {
  if (!mobileQuery.matches) desktopRole=nextRole;
  role=mobileQuery.matches ? "student" : nextRole; const student=role === "student";
  document.body.classList.toggle("student-mode", student);
  document.querySelectorAll("[data-role]").forEach((item) => item.classList.toggle("active", item.dataset.role === role));
  document.querySelector("#profileName").textContent=student ? "유재혁" : "전선생";
  document.querySelector(".profile-button .avatar").textContent=student ? "유" : "전";
  document.querySelector("#profileRole").textContent=student ? "student account" : "academy admin";
  const collapsedToggle=document.querySelector("[data-collapsed-role-toggle]");
  const tooltip=student ? "선생님 모드로 전환" : "학생 모드로 전환";
  collapsedToggle.dataset.tooltip=tooltip;
  collapsedToggle.setAttribute("aria-label",tooltip);
  // 뷰포트 변화로 역할이 되돌아온 경우(keepPage)에는 보던 화면을 유지한다. 그 역할에서 볼 수 없는 화면이면 기본 화면으로.
  const current = document.body.dataset.currentPage;
  const panel = current && document.querySelector(`[data-page="${current}"]`);
  const allowed = panel && !panel.classList.contains(student ? "teacher-only" : "student-only");
  showPage(keepPage && allowed ? current : (student ? "my-papers" : "dashboard"));
}
document.querySelectorAll("[data-role]").forEach((button) => button.addEventListener("click", () => applyRole(button.dataset.role)));
document.querySelector("[data-collapsed-role-toggle]").addEventListener("click", () => applyRole(role === "student" ? "admin" : "student"));
/**
 * 뷰포트가 모바일/데스크톱 사이로 바뀔 때 역할을 다시 적용한다.
 * 모바일이면 학생 모드로, 데스크톱이면 마지막으로 선택한 데스크톱 역할로 복귀한다.
 * 역할이 그대로면(인쇄할 때 너비가 바뀌는 경우 등) 보고 있던 화면을 유지한다.
 * @returns {void}
 */
function syncRoleToViewport() {
  if (document.body.classList.contains("print-record")) return;
  const next = mobileQuery.matches ? "student" : desktopRole;
  if (next !== role) applyRole(next, true);
}
if (mobileQuery.addEventListener) mobileQuery.addEventListener("change", syncRoleToViewport);
else mobileQuery.addListener(syncRoleToViewport);
document.querySelector("[data-sidebar-toggle]").addEventListener("click", (event) => {
  const collapsed=document.body.classList.toggle("sidebar-collapsed");
  event.currentTarget.setAttribute("aria-expanded",String(!collapsed));
  event.currentTarget.setAttribute("aria-label",collapsed ? "사이드바 펼치기" : "사이드바 접기");
});
const mcTemplates = [
  { id:1, name:"산화 환원 객관식 미니테스트", category:"과학 · 산화 환원", subject:"과학", choiceCount:4, answerMode:"mark", status:"published", voided:[] },
  { id:2, name:"영어 문법 객관식", category:"고1 영어 · 문법", subject:"영어", choiceCount:4, answerMode:"write", status:"published", voided:[] },
  { id:3, name:"수학 개념 객관식", category:"중3 수학 · 함수", subject:"수학", choiceCount:5, answerMode:"mark", status:"draft", voided:[] }
];
/** 문항별 질문·보기·정답(보기 순번, 여러 개 가능) */
const mcQuestions = {
  1: [
    { q:"전자를 잃는 반응을 무엇이라 하는가?", choices:["환원", "산화", "중화", "연소"], answers:[1] },
    { q:"전자를 얻는 반응을 무엇이라 하는가?", choices:["산화", "환원", "분해", "치환"], answers:[1] },
    { q:"원소의 산화 상태를 나타내는 값은?", choices:["원자량", "산화수", "몰수", "질량수"], answers:[1] },
    { q:"산화와 환원이 동시에 일어나는 반응은?", choices:["중화 반응", "산화 환원 반응", "분해 반응", "앙금 생성"], answers:[1] },
    { q:"산화 반응을 모두 고르시오.", choices:["철이 녹스는 반응", "구리가 산소와 결합", "산화 구리가 구리로", "메테인이 연소"], answers:[0, 1, 3] }
  ],
  2: [
    { q:"She ___ to school every day. 빈칸에 알맞은 것은?", choices:["go", "goes", "going", "gone"], answers:[1] },
    { q:"동사의 과거형이 바르게 짝지어진 것은?", choices:["eat - eated", "go - went", "see - seed", "run - runned"], answers:[1] },
    { q:"He is taller ___ me. 빈칸에 알맞은 것은?", choices:["then", "than", "that", "as"], answers:[1] },
    { q:"child의 복수형은?", choices:["childs", "children", "childrens", "childes"], answers:[1] },
    { q:"I have ___ apple. 빈칸에 알맞은 것은?", choices:["a", "an", "many", "two"], answers:[1] }
  ],
  3: [
    { q:"소수를 모두 고르시오.", choices:["4", "2", "3", "9", "1"], answers:[1, 2] },
    { q:"y = 2x + 1의 기울기는?", choices:["1", "2", "3", "-2", "1/2"], answers:[1] },
    { q:"정삼각형의 한 내각의 크기는?", choices:["45°", "60°", "90°", "120°", "30°"], answers:[1] },
    { q:"원의 넓이를 구하는 식은?", choices:["2πr", "πr²", "πd", "r²", "2r"], answers:[1] },
    { q:"(−3)²의 값은?", choices:["−9", "9", "6", "−6", "3"], answers:[1] }
  ]
};
const mcChoiceMarks = ["①","②","③","④","⑤"];
const mcCategories = ["국어 · 맞춤법","국어 · 고전 문학","고1 영어 · 단어","고1 영어 · 숙어","고1 영어 · 문법","중3 수학 · 일차방정식","수학 · 분수와 소수","중3 수학 · 함수","과학 · 산화 환원","과학 · 물질의 상태","사회 · 우리나라 지리","한국사 · 조선 시대"];
let mcSelectedId = 1;
let mcSelectedQ = 0;
/** 편집 중인 시험지 사본 (편집 중이 아니면 null). 저장해야 원본에 반영된다. */
let mcDraft = null;
/**
 * 화면에 쓸 문자열의 특수 문자를 바꾼다. (입력값을 value·본문에 넣을 때)
 * @param {string} text - 원본
 * @returns {string}
 */
function mcEscape(text) {
  return String(text ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
}
/**
 * 지금 보여줄 시험지 정보와 문항. 편집 중이면 사본을 돌려준다.
 * @returns {{template: object, questions: Array<object>}}
 */
function mcCurrent() {
  if (mcDraft) return { template:mcDraft.template, questions:mcDraft.questions };
  return { template:mcTemplates.find((item) => item.id === mcSelectedId), questions:mcQuestions[mcSelectedId] || [] };
}
/**
 * 객관식 등록 시험지 목록을 렌더링한다. 새 양식을 작성 중이면 맨 위에 작성 중 항목을 보여준다.
 * @returns {void}
 */
function renderMcList() {
  document.querySelector('[data-page-panel="templates-mc"] .template-list-title small').textContent = `총 ${mcTemplates.length}개`;
  const drafting = mcDraft?.isNew ? `<button class="template-item active" type="button" disabled><span><strong>${mcEscape(mcDraft.template.name) || "새 객관식 양식"}</strong><small>작성 중 · ${mcDraft.questions.length}문항</small></span></button>` : "";
  document.querySelector("#mcListItems").innerHTML = drafting + mcTemplates.map((template) => `<button class="template-item ${!mcDraft?.isNew && template.id === mcSelectedId ? "active" : ""}" type="button" data-mc-id="${template.id}"><span><strong>${mcEscape(template.name)}</strong><small>${template.category} · ${template.choiceCount}지선다 · ${(mcQuestions[template.id] || []).length}문항</small></span>${sheetStatusBadge(template.status)}</button>`).join("");
}
/** 객관식 보기 배치 (문항마다 고른다). cols: 한 줄에 놓을 보기 수, 0이면 보기 수만큼(한 줄), auto는 글 길이에 맞춰 */
const MC_LAYOUTS = [
  { id:"auto", label:"자동", cols:-1 },
  { id:"row", label:"한 줄", cols:0 },
  { id:"3", label:"3열", cols:3 },
  { id:"2", label:"2열", cols:2 },
  { id:"col", label:"세로", cols:1 },
];
/** 인쇄 시험지에서 보기 줄 폭(A4 794 - 좌우 여백 34×2)과 보기 사이 간격 */
const MC_PRINT_ROW = { width:726, gap:18 };
/** 숫자 쓰기 답 칸: "답" 글자 + 정사각형 칸, 보기 영역과의 간격 */
const MC_ANSWER_BOX = { label:18, size:40, margin:16 };
/** 답 표시 방식 이름 (시험지 정보에 표시) */
const MC_MODE_LABEL = { mark:"마킹", write:"숫자 쓰기", both:"마킹+숫자" };
/**
 * 시험지의 답 표시 방식. mark: 보기 번호에 직접 표시 / write: 문항마다 답 칸에 번호를 숫자로
 * / both: 둘 다 인쇄하고 둘 다 읽는다(하나만 있어도 인식, 둘이 다르면 검토)
 * @param {object} template - 객관식 시험지
 * @returns {"mark" | "write" | "both"}
 */
function mcModeOf(template) {
  return template?.answerMode in MC_MODE_LABEL ? template.answerMode : "mark";
}
/**
 * 문항 오른쪽에 숫자 답 칸이 있는 방식인지 (숫자 쓰기, 마킹+숫자)
 * @param {"mark" | "write" | "both"} mode - 답 표시 방식
 * @returns {boolean}
 */
function mcHasAnswerBox(mode) {
  return mode !== "mark";
}
/**
 * 보기를 놓을 수 있는 줄 폭. 숫자 쓰기면 오른쪽 답 칸 자리를 뺀다.
 * @param {"mark" | "write"} mode - 답 표시 방식
 * @returns {number} px
 */
function mcChoiceRowWidth(mode) {
  return mcHasAnswerBox(mode) ? MC_PRINT_ROW.width - MC_ANSWER_BOX.margin - MC_ANSWER_BOX.label - MC_ANSWER_BOX.size : MC_PRINT_ROW.width;
}
/**
 * 숫자 쓰기 답 칸 (정사각형). 학생이 적은 번호가 있으면 손글씨처럼 보인다.
 * @param {Array<number>} [picks] - 학생이 적은 보기 순번
 * @returns {string} HTML
 */
function mcAnswerBox(picks = []) {
  return `<div class="mc-answer-box" title="학생이 답 번호를 적는 칸 (인쇄됨)"><small>답</small><b>${picks.map((ci) => ci + 1).join(",")}</b></div>`;
}
/** 보기 글 폭을 재는 캔버스 (인쇄 글씨 기준) */
let mcMeasureContext = null;
/**
 * 인쇄 시험지에서 보기 하나("① 보기 글")가 차지하는 폭.
 * @param {string} text - 번호를 붙인 보기 글
 * @returns {number} px
 */
function mcChoiceTextWidth(text) {
  if (!mcMeasureContext) {
    const probe = document.createElement("div");
    probe.className = "a4-probe";
    probe.innerHTML = '<div class="print-sheet"><span class="mc-print-choice">가</span></div>';
    document.body.append(probe);
    const style = getComputedStyle(probe.querySelector(".mc-print-choice"));
    mcMeasureContext = document.createElement("canvas").getContext("2d");
    mcMeasureContext.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    probe.remove();
  }
  return mcMeasureContext.measureText(text).width;
}
/**
 * 자동 배치: 보기 순서대로 한 줄에 채우다가, 줄 안 칸(폭을 똑같이 나눔)에 글이 안 들어가면 다음 줄로 넘긴다.
 * 예) 1번이 길면 [1] / [2,3] / [4,5], 또는 [1] / [2,3,4] / [5]
 * @param {object} item - 문항
 * @returns {Array<number>} 줄마다 놓을 보기 수
 */
function mcAutoRows(item, mode = mcModeOf(mcCurrent().template)) {
  const widths = item.choices.map((choice, ci) => mcChoiceTextWidth(`${mcChoiceMarks[ci]} ${choice}`) + 4);
  const rows = [];
  let current = [];
  widths.forEach((width) => {
    const next = [...current, width];
    const cell = (mcChoiceRowWidth(mode) - MC_PRINT_ROW.gap * (next.length - 1)) / next.length;
    if (current.length && Math.max(...next) > cell) { rows.push(current.length); current = [width]; }
    else current = next;
  });
  if (current.length) rows.push(current.length);
  return rows;
}
/**
 * 문항의 보기를 줄마다 몇 개씩 놓을지. (예: 5지선다 3열 → [3, 2])
 * @param {object} item - 문항
 * @param {string} [layoutId] - 배치 id (없으면 문항에 고른 배치)
 * @returns {Array<number>}
 */
function mcChoiceRows(item, layoutId = item.layout ?? "auto", mode = mcModeOf(mcCurrent().template)) {
  if (layoutId === "auto") return mcAutoRows(item, mode);
  const layout = MC_LAYOUTS.find((entry) => entry.id === layoutId) ?? MC_LAYOUTS[1];
  const cols = layout.cols || item.choices.length;
  const rows = [];
  for (let i = 0; i < item.choices.length; i += cols) rows.push(Math.min(cols, item.choices.length - i));
  return rows;
}
/**
 * 직접 고른 배치(한 줄·3열·2열·세로)는 열을 맞춰 ④가 ① 아래에 오게 하고, 자동은 줄마다 칸 폭을 똑같이 나눈다.
 * @param {object} item - 문항
 * @param {string} [layoutId] - 배치 id
 * @returns {number} 열 수 (자동이면 0)
 */
function mcFixedCols(item, layoutId = item.layout ?? "auto") {
  return layoutId === "auto" ? 0 : Math.max(...mcChoiceRows(item, layoutId));
}
/**
 * 보기 마크업을 줄로 묶는다. 칸 폭은 --k로 나눈다(고정 열이면 열 수, 자동이면 그 줄 보기 수).
 * @param {Array<string>} cells - 보기 하나씩의 HTML
 * @param {Array<number>} rows - 줄마다 보기 수
 * @param {number} [cols] - 고정 열 수 (0이면 줄마다 똑같이 나눔)
 * @returns {string} HTML
 */
function mcRowsMarkup(cells, rows, cols = 0) {
  let start = 0;
  return rows.map((count) => { const row = cells.slice(start, start + count); start += count; return `<div class="mc-choice-row" style="--k:${cols || count}">${row.join("")}</div>`; }).join("");
}
/**
 * 오른쪽 칸 "N번 문항 보기 배치" 그림 버튼. 각 버튼에 실제 줄 모양을 작게 그려 보여준다.
 * @param {object} item - 문항
 * @returns {string} HTML
 */
function mcLayoutPickerMarkup(item) {
  const current = item.layout ?? "auto";
  return MC_LAYOUTS.map((layout) => {
    const rows = mcChoiceRows(item, layout.id);
    const cols = mcFixedCols(item, layout.id);
    const shape = rows.map((count) => `<i style="--k:${cols || count}">${"<b></b>".repeat(count)}</i>`).join("");
    const title = layout.id === "auto" ? `글 길이에 맞춰 (지금 ${rows.join("·")})` : `${Math.max(...rows)}열 ${rows.length}행`;
    return `<button type="button" class="${layout.id === current ? "active" : ""}" data-mc-layout-pick="${layout.id}" aria-pressed="${layout.id === current}" title="${title}"><span class="mc-layout-shape">${shape}</span><span>${layout.label}</span></button>`;
  }).join("");
}
/**
 * 문항 하나 (보기 모드: 보기와 정답 표시 / 편집 모드: 질문·보기 입력, 보기 번호를 눌러 정답 지정).
 * @param {object} item - 문항
 * @param {number} index - 문항 순번(0부터)
 * @param {boolean} editing - 편집 모드인지
 * @returns {string} HTML
 */
function mcQuestionMarkup(item, index, editing) {
  const active = index === mcSelectedQ ? "active" : "";
  const multi = item.answers.length > 1 ? `<em class="mc-multi">정답 ${item.answers.length}개</em>` : "";
  const template = mcCurrent().template;
  const voided = !editing && Boolean(template?.voided?.includes(index + 1));
  const voidMark = voidBadgeMarkup(voided);
  const rows = mcChoiceRows(item);
  if (!editing) return `<div class="mc-question ${active} ${voided ? "voided" : ""}" data-mc-q="${index}"><div class="mc-q-text"><span class="mc-q-label">${index + 1}. ${mcEscape(item.q)}</span>${multi}${voidMark}</div><div class="mc-choices">${mcRowsMarkup(item.choices.map((choice,ci) => `<div class="mc-choice ${item.answers.includes(ci) ? "correct" : ""}"><span class="mc-num">${mcChoiceMarks[ci]}</span><span>${mcEscape(choice)}</span></div>`), rows, mcFixedCols(item))}</div></div>`;
  const choices = item.choices.map((choice,ci) => {
    const correct = item.answers.includes(ci);
    return `<div class="mc-choice editing ${correct ? "correct" : ""}"><button class="mc-num mc-answer-toggle" type="button" data-mc-answer="${index}:${ci}" aria-pressed="${correct}" title="${correct ? "정답 해제" : "정답으로 지정"}">${mcChoiceMarks[ci]}</button><input class="mc-choice-input" data-mc-choice="${index}:${ci}" value="${mcEscape(choice)}" placeholder="보기 ${ci + 1}" aria-label="${index + 1}번 문항 보기 ${ci + 1}" /></div>`;
  });
  // 자동이 아닌 문항만 고른 배치를 작게 표시한다. (바꾸기는 오른쪽 칸)
  const layout = MC_LAYOUTS.find((entry) => entry.id === (item.layout ?? "auto"));
  const tag = layout && layout.id !== "auto" ? `<em class="mc-layout-tag" title="보기 배치 (오른쪽에서 바꿈)">${layout.label}</em>` : "";
  return `<div class="mc-question editing ${active}${mcHasAnswerBox(mcModeOf(mcCurrent().template)) ? " write" : ""}" data-mc-q="${index}"><div class="mc-q-main"><div class="mc-q-row"><span class="mc-q-num">${index + 1}.</span><input class="mc-q-input" data-mc-q-text="${index}" value="${mcEscape(item.q)}" placeholder="문항 질문을 입력하세요" aria-label="${index + 1}번 문항 질문" />${multi}${tag}${questionDeleteMarkup(index + 1, `data-mc-delete="${index}"`, mcCurrent().questions.length === 1)}</div><div class="mc-choices">${mcRowsMarkup(choices, rows, mcFixedCols(item))}</div></div>${mcHasAnswerBox(mcModeOf(mcCurrent().template)) ? mcAnswerBox() : ""}</div>`;
}
/**
 * 선택된 객관식 시험지 미리보기(문항 + 보기 + 정답)를 렌더링한다. 편집 중이면 입력 칸으로 그린다.
 * @returns {void}
 */
function renderMcPreview() {
  const { template, questions } = mcCurrent();
  const editing = Boolean(mcDraft);
  const head = editing
    ? `<div class="mc-head mc-head-edit"><div><input class="mc-title-input" data-mc-field="name" value="${mcEscape(template.name)}" placeholder="시험지 이름을 입력하세요" aria-label="시험지 이름" /><select data-mc-field="category" aria-label="시험 카테고리">${mcCategories.map((category) => `<option ${category === template.category ? "selected" : ""}>${category}</option>`).join("")}</select></div><span>이름 ____________</span></div>`
    : `<div class="mc-head"><div><strong>${mcEscape(template?.name) || "객관식 시험지"}</strong><span>${template?.category || ""} · ${template?.subject || ""}</span></div><span>이름 ____________</span></div>`;
  const guide = editing ? "보기 번호(①②…)를 누르면 정답으로 지정됩니다. 정답은 여러 개 고를 수 있어요." : "다음 문항에서 알맞은 답을 고르세요. 정답이 여러 개인 문항은 모두 고르세요.";
  // 편집기에서는 문항 추가 버튼을 시험지 맨 아래에 둔다.
  // 문항 추가 버튼은 그린 뒤 A4 종이에 남은 자리를 재서 켜고 끈다. (syncMcAddButton)
  const add = editing ? '<button class="add-question" type="button" data-mc-add>＋ 문항 추가</button>' : "";
  document.querySelector("#mcPreview").innerHTML = `<div class="fiducials"><i></i><i></i><i></i><i></i></div>${head}<p class="mc-paper-sub">${guide}</p>${questions.map((item,index) => mcQuestionMarkup(item,index,editing)).join("")}${add}`;
  syncMcAddButton();
}
/**
 * 객관식 편집기 시험지(A4 한 장)에 남은 자리에 맞춰 문항 추가 버튼을 켜고 끈다.
 * @returns {void}
 */
function syncMcAddButton() {
  const paper = document.querySelector("#mcPreview");
  const add = paper.querySelector("[data-mc-add]");
  if (!add || !document.body.classList.contains("sheet-editor-open")) return;
  const sample = [...paper.querySelectorAll(".mc-question")].pop();
  const need = sample ? sample.offsetHeight + parseFloat(getComputedStyle(sample).marginBottom) : 120;
  setAddButtonRoom(add, paperFreeSpace(paper, ".mc-question", "[data-mc-add]"), need);
  scheduleLivePreview();
}
/**
 * 선택된 문항의 보기/정답 요약을 좌측 패널에 표시한다. 편집 중에는 입력하는 대로 바뀐다.
 * @returns {void}
 */
function renderMcSummary() {
  const item = mcCurrent().questions[mcSelectedQ];
  document.querySelector("#mcSelectedQuestion").textContent = mcSelectedQ + 1;
  if (!item) { document.querySelector("#mcSummaryBody").innerHTML = ""; return; }
  if (mcDraft) {
    const mode = mcModeOf(mcDraft.template);
    document.querySelectorAll("[data-mc-mode]").forEach((button) => { button.classList.toggle("active", button.dataset.mcMode === mode); button.setAttribute("aria-pressed", String(button.dataset.mcMode === mode)); });
    document.querySelector("#mcLayoutQ").textContent = mcSelectedQ + 1;
    document.querySelector("#mcLayoutOptions").innerHTML = mcLayoutPickerMarkup(item);
  }
  const answerNote = item.answers.length === 0
    ? '<p class="mc-summary-meta warn">정답을 지정해주세요.</p>'
    : item.answers.length > 1 ? `<p class="mc-summary-meta">복수 정답 ${item.answers.length}개 · 고른 답이 정답과 모두 같아야 정답</p>` : "";
  document.querySelector("#mcSummaryBody").innerHTML = `<p class="mc-summary-q">${mcEscape(item.q) || '<span class="mc-empty">(질문 없음)</span>'}</p><ul class="mc-summary-choices">${item.choices.map((choice,ci) => `<li class="${item.answers.includes(ci) ? "correct" : ""}"><span>${mcChoiceMarks[ci]}</span><span>${mcEscape(choice) || '<span class="mc-empty">(비어 있음)</span>'}</span>${item.answers.includes(ci) ? "<em>정답</em>" : ""}</li>`).join("")}</ul>${answerNote}`;
}
/**
 * 편집기 열림 여부와 시험지 상태에 맞춰 도구 버튼·안내를 바꾼다. (편집 버튼은 편집기 오른쪽 위에 따로 있다)
 * @returns {void}
 */
function syncMcToolbar() {
  const editing = Boolean(mcDraft);
  syncSheetEditorOpen();
  if (editing) document.querySelector("#mcChoiceCount").value = String(mcDraft.template.choiceCount);
  const published = !editing && mcTemplates.find((item) => item.id === mcSelectedId)?.status === "published";
  document.querySelector("#mcToolbarHint").textContent = published
    ? "출제한 시험지입니다. 학생에게 보이고 고칠 수 없습니다. 잘못 낸 문항은 아래 기준 답안에서 채점 제외하세요."
    : "작성 중입니다. 편집하기로 고치고, 다 만들면 출제하세요. 출제하면 학생에게 보이고 더 이상 고칠 수 없습니다.";
  // 작성 중: 삭제 · 복사 · 인쇄 · 편집하기 · 출제 / 출제: 인쇄 · 복사해서 새 양식
  ["#mcEdit","#mcRemove","#mcPublish"].forEach((selector) => { document.querySelector(selector).hidden = published; });
  const copy = document.querySelector("#mcCopy");
  copy.textContent = published ? "복사해서 새 양식" : "복사";
  copy.style.order = published ? "1" : "";
}
/** @returns {void} 목록·미리보기·요약·도구를 모두 다시 그린다. */
function renderMc() { renderMcList(); renderMcPreview(); renderMcSummary(); syncMcToolbar(); syncMcAddButton(); renderSheetViews(); }
/**
 * 객관식 시험지를 선택한다. 편집 중에는 바꾸지 않는다.
 * @param {number} id - 시험지 id
 * @returns {void}
 */
function selectMcTemplate(id) {
  if (mcDraft) { sysToast("편집 중입니다. 저장하거나 취소해주세요.", true); return; }
  mcSelectedId = id; mcSelectedQ = 0;
  renderMc();
}
/**
 * 빈 문항 하나를 만든다.
 * @param {number} choiceCount - 보기 수 (4 또는 5)
 * @returns {object}
 */
function mcBlankQuestion(choiceCount) { return { q:"", choices:Array(choiceCount).fill(""), answers:[], layout:"auto" }; }
/** @returns {void} 선택된 시험지를 편집 모드로 연다. (사본을 고치고, 저장해야 반영) */
function startMcEdit() {
  const template = mcTemplates.find((item) => item.id === mcSelectedId);
  if (template?.status === "published") { sysToast("출제한 시험지는 고칠 수 없습니다. 복사해서 새 양식으로 만들어주세요.", true); return; }
  mcDraft = { isNew:false, template:{ ...template }, questions:structuredClone(mcQuestions[mcSelectedId] || []) };
  openMcEditor();
}
/** @returns {void} 새 객관식 양식을 빈 문항 하나로 시작한다. */
function startMcNew() {
  if (mcDraft) { sysToast("편집 중입니다. 저장하거나 취소해주세요.", true); return; }
  mcDraft = { isNew:true, template:{ id:null, name:"", category:mcCategories[0], subject:mcCategories[0].split(" · ")[0], choiceCount:4, answerMode:"mark", status:"draft", voided:[] }, questions:[mcBlankQuestion(4)] };
  mcSelectedQ = 0;
  openMcEditor();
  document.querySelector('#mcPreview [data-mc-field="name"]').focus();
}
/** 편집기를 열 때의 사본 (고친 내용이 있는지 비교) */
let mcEditStart = null;
/** @returns {void} 화면 전체 편집기를 연다. (새 양식·편집하기 공통) */
function openMcEditor() {
  mcEditStart = JSON.stringify(mcDraft);
  renderMc();
  mcPreview.closest(".template-canvas-viewport").scrollTop = 0;
}
/** @returns {void} 고친 내용을 버리고 편집기를 닫는다. */
function discardMcEdit() {
  mcDraft = null; mcEditStart = null; mcSelectedQ = 0;
  renderMc();
}
/** @returns {void} 취소. 고친 내용이 있으면 저장하지 않고 닫을지 먼저 묻는다. */
function cancelMcEdit() {
  if (!mcDraft) return;
  if (JSON.stringify(mcDraft) === mcEditStart) { discardMcEdit(); return; }
  openSheetConfirm({ title:"저장하지 않고 닫을까요?", text:"고친 내용이 모두 사라집니다.", ok:"닫기", danger:true, onConfirm:discardMcEdit });
}
/** @returns {void} 편집기에서 문항을 하나 더한다. (시험지 맨 아래 버튼) */
function addMcQuestion() {
  if (mcPreview.querySelector("[data-mc-add]")?.disabled) return;
  mcDraft.questions.push(mcBlankQuestion(mcDraft.template.choiceCount));
  mcSelectedQ = mcDraft.questions.length - 1;
  renderMc();
  const input = mcPreview.querySelector(`[data-mc-q-text="${mcSelectedQ}"]`);
  input?.scrollIntoView({ block:"center", behavior:"smooth" });
  input?.focus();
}
/**
 * 출제한 객관식 시험지의 문항을 채점 제외한다. (확인 후)
 * @param {number} number - 문항 번호
 * @returns {void}
 */
function voidMcQuestion(number) {
  const template = mcTemplates.find((item) => item.id === mcSelectedId);
  if (mcDraft || !template || template.status !== "published" || template.voided.includes(number)) return;
  openSheetConfirm({ title:`${number}번 문항을 채점 제외할까요?`, text:VOID_TEXT, ok:"채점 제외", danger:true, onConfirm:() => {
    template.voided.push(number);
    renderMc();
    sysToast(`${number}번 문항을 채점 제외했습니다. 모두 정답으로 처리합니다.`);
  } });
}
/**
 * 저장 전 검사. 첫 번째 문제를 알려준다.
 * @returns {{message: string, index: number | null} | null} 문제가 없으면 null
 */
function validateMcDraft(data = mcDraft) {
  if (!data.template.name.trim()) return { message:"시험지 이름을 입력해주세요.", index:null };
  for (const [index, item] of data.questions.entries()) {
    if (!item.q.trim()) return { message:`${index + 1}번 문항 질문을 입력해주세요.`, index };
    const empty = item.choices.findIndex((choice) => !choice.trim());
    if (empty >= 0) return { message:`${index + 1}번 문항 ${mcChoiceMarks[empty]} 보기를 입력해주세요.`, index };
    if (item.answers.length === 0) return { message:`${index + 1}번 문항 정답을 지정해주세요.`, index };
  }
  return null;
}
/** @returns {void} 검사 후 원본에 반영하고 보기 모드로 돌아간다. */
function saveMcEdit() {
  // 작성 중에는 이름만 있으면 저장한다. (빈 질문·보기·정답은 출제할 때 검사)
  let problem = mcDraft.template.name.trim() ? null : { message:"시험지 이름을 입력해주세요.", index:null };
  // 쪽지시험은 A4 한 장: 보기 글이 길어 넘치면 저장하지 않는다.
  const overflow = paperFreeSpace(document.querySelector("#mcPreview"), ".mc-question", "[data-mc-add]") < 0 || !fitsOnePage(mcSheetHtml(mcDraft.template, mcDraft.questions));
  if (!problem && overflow) problem = { message:"A4 한 장을 넘었습니다. 문항을 빼거나 보기 글을 줄여주세요.", index:mcDraft.questions.length - 1 };
  if (problem) {
    if (problem.index !== null) { mcSelectedQ = problem.index; renderMcPreview(); renderMcSummary(); }
    sysToast(problem.message, true);
    const target = problem.index === null ? '[data-mc-field="name"]' : `[data-mc-q="${problem.index}"]`;
    document.querySelector(`#mcPreview ${target}`)?.scrollIntoView({ block:"center", behavior:"smooth" });
    return;
  }
  const template = { ...mcDraft.template, name:mcDraft.template.name.trim(), subject:mcDraft.template.category.split(" · ")[0] };
  const questions = mcDraft.questions.map((item) => ({ q:item.q.trim(), choices:item.choices.map((choice) => choice.trim()), answers:[...item.answers].sort((a,b) => a - b), layout:item.layout ?? "auto" }));
  if (mcDraft.isNew) {
    template.id = Math.max(0, ...mcTemplates.map((item) => item.id)) + 1;
    mcTemplates.push(template);
  } else {
    Object.assign(mcTemplates.find((item) => item.id === template.id), template);
  }
  mcQuestions[template.id] = questions;
  mcSelectedId = template.id;
  const isNew = mcDraft.isNew;
  mcDraft = null; mcEditStart = null;
  renderMc();
  sysToast(isNew ? "새 객관식 양식을 저장했습니다. 다 만들면 출제해주세요." : "저장했습니다.");
}
/**
 * 보기 수(4지/5지)를 바꾼다. 줄이면 모든 문항의 마지막 보기와 그 정답 지정이 빠진다.
 * @param {number} count - 4 또는 5
 * @returns {void}
 */
/**
 * 문항의 보기 배치를 바꾼다. 바꿔서 A4 한 장을 넘으면 되돌리고 알린다.
 * @param {string} indexText - 문항 순번(0부터)
 * @param {string} layout - 배치 id (row·3·2·col)
 * @returns {void}
 */
function changeMcLayout(indexText, layout) {
  const index = Number(indexText);
  const item = mcDraft.questions[index];
  const before = item.layout ?? "auto";
  if (before === layout) return;
  item.layout = layout;
  mcSelectedQ = index;
  renderMcPreview(); renderMcSummary();
  if (paperFreeSpace(document.querySelector("#mcPreview"), ".mc-question", "[data-mc-add]") < 0) {
    item.layout = before;
    renderMcPreview(); renderMcSummary();
    sysToast("A4 한 장을 넘어서 이 배치로 바꿀 수 없습니다. 문항을 빼거나 다른 배치를 골라주세요.", true);
  }
}
/**
 * 고른 문항의 배치를 모든 문항에 적용한다. A4 한 장을 넘으면 모두 되돌린다.
 * @returns {void}
 */
function applyMcLayoutToAll() {
  const layout = mcDraft.questions[mcSelectedQ]?.layout ?? "auto";
  const before = mcDraft.questions.map((item) => item.layout ?? "auto");
  mcDraft.questions.forEach((item) => { item.layout = layout; });
  renderMcPreview(); renderMcSummary();
  if (paperFreeSpace(document.querySelector("#mcPreview"), ".mc-question", "[data-mc-add]") < 0) {
    mcDraft.questions.forEach((item, i) => { item.layout = before[i]; });
    renderMcPreview(); renderMcSummary();
    sysToast("A4 한 장을 넘어서 모든 문항에 적용할 수 없습니다.", true);
    return;
  }
  sysToast(`모든 문항을 '${MC_LAYOUTS.find((entry) => entry.id === layout)?.label}' 배치로 바꿨습니다.`);
}
document.querySelector("#mcLayoutOptions").addEventListener("click", (event) => {
  const pick = event.target.closest("[data-mc-layout-pick]");
  if (pick && mcDraft) changeMcLayout(String(mcSelectedQ), pick.dataset.mcLayoutPick);
});
document.querySelector("[data-mc-layout-all]").addEventListener("click", () => { if (mcDraft) applyMcLayoutToAll(); });
/**
 * 시험지 답 표시 방식을 바꾼다. 숫자 쓰기로 바꿔 보기 폭이 줄어 A4 한 장을 넘으면 되돌린다.
 * @param {"mark" | "write" | "both"} mode - 답 표시 방식
 * @returns {void}
 */
function changeMcAnswerMode(mode) {
  const before = mcModeOf(mcDraft.template);
  if (before === mode) return;
  mcDraft.template.answerMode = mode;
  renderMc();
  if (paperFreeSpace(document.querySelector("#mcPreview"), ".mc-question", "[data-mc-add]") < 0) {
    mcDraft.template.answerMode = before;
    renderMc();
    sysToast(`A4 한 장을 넘어서 ${MC_MODE_LABEL[mode]}로 바꿀 수 없습니다. 문항을 빼거나 보기 배치를 바꿔주세요.`, true);
  }
}
document.querySelectorAll("[data-mc-mode]").forEach((button) => button.addEventListener("click", () => { if (mcDraft) changeMcAnswerMode(button.dataset.mcMode); }));
function changeMcChoiceCount(count) {
  const before = mcDraft.template.choiceCount;
  if (count === before) return;
  const removed = mcDraft.questions.filter((item) => item.choices.length > count && (item.choices[count].trim() || item.answers.includes(count))).length;
  mcDraft.template.choiceCount = count;
  mcDraft.questions.forEach((item) => {
    item.choices = count > item.choices.length ? [...item.choices, ...Array(count - item.choices.length).fill("")] : item.choices.slice(0, count);
    item.answers = item.answers.filter((ci) => ci < count);
  });
  renderMc();
  if (removed) sysToast(`${removed}개 문항의 ⑤번 보기를 지웠습니다. 취소하면 되돌아갑니다.`);
}
/**
 * 객관식 시험지를 인쇄 미리보기에 띄운다(보기 포함, 정답 미표시). 정답이 여러 개인 문항에는 '모두 고르시오'를 붙인다.
 * @param {boolean} printable - 미리보기에 인쇄 버튼을 둘지 (편집기의 '인쇄 미리보기'는 보기만)
 * @returns {void}
 */
function printMc(printable) {
  // 편집기에서는 고치는 중인 내용으로 인쇄한다.
  const { template, questions } = mcCurrent();
  openSheetPrintPreview(mcSheetHtml(template, questions), printable);
}
/**
 * 객관식 시험지 인쇄 모양(.print-sheet). 인쇄 미리보기와 A4 한 장 검사에 같이 쓴다.
 * @param {object} template - 시험지 정보
 * @param {Array<object>} questions - 문항
 * @returns {string} HTML
 */
function mcSheetHtml(template, questions, student = null) {
  const mode = mcModeOf(template);
  const lines = questions.map((item, index) => {
    const picks = student?.picks?.[index] ?? [];
    // 마킹: 학생이 칠한 보기 번호에 연필 동그라미 / 숫자 쓰기: 오른쪽 답 칸에 적은 번호 / 마킹+숫자: 둘 다
    const cells = item.choices.map((choice, ci) => `<span class="mc-print-choice${mode !== "write" && picks.includes(ci) ? " marked" : ""}"><span class="mc-n">${mcChoiceMarks[ci]}</span> ${mcEscape(choice)}</span>`);
    const note = item.answers.length > 1 && !item.q.includes("모두 고르") ? " (모두 고르시오)" : "";
    return `<div class="mc-print-q${mcHasAnswerBox(mode) ? " write" : ""}">${qMarkHtml(student?.marks?.[index])}<div class="mc-print-main"><div class="mc-print-text">${index + 1}. ${mcEscape(item.q)}${note}</div><div class="mc-print-choices">${mcRowsMarkup(cells, mcChoiceRows(item, undefined, mode), mcFixedCols(item))}</div></div>${mcHasAnswerBox(mode) ? mcAnswerBox(picks) : ""}</div>`;
  }).join("");
  return `<div class="print-sheet${student?.photo ? " print-photo" : ""}"><div class="fiducials"><i></i><i></i><i></i><i></i></div><div class="print-head"><div><strong>${mcEscape(template?.name) || "객관식 시험지"}</strong><span>시험 카테고리: ${template?.category || ""}${template?.subject ? ` · 과목: ${template.subject}` : ""}</span></div><span>${student ? mcEscape(student.name) : "이름 ____________"}</span></div><p class="print-sub">다음 문항에서 알맞은 답을 고르세요.</p>${lines}${student?.score !== undefined ? `<b class="print-score">${student.score}</b>` : ""}</div>`;
}
/**
 * 학생이 올린 객관식 시험지 그림: 칠한 답 칸, 채점 결과면 문항 번호 위 ○/✕와 점수.
 * @param {object} record - mcPaperRecord로 만든 채점 기록
 * @param {boolean} graded - 채점 결과(○/✕·점수)까지 그릴지
 * @returns {string} HTML
 */
function mcStudentSheetHtml(record, graded) {
  return mcRecordSheetHtml(record, graded ? record.grading.map((item) => item.mark) : [], graded ? gradedScore(record) : null, true);
}
/**
 * 객관식 채점 기록의 시험지 그림: 학생이 칠한 답 칸 + (있으면) ○/✕·점수.
 * @param {object} record - 채점 기록 (type "mc")
 * @param {Array<string|null>} marks - 문항별 표시("o"/"x"/null)
 * @param {(number|null)} score - 점수 (null이면 안 보임)
 * @param {boolean} photo - 학생 업로드 사진처럼 기울여 보일지
 * @returns {string} HTML
 */
function mcRecordSheetHtml(record, marks, score, photo) {
  ensureGrading(record);
  const template = mcTemplates.find((item) => item.id === record.mcId);
  return mcSheetHtml(template, mcQuestions[record.mcId] || [], { name:record.student, picks:record.grading.map((item) => item.picks), marks, score: score ?? undefined, photo:Boolean(photo) });
}
/**
 * 인쇄 모양이 A4 한 장에 들어가는지 잰다. (화면 밖에 A4 폭으로 그려 높이를 비교)
 * @param {string} html - 인쇄 모양(.print-sheet)
 * @returns {boolean}
 */
function fitsOnePage(html) {
  let probe = document.querySelector("#a4Probe");
  if (!probe) {
    probe = document.createElement("div");
    probe.id = "a4Probe"; probe.className = "a4-probe"; probe.setAttribute("aria-hidden", "true");
    document.body.append(probe);
  }
  probe.innerHTML = html;
  const fits = probe.firstElementChild.offsetHeight <= A4_PAGE.height;
  probe.innerHTML = "";
  return fits;
}
const mcPreview = document.querySelector("#mcPreview");
document.querySelector("#mcListItems").addEventListener("click", (event) => { const button = event.target.closest("[data-mc-id]"); if (button) selectMcTemplate(Number(button.dataset.mcId)); });
mcPreview.addEventListener("click", (event) => {
  const voidButton = event.target.closest("[data-mc-void]");
  if (voidButton) { voidMcQuestion(Number(voidButton.dataset.mcVoid)); return; }
  if (event.target.closest("[data-mc-add]") && mcDraft) { addMcQuestion(); return; }
  const answer = event.target.closest("[data-mc-answer]");
  if (answer && mcDraft) {
    const [index, ci] = answer.dataset.mcAnswer.split(":").map(Number);
    const item = mcDraft.questions[index];
    item.answers = item.answers.includes(ci) ? item.answers.filter((value) => value !== ci) : [...item.answers, ci];
    mcSelectedQ = index;
    renderMcPreview(); renderMcSummary();
    mcPreview.querySelector(`[data-mc-answer="${index}:${ci}"]`)?.focus();
    return;
  }
  const remove = event.target.closest("[data-mc-delete]");
  if (remove && mcDraft) {
    if (mcDraft.questions.length === 1) { sysToast("문항이 하나 이상 있어야 합니다.", true); return; }
    mcDraft.questions.splice(Number(remove.dataset.mcDelete), 1);
    mcSelectedQ = Math.min(mcSelectedQ, mcDraft.questions.length - 1);
    renderMc();
    return;
  }
  const question = event.target.closest("[data-mc-q]");
  if (!question) return;
  mcSelectedQ = Number(question.dataset.mcQ);
  // 편집 중에는 입력 칸 초점이 사라지지 않게 강조만 바꾼다.
  if (mcDraft) mcPreview.querySelectorAll("[data-mc-q]").forEach((el) => el.classList.toggle("active", el === question));
  else renderMcPreview();
  renderMcSummary();
});
mcPreview.addEventListener("input", (event) => {
  if (!mcDraft) return;
  const target = event.target;
  if (target.dataset.mcField === "name") { mcDraft.template.name = target.value; if (mcDraft.isNew) renderMcList(); return; }
  if (target.dataset.mcQText !== undefined) mcDraft.questions[Number(target.dataset.mcQText)].q = target.value;
  else if (target.dataset.mcChoice !== undefined) { const [index, ci] = target.dataset.mcChoice.split(":").map(Number); mcDraft.questions[index].choices[ci] = target.value; }
  else return;
  renderMcSummary();
});
// 자동 배치: 보기 글을 다 쓰고 나가면(change) 줄 배치를 다시 계산한다. 옮겨 간 칸의 초점은 유지
mcPreview.addEventListener("change", (event) => {
  if (!mcDraft || event.target.dataset.mcChoice === undefined) return;
  setTimeout(() => {
    const focused = mcPreview.contains(document.activeElement) ? document.activeElement : null;
    const attr = focused?.dataset.mcChoice !== undefined ? "data-mc-choice" : "data-mc-q-text";
    const key = focused?.getAttribute(attr);
    renderMcPreview(); renderMcSummary();
    if (key) mcPreview.querySelector(`[${attr}="${key}"]`)?.focus();
  }, 0);
});
mcPreview.addEventListener("change", (event) => { if (mcDraft && event.target.dataset.mcField === "category") mcDraft.template.category = event.target.value; });
mcPreview.addEventListener("focusin", (event) => {
  const question = event.target.closest("[data-mc-q]");
  if (!mcDraft || !question || Number(question.dataset.mcQ) === mcSelectedQ) return;
  mcSelectedQ = Number(question.dataset.mcQ);
  mcPreview.querySelectorAll("[data-mc-q]").forEach((el) => el.classList.toggle("active", el === question));
  renderMcSummary();
});
document.querySelector("#mcPrint").addEventListener("click", () => printMc(true));
document.querySelector("#mcEdit").addEventListener("click", startMcEdit);
document.querySelector("#mcCancel").addEventListener("click", cancelMcEdit);
document.querySelector("#mcSave").addEventListener("click", saveMcEdit);
document.querySelector("#mcChoiceCount").addEventListener("change", (event) => changeMcChoiceCount(Number(event.target.value)));
document.querySelector("[data-new-mc]").addEventListener("click", startMcNew);
document.querySelector("#mcPublish").addEventListener("click", () => {
  const template = mcTemplates.find((item) => item.id === mcSelectedId);
  if (!template || mcDraft) return;
  const problem = validateMcDraft({ template, questions:mcQuestions[mcSelectedId] || [] });
  if (problem) {
    if (problem.index !== null) { mcSelectedQ = problem.index; renderMcPreview(); renderMcSummary(); }
    sysToast(problem.message, true);
    return;
  }
  openSheetConfirm({ title:"출제할까요?", text:`"${template.name}" ${PUBLISH_TEXT}`, ok:"출제", onConfirm:() => {
    template.status = "published";
    renderMc();
    sysToast("출제했습니다. 이제 학생에게 보이고, 더 이상 고칠 수 없습니다.");
  } });
});
document.querySelector("#mcCopy").addEventListener("click", () => {
  const source = mcTemplates.find((item) => item.id === mcSelectedId);
  if (!source || mcDraft) return;
  const copy = { ...source, id:Math.max(0, ...mcTemplates.map((item) => item.id)) + 1, name:`${source.name} (복사본)`, status:"draft", voided:[] };
  mcTemplates.push(copy);
  mcQuestions[copy.id] = structuredClone(mcQuestions[source.id] || []);
  selectMcTemplate(copy.id);
  sysToast("복사본을 만들었습니다. 작성 중 상태라 고칠 수 있습니다.");
});
document.querySelector("#mcRemove").addEventListener("click", () => {
  const template = mcTemplates.find((item) => item.id === mcSelectedId);
  if (!template || mcDraft || template.status === "published") return;
  openSheetConfirm({ title:"시험지를 삭제할까요?", text:`"${template.name}" 양식과 문항을 모두 지웁니다. 되돌릴 수 없습니다.`, ok:"삭제", danger:true, onConfirm:() => {
    mcTemplates.splice(mcTemplates.indexOf(template), 1);
    delete mcQuestions[template.id];
    mcSelectedId = mcTemplates[0].id; mcSelectedQ = 0;
    renderMc();
    sysToast("시험지를 삭제했습니다.");
  } });
});
document.querySelector("#sheetConfirmOk").addEventListener("click", () => { const action = sheetConfirmAction; closeSheetConfirm(); action?.(); });
document.querySelectorAll("[data-sheet-confirm-close]").forEach((button) => button.addEventListener("click", closeSheetConfirm));
/* ── 대시보드: 이번 주 현황·검토 대기·최근 기록·클래스별 평균 ── */
const weeklyGrading = [["월",18,2],["화",22,4],["수",15,1],["목",27,3],["금",21,2],["토",9,1],["일",24,3]];
const classAverages = [["고2 과학",84,46],["중3 수학 심화",79,38],["고1 영어 A",88,41],["고1 영어 B",72,29]];
/** 대시보드 하단 카드들을 그린다. @returns {void} */
function renderDashboard() {
  const max = Math.max(...weeklyGrading.map(([, done, review]) => done + review));
  document.querySelector("#weeklyTotal").textContent = weeklyGrading.reduce((sum, [, done, review]) => sum + done + review, 0);
  document.querySelector("#weeklyChart").innerHTML = weeklyGrading.map(([day, done, review]) => `<div class="week-col"><b>${done + review}</b><div class="week-bar" style="height:${(done + review) / max * 100}%" title="${day}: 완료 ${done}장, 검토 필요 ${review}장"><i class="review" style="flex-grow:${review}"></i><i class="done" style="flex-grow:${done}"></i></div><span>${day}</span></div>`).join("");
  const reviews = records.filter((record) => record.status === "검토 필요");
  document.querySelector("#reviewCount").textContent = `${reviews.length}장`;
  document.querySelector("#reviewQueue").innerHTML = reviews.map((record) => `<button class="review-item" type="button" data-page="records"><span class="review-avatar">${record.student[0]}</span><span class="review-text"><strong>${record.student}<em>${record.className}</em></strong><small>${record.paper} · ${record.date}</small></span><span class="review-arrow">›</span></button>`).join("") || '<p class="empty-state">검토할 시험지가 없습니다.</p>';
  document.querySelector("#recentRecords").innerHTML = records.slice(0, 5).map((record) => `<tr><td>${record.date}</td><td><strong>${record.student}</strong><em>${record.className}</em></td><td>${record.paper}</td><td class="num"><strong>${record.score}</strong>점</td><td class="num"><span class="status ${record.status === "채점 완료" ? "done" : "review"}">${record.status}</span></td></tr>`).join("");
  document.querySelector("#classScores").innerHTML = classAverages.map(([name, average, papers]) => `<li><div><b>${name}</b><span><strong>${average}</strong>점 · ${papers}장</span></div><p><i class="${average < 75 ? "low" : ""}" style="width:${average}%"></i></p></li>`).join("");
}
renderDashboard();

/* ── 시스템 설정 (DELMA 시스템 설정 화면 구성)
   최상위 그룹 = 탭, 하위 그룹 = 접는 구역. 키 = 소속 그룹 코드 + "." + 이름(영문 대문자).
   실제 앱은 system_settings / system_setting_groups / system_setting_histories 테이블, 프로토타입은 브라우저 저장소에 저장한다. ── */
const SYS_STORAGE_KEY = "prototype-system-settings-v3";
const SYS_CHOICE_TYPES = ["RADIO","SEL","CHECK"];
const SYS_CODE_PATTERN = /^[A-Z][A-Z0-9_]*$/;
const SYS_ACTION = { I:{ label:"추가", tone:"add" }, U:{ label:"수정", tone:"edit" }, D:{ label:"삭제", tone:"del" } };
const SYS_HISTORY_TAB = "history";
const SYS_PAGE_SIZE = 10;
const SYS_ICON_EDIT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5zM15 5l4 4"/></svg>';
const SYS_ICON_REVERT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>';
const SYS_ICON_DELETE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/></svg>';
const SYS_INITIAL = {
  groups:[
    { id:"WM", name:"쪽지시험", description:"쪽지시험 관리도구 설정" },
    { id:"WM.MAIL_BATCH", name:"메일 배치", description:"채점 결과 메일 자동 발송 설정" }
  ],
  settings:[
    { key:"WM.MAIL_BATCH.CYCLE", groupId:"WM", subGroupId:"WM.MAIL_BATCH", name:"메일 배치 주기", description:"DAILY: 매일 전날분 / WEEKLY: 매주 월요일 지난주분 / MONTHLY: 매달 1일 지난달분. 오전 9시 5분(한국 시간) 실행.", type:"RADIO", value:"MONTHLY", options:["DAILY","WEEKLY","MONTHLY"], access:"W" },
    { key:"WM.MAIL_BATCH.ENABLED", groupId:"WM", subGroupId:"WM.MAIL_BATCH", name:"메일 배치 사용 여부", description:"채점 결과 메일 자동 발송 여부. true면 발송 주기에 맞춰 학원 선생님 전원에게 요약과 CSV를 보낸다.", type:"BOOL", value:"false", options:null, access:"W" }
  ],
  histories:[]
};
/**
 * 저장된 시스템 설정 데이터를 읽는다. 없거나 읽을 수 없으면 초기값.
 * @returns {{groups: Array, settings: Array, histories: Array}} 시스템 설정 데이터
 */
function readSysStore() {
  try { const saved = JSON.parse(localStorage.getItem(SYS_STORAGE_KEY)); if (saved?.groups && saved?.settings) return saved; } catch { /* 저장소를 쓸 수 없으면 초기값 */ }
  return structuredClone(SYS_INITIAL);
}
let sysStore = readSysStore();
/**
 * 한국 시간 오늘 날짜(YYYY-MM-DD)
 * @returns {string}
 */
function kstToday() { return new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10); }
const sysView = { tab:null, query:"", drafts:{}, collapsed:new Set(), hist:{ date:kstToday(), groupId:"", key:"", page:1 }, modal:null, confirm:null };
/** 시스템 설정 데이터를 저장한다. @returns {void} */
function writeSysStore() { try { localStorage.setItem(SYS_STORAGE_KEY, JSON.stringify(sysStore)); } catch { /* 새로고침 시 초기화 */ } }
/**
 * HTML 특수문자를 바꾼다. (사용자가 입력한 값을 화면에 넣을 때)
 * @param {*} value - 표시할 값
 * @returns {string} 안전한 문자열
 */
function esc(value) { return String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[ch]); }
/** 상위 그룹 코드 (최상위면 null) @param {string} code @returns {string|null} */
function sysParent(code) { const index = code.lastIndexOf("."); return index < 0 ? null : code.slice(0, index); }
/**
 * 값이 유형·선택지에 맞는지 검사한다. 빈 값은 허용한다. (DB check 제약과 같은 규칙)
 * @param {{type: string, options: (string[]|null)}} setting - 유형과 선택지
 * @param {string} value - 검사할 값
 * @returns {string|null} 오류 문구
 */
function sysValidate(setting, value) {
  const options = setting.options ?? [];
  if (SYS_CHOICE_TYPES.includes(setting.type) && !options.length) return "선택지를 하나 이상 추가하세요.";
  if (value === "") return null;
  if (setting.type === "BOOL" && value !== "true" && value !== "false") return "true 또는 false만 쓸 수 있습니다.";
  if (setting.type === "NUM" && !/^-?\d+(\.\d+)?$/.test(value)) return "숫자만 입력할 수 있습니다. (예: 10, 0.85)";
  if ((setting.type === "RADIO" || setting.type === "SEL") && !options.includes(value)) return `${options.join(", ")} 중 하나여야 합니다.`;
  if (setting.type === "CHECK" && !value.split(",").every((item) => options.includes(item))) return `${options.join(", ")} 안에서만 고를 수 있습니다.`;
  if (setting.type === "CHIPS") {
    const chips = sysSplitChips(value);
    if (chips.some((chip) => !chip.trim())) return "빈 값은 쓸 수 없습니다.";
    if (new Set(chips).size !== chips.length) return "같은 값이 두 번 있습니다.";
  }
  return null;
}
/** 칩 값 구분자 (Chips 유형: 칩마다 한 줄이라 칩 안에 쉼표를 써도 된다) */
const SYS_CHIP_SEPARATOR = "\n";
/** @param {string} value - 저장 값 @returns {string[]} 칩 목록 */
function sysSplitChips(value) { return value ? value.split(SYS_CHIP_SEPARATOR) : []; }
/**
 * 칩 하나를 더한 저장 값. 비거나 이미 있으면 오류 문구를 돌려준다.
 * @param {string} value - 지금 저장 값
 * @param {string} chip - 추가할 칩
 * @returns {{value?: string, error?: string}}
 */
function sysAddChip(value, chip) {
  const chips = sysSplitChips(value);
  const text = chip.trim();
  if (!text) return { error:"값을 입력하고 엔터를 누르세요." };
  if (chips.includes(text)) return { error:"이미 있는 값입니다." };
  return { value:[...chips, text].join(SYS_CHIP_SEPARATOR) };
}
/**
 * 칩 하나를 뺀 저장 값
 * @param {string} value - 지금 저장 값
 * @param {number} index - 뺄 칩 위치
 * @returns {string}
 */
function sysRemoveChip(value, index) { return sysSplitChips(value).filter((_, i) => i !== index).join(SYS_CHIP_SEPARATOR); }
/**
 * 변경 이력을 남긴다. (DB 트리거와 같은 규칙, 그룹은 최상위 그룹)
 * @param {string} action - I/U/D
 * @param {object} setting - 대상 설정
 * @param {(string|null)} prevValue - 이전 값
 * @returns {void}
 */
function sysLog(action, setting, prevValue) {
  sysStore.histories.unshift({ id:Date.now() + Math.random(), key:setting.key, name:setting.name, groupId:setting.groupId, groupName:sysStore.groups.find((group) => group.id === setting.groupId)?.name ?? null, action, prevValue, nowValue:action === "D" ? null : setting.value, changedAt:new Date().toISOString(), changedBy:document.querySelector("#profileName").textContent });
}
/** 화면에서 고친 값 중 저장된 값과 다른 것 @returns {Array<{key: string, value: string}>} */
function sysChanges() { return sysStore.settings.filter((setting) => setting.key in sysView.drafts && sysView.drafts[setting.key] !== (setting.value ?? "")).map((setting) => ({ key:setting.key, value:sysView.drafts[setting.key] })); }
let sysToastTimer;
/** 잠깐 안내 문구를 띄운다. @param {string} message - 문구 @param {boolean} [error] - 오류 여부 @returns {void} */
function sysToast(message, error = false) {
  const toast = document.querySelector("#sysToast");
  toast.textContent = message; toast.classList.toggle("error", error); toast.classList.remove("hidden");
  clearTimeout(sysToastTimer); sysToastTimer = setTimeout(() => toast.classList.add("hidden"), 2200);
}
/**
 * 유형에 맞는 입력 요소 HTML. 목록과 추가·수정 창이 같은 모양으로 쓴다.
 * String 텍스트 / Textarea 여러 줄 글 / Number 숫자 / Boolean 토글 / Radio 라디오 / Select 선택 상자 / Checkbox 체크박스(여러 개)
 * Chips 칩 목록 (엔터로 하나씩 추가, ×로 삭제, 필터링 등 다른 기능의 설정값)
 * @param {object} setting - 유형·선택지
 * @param {string} value - 현재 값
 * @param {{key: string, label: string, disabled?: boolean, id?: string, placeholder?: string}} opts - 대상 키·이름 등
 * @returns {string} HTML
 */
function sysValueInput(setting, value, opts) {
  const error = sysValidate(setting, value);
  const message = error ? `<small class="sys-invalid">${esc(error)}</small>` : "";
  const key = esc(opts.key);
  const disabled = opts.disabled ? " disabled" : "";
  const id = opts.id ? ` id="${opts.id}"` : "";
  const label = esc(opts.label);
  const options = setting.options ?? [];
  if (setting.type === "BOOL") return `<span class="sys-bool"><button class="switch" type="button" role="switch" aria-checked="${value === "true"}" aria-label="${label}" data-sys-bool="${key}"${id}${disabled}><i></i></button><code>${value === "true" ? "true" : "false"}</code></span>${message}`;
  if (setting.type === "RADIO" || setting.type === "CHECK") {
    const radio = setting.type === "RADIO";
    const selected = value ? value.split(",") : [];
    return `<div class="sys-choices" role="${radio ? "radiogroup" : "group"}" aria-label="${label}"${id}>${options.map((option) => `<label><input type="${radio ? "radio" : "checkbox"}" name="sysv-${key}" value="${esc(option)}" ${radio ? `data-sys-value="${key}"` : `data-sys-check="${key}"`}${(radio ? value === option : selected.includes(option)) ? " checked" : ""}${disabled} />${esc(option)}</label>`).join("") || '<span class="sys-muted">선택지가 없습니다.</span>'}</div>${message}`;
  }
  if (setting.type === "TEXT") return `<textarea class="sys-input sys-textarea${error ? " invalid" : ""}" rows="3" data-sys-value="${key}" aria-label="${label}"${id}${opts.placeholder ? ` placeholder="${esc(opts.placeholder)}"` : ""}${disabled}>${esc(value)}</textarea>${message}`;
  if (setting.type === "CHIPS") {
    const chips = sysSplitChips(value).map((chip, index) => `<span class="sys-chip">${esc(chip)}${opts.disabled ? "" : `<button type="button" data-sys-chip-remove="${key}" data-chip-index="${index}" aria-label="${esc(chip)} 지우기">×</button>`}</span>`).join("");
    const input = opts.disabled ? (chips ? "" : '<span class="sys-muted">값 없음</span>') : `<textarea class="sys-chip-input" rows="1" data-sys-chip-input="${key}" placeholder="입력 후 엔터" aria-label="${label} 추가"${id}></textarea>`;
    return `<div class="sys-chips${opts.disabled ? " disabled" : ""}">${chips}${input}</div><small class="sys-invalid" data-sys-chip-error="${key}"${error ? "" : " hidden"}>${esc(error || "")}</small>`;
  }
  if (setting.type === "SEL") return `<select class="sys-input${error ? " invalid" : ""}" data-sys-value="${key}" aria-label="${label}"${id}${disabled}><option value="">선택</option>${options.map((option) => `<option${option === value ? " selected" : ""}>${esc(option)}</option>`).join("")}</select>${message}`;
  return `<input class="sys-input${error ? " invalid" : ""}" type="${setting.type === "NUM" ? "number" : "text"}"${setting.type === "NUM" ? ' step="any"' : ""} value="${esc(value)}" data-sys-value="${key}" aria-label="${label}"${id}${opts.placeholder ? ` placeholder="${esc(opts.placeholder)}"` : ""}${disabled} />${message}`;
}
/**
 * 체크박스 묶음에서 체크된 값을 선택지 순서대로 쉼표로 잇는다.
 * @param {Element} root - 체크박스를 담은 요소
 * @param {string} key - 대상 키
 * @returns {string} 저장 값
 */
function sysCheckedValue(root, key) {
  return [...root.querySelectorAll("input[data-sys-check]")].filter((input) => input.dataset.sysCheck === key && input.checked).map((input) => input.value).join(",");
}
/** 최상위 그룹 목록 (코드 순) @returns {Array} */
function sysRoots() { return sysStore.groups.filter((group) => !sysParent(group.id)).sort((a, b) => a.id.localeCompare(b.id)); }
/** 현재 탭 (삭제된 탭이면 첫 탭) @returns {string} */
function sysTab() { return sysView.tab === SYS_HISTORY_TAB || sysRoots().some((group) => group.id === sysView.tab) ? sysView.tab : (sysRoots()[0]?.id ?? SYS_HISTORY_TAB); }
/** 탭을 그린다. @returns {void} */
function renderSysTabs() {
  const tab = sysTab();
  document.querySelector("#sysTabs").innerHTML = [...sysRoots().map((group) => [group.id, group.id, group.name]), [SYS_HISTORY_TAB, "변경 이력", "변경 이력"]].map(([value, label, title]) => `<button type="button" role="tab" data-sys-tab="${esc(value)}" title="${esc(title)}" aria-selected="${value === tab}">${esc(label)}</button>`).join("");
  document.querySelector('[data-sys-panel="settings"]').classList.toggle("hidden", tab === SYS_HISTORY_TAB);
  document.querySelector('[data-sys-panel="history"]').classList.toggle("hidden", tab !== SYS_HISTORY_TAB);
}
/** 설정 구역(하위 그룹별)을 그린다. 항목 숨김(H)은 빼고 검색어로 거른다. @returns {void} */
function renderSysSections() {
  const tab = sysTab();
  const query = sysView.query.trim().toLowerCase();
  const sections = new Map();
  [...sysStore.settings].sort((a, b) => a.key.localeCompare(b.key)).forEach((setting) => {
    if (setting.groupId !== tab || setting.access === "H") return;
    if (query && ![setting.name, setting.key, setting.description, setting.value].some((text) => text && text.toLowerCase().includes(query))) return;
    const id = setting.subGroupId ?? setting.groupId;
    sections.set(id, [...(sections.get(id) ?? []), setting]);
  });
  const ordered = [...sections.entries()].sort(([a], [b]) => a.localeCompare(b));
  document.querySelector("#sysCount").textContent = ordered.reduce((sum, [, items]) => sum + items.length, 0);
  document.querySelector("#sysSections").innerHTML = ordered.map(([id, items]) => {
    const open = !sysView.collapsed.has(id);
    const name = sysStore.groups.find((group) => group.id === id)?.name ?? id;
    const rows = open ? items.map((setting) => {
      const value = sysView.drafts[setting.key] ?? setting.value ?? "";
      const dirty = setting.key in sysView.drafts && value !== (setting.value ?? "");
      return `<div class="sys-row${dirty ? " dirty" : ""}"><div class="sys-name"><span title="${esc(setting.key)}">${esc(setting.name)}</span>${dirty ? sysDirtyBadge(setting) : ""}</div><div class="sys-value">${sysValueInput(setting, value, { key:setting.key, label:`${setting.name} 값`, disabled:setting.access === "R" })}</div><p class="sys-desc">${esc(setting.description)}</p><div class="sys-row-actions">${dirty ? sysRevertButton(setting) : ""}<button type="button" data-sys-edit="${esc(setting.key)}" aria-label="${esc(setting.name)} 수정">${SYS_ICON_EDIT}</button><button type="button" data-sys-delete="${esc(setting.key)}" aria-label="${esc(setting.name)} 삭제">${SYS_ICON_DELETE}</button></div></div>`;
    }).join("") : "";
    return `<section class="sys-section"><button class="sys-section-head" type="button" data-sys-toggle="${esc(id)}" aria-expanded="${open}"><i>${open ? "⌄" : "›"}</i>${esc(name)}<span>(${items.length})</span></button>${rows}</section>`;
  }).join("") || `<p class="sys-empty">${query ? "검색 결과가 없습니다." : "설정이 없습니다. 설정 추가로 만들어 보세요."}</p>`;
  renderSysSaveButton();
}
/** 고친 행의 "변경됨" 배지 (저장된 값은 툴팁) @param {object} setting @returns {string} HTML */
function sysDirtyBadge(setting) { return `<span class="sys-dirty-badge" title="저장된 값: ${esc(setting.value || "(없음)")}"><i></i>변경됨</span>`; }
/** 고친 행의 되돌리기 버튼 @param {object} setting @returns {string} HTML */
function sysRevertButton(setting) { return `<button type="button" class="sys-revert" data-sys-revert="${esc(setting.key)}" aria-label="${esc(setting.name)} 되돌리기" title="저장된 값으로 되돌리기">${SYS_ICON_REVERT}</button>`; }
/**
 * 입력 중인 행의 변경 표시(강조선·배지·되돌리기)만 맞춘다. (다시 그리면 입력 포커스가 사라지므로)
 * @param {Element} row - 행 요소
 * @param {object} setting - 설정
 * @param {boolean} dirty - 저장된 값과 다른지
 * @returns {void}
 */
function syncSysRowDirty(row, setting, dirty) {
  row.classList.toggle("dirty", dirty);
  row.querySelector(".sys-dirty-badge")?.remove();
  row.querySelector(".sys-revert")?.remove();
  if (!dirty) return;
  row.querySelector(".sys-name").insertAdjacentHTML("beforeend", sysDirtyBadge(setting));
  row.querySelector(".sys-row-actions").insertAdjacentHTML("afterbegin", sysRevertButton(setting));
}
/** 저장 버튼 (바뀐 값이 있고 모두 올바를 때만 활성, 바뀐 개수 표시) @returns {void} */
function renderSysSaveButton() {
  const changes = sysChanges();
  const invalid = changes.some((change) => sysValidate(sysStore.settings.find((setting) => setting.key === change.key), change.value));
  const button = document.querySelector("#sysSave");
  button.textContent = changes.length ? `저장 (${changes.length})` : "저장";
  button.classList.toggle("primary-button", changes.length > 0);
  button.classList.toggle("secondary-button", changes.length === 0);
  button.disabled = changes.length === 0 || invalid;
  button.title = invalid ? "잘못된 값을 고쳐야 저장할 수 있습니다." : "";
}
/** 변경 이력(검색 조건·페이지)을 그린다. @returns {void} */
function renderSysHistory() {
  const { date, groupId, key, page } = sysView.hist;
  const from = date ? new Date(`${date}T00:00:00+09:00`).toISOString() : null;
  const to = date ? new Date(new Date(`${date}T00:00:00+09:00`).getTime() + 86400000).toISOString() : null;
  const keyword = key.trim().toLowerCase();
  const matched = sysStore.histories.filter((history) => (!date || (history.changedAt >= from && history.changedAt < to)) && (!groupId || history.groupId === groupId) && (!keyword || (history.key ?? "").toLowerCase().includes(keyword)));
  const pages = Math.max(1, Math.ceil(matched.length / SYS_PAGE_SIZE));
  const current = Math.min(page, pages);
  const format = new Intl.DateTimeFormat("sv-SE", { timeZone:"Asia/Seoul", year:"numeric", month:"2-digit", day:"2-digit", hour:"2-digit", minute:"2-digit", second:"2-digit", hour12:false });
  document.querySelector("#sysHistDate").value = date ?? "";
  document.querySelector("#sysHistDateClear").classList.toggle("hidden", !date);
  document.querySelector("#sysHistGroup").innerHTML = '<option value="">전체</option>' + sysRoots().map((group) => `<option value="${esc(group.id)}"${group.id === groupId ? " selected" : ""}>${esc(group.id)}</option>`).join("");
  document.querySelector("#sysHistKey").value = key;
  document.querySelector("#sysHistCount").textContent = matched.length;
  document.querySelector("#sysHistBody").innerHTML = matched.slice((current - 1) * SYS_PAGE_SIZE, current * SYS_PAGE_SIZE).map((history) => `<tr><td>${esc(history.groupId)}</td><td>${esc(history.groupName)}</td><td class="mono">${esc(history.key)}</td><td>${esc(history.name)}</td><td>${esc(history.nowValue ?? "")}</td><td><span class="sys-action ${SYS_ACTION[history.action].tone}">${SYS_ACTION[history.action].label}</span></td><td>${esc(history.prevValue ?? "")}</td><td class="nowrap">${format.format(new Date(history.changedAt)).replace(/-/g, ".")}</td><td>${esc(history.changedBy)}</td></tr>`).join("");
  document.querySelector("#sysHistEmpty").classList.toggle("hidden", matched.length > 0);
  const nav = (target, label, text) => `<button type="button" data-sys-page="${target}" aria-label="${label}"${target < 1 || target > pages || target === current ? " disabled" : ""}>${text}</button>`;
  document.querySelector("#sysHistPages").innerHTML = matched.length ? nav(1, "처음 페이지", "«") + nav(current - 1, "이전 페이지", "‹") + Array.from({ length:pages }, (_, index) => `<button type="button" class="page${index + 1 === current ? " active" : ""}" data-sys-page="${index + 1}">${index + 1}</button>`).join("") + nav(current + 1, "다음 페이지", "›") + nav(pages, "마지막 페이지", "»") : "";
}
/** 시스템 설정 화면 전체를 다시 그린다. @returns {void} */
function renderSys() {
  renderSysTabs();
  if (sysTab() === SYS_HISTORY_TAB) renderSysHistory(); else renderSysSections();
  if (!document.querySelector("#sysGroupModal").classList.contains("hidden")) renderSysGroupTable();
}
/** 모달을 연다/닫는다. @param {string|null} id - 열 모달 id (null이면 설정·그룹 창 모두 닫기) @returns {void} */
function sysModal(id) {
  ["#sysSettingModal","#sysGroupModal"].forEach((selector) => document.querySelector(selector).classList.toggle("hidden", selector !== id));
}
/** 삭제 확인 창 닫기 @returns {void} */
function sysCloseConfirm() { document.querySelector("#sysConfirmModal").classList.add("hidden"); sysView.confirm = null; }
/**
 * 삭제 확인 창을 연다. (그룹 관리 창 위에 겹쳐 열릴 수 있다)
 * @param {string} kind - "setting" | "group"
 * @param {object} target - 삭제할 설정 또는 그룹
 * @returns {void}
 */
function openSysConfirm(kind, target) {
  sysView.confirm = { kind, target };
  document.querySelector("#sysConfirmTitle").textContent = kind === "setting" ? "설정을 삭제할까요?" : "그룹을 삭제할까요?";
  document.querySelector("#sysConfirmText").textContent = kind === "setting" ? `${target.name} (${target.key}) 설정을 삭제합니다. 삭제 기록은 변경 이력에 남습니다.` : `${target.name} (${target.id}) 그룹을 삭제합니다. 하위 그룹이나 설정이 남아 있으면 삭제되지 않습니다.`;
  document.querySelector("#sysConfirmError").textContent = "";
  document.querySelector("#sysConfirmModal").classList.remove("hidden");
}

/* 설정 추가·수정 창 */
/** 설정 창의 입력 상태로 키 안내·값 입력·확인 버튼을 다시 그린다. @returns {void} */
function renderSysSettingForm() {
  const form = sysView.modal.form;
  document.querySelector("#sysFormKeyHint").innerHTML = form.ownerId && form.keyName ? `저장될 키: <code>${esc(form.ownerId)}.${esc(form.keyName)}</code>` : "";
  const choice = SYS_CHOICE_TYPES.includes(form.type);
  document.querySelectorAll(".sys-option-field").forEach((element) => element.classList.toggle("hidden", !choice));
  document.querySelector("#sysFormOptionList").innerHTML = (form.options ?? []).map((option) => `<li>${esc(option)}<button type="button" data-sys-option-remove="${esc(option)}" aria-label="${esc(option)} 선택지 삭제">×</button></li>`).join("");
  document.querySelector("#sysFormValue").innerHTML = sysValueInput({ type:form.type || "STR", options:choice ? form.options : null }, form.value, { key:"__form__", label:"설정 값", id:"sysFormValueInput", placeholder:"값 입력" });
  document.querySelector("#sysSettingSubmit").disabled = !(form.ownerId && form.keyName && form.name.trim() && form.type && form.access && (!choice || form.options?.length));
}
/**
 * 설정 추가(setting 없음)·수정 창을 연다.
 * @param {object} [setting] - 수정할 설정
 * @returns {void}
 */
function openSysSettingModal(setting) {
  const ownerId = setting ? (setting.subGroupId ?? setting.groupId) : "";
  sysView.modal = { mode:setting ? "update" : "create", form:{ ownerId, keyName:setting ? setting.key.slice(ownerId.length + 1) : "", name:setting?.name ?? "", type:setting?.type ?? "", value:setting?.value ?? "", description:setting?.description ?? "", access:setting?.access ?? "", options:setting?.options ?? [] } };
  const form = sysView.modal.form;
  document.querySelector("#sysSettingTitle").textContent = setting ? "설정 수정" : "설정 추가";
  const owner = document.querySelector("#sysFormOwner");
  owner.innerHTML = '<option value="">상위그룹 선택</option>' + [...sysStore.groups].sort((a, b) => a.id.localeCompare(b.id)).map((group) => `<option value="${esc(group.id)}"${group.id === ownerId ? " selected" : ""}>${esc(group.id)} (${esc(group.name)})</option>`).join("");
  owner.disabled = Boolean(setting);
  const key = document.querySelector("#sysFormKey");
  key.value = form.keyName; key.disabled = Boolean(setting);
  document.querySelector("#sysFormName").value = form.name;
  document.querySelector("#sysFormType").value = form.type;
  document.querySelector("#sysFormDesc").value = form.description;
  document.querySelectorAll('[name="sysAccess"]').forEach((radio) => { radio.checked = radio.value === form.access; });
  document.querySelector("#sysSettingError").textContent = "";
  document.querySelector("#sysFormOptionInput").value = "";
  document.querySelector("#sysFormOptionError").textContent = "";
  renderSysSettingForm();
  sysModal("#sysSettingModal");
}
document.querySelector("#sysFormOwner").addEventListener("change", (event) => { sysView.modal.form.ownerId = event.target.value; renderSysSettingForm(); });
document.querySelector("#sysFormKey").addEventListener("input", (event) => { event.target.value = event.target.value.toUpperCase(); sysView.modal.form.keyName = event.target.value; renderSysSettingForm(); });
document.querySelector("#sysFormName").addEventListener("input", (event) => { sysView.modal.form.name = event.target.value; renderSysSettingForm(); });
document.querySelector("#sysFormDesc").addEventListener("input", (event) => { sysView.modal.form.description = event.target.value; });
document.querySelector("#sysFormType").addEventListener("change", (event) => {
  const form = sysView.modal.form;
  form.type = event.target.value;
  // 유형을 바꾸면 값을 비우고(Boolean은 false), 선택형끼리는 선택지를 그대로 둔다.
  form.value = form.type === "BOOL" ? "false" : "";
  if (!SYS_CHOICE_TYPES.includes(form.type)) form.options = [];
  renderSysSettingForm();
});
document.querySelectorAll('[name="sysAccess"]').forEach((radio) => radio.addEventListener("change", () => { sysView.modal.form.access = radio.value; renderSysSettingForm(); }));
const sysFormValue = document.querySelector("#sysFormValue");
sysFormValue.addEventListener("click", (event) => { if (!event.target.closest("[data-sys-bool]")) return; const form = sysView.modal.form; form.value = form.value === "true" ? "false" : "true"; renderSysSettingForm(); });
sysFormValue.addEventListener("change", (event) => {
  const form = sysView.modal.form;
  if (event.target.matches("[data-sys-check]")) form.value = sysCheckedValue(sysFormValue, "__form__");
  else if (event.target.matches("select, input[type=radio]")) form.value = event.target.value;
  else return;
  renderSysSettingForm();
});
sysFormValue.addEventListener("input", (event) => { if (event.target.matches("input[type=text], input[type=number], textarea[data-sys-value]")) sysView.modal.form.value = event.target.value; });
sysFormValue.addEventListener("keydown", (event) => {
  if (!event.target.matches("[data-sys-chip-input]") || event.key !== "Enter" || event.isComposing) return;
  event.preventDefault();
  const form = sysView.modal.form;
  const result = sysAddChip(form.value, event.target.value);
  if (result.error) { const error = sysFormValue.querySelector("[data-sys-chip-error]"); error.textContent = result.error; error.hidden = false; return; }
  form.value = result.value;
  renderSysSettingForm();
  sysFormValue.querySelector("[data-sys-chip-input]")?.focus();
});
sysFormValue.addEventListener("click", (event) => {
  const remove = event.target.closest("[data-sys-chip-remove]");
  if (!remove) return;
  const form = sysView.modal.form;
  form.value = sysRemoveChip(form.value, Number(remove.dataset.chipIndex));
  renderSysSettingForm();
  sysFormValue.querySelector("[data-sys-chip-input]")?.focus();
});
/** 입력한 선택지를 추가한다. (비거나 쉼표·중복이면 안내) @returns {void} */
function addSysOption() {
  const input = document.querySelector("#sysFormOptionInput");
  const option = input.value.trim();
  const form = sysView.modal.form;
  const error = !option ? "선택지를 입력하세요." : option.includes(",") ? "선택지에는 쉼표(,)를 쓸 수 없습니다." : form.options.includes(option) ? "이미 있는 선택지입니다." : "";
  document.querySelector("#sysFormOptionError").textContent = error;
  if (error) return;
  form.options = [...form.options, option];
  input.value = "";
  renderSysSettingForm();
}
document.querySelector("#sysFormOptionAdd").addEventListener("click", addSysOption);
document.querySelector("#sysFormOptionInput").addEventListener("keydown", (event) => { if (event.key !== "Enter") return; event.preventDefault(); addSysOption(); });
document.querySelector("#sysFormOptionList").addEventListener("click", (event) => {
  const button = event.target.closest("[data-sys-option-remove]");
  if (!button) return;
  const form = sysView.modal.form;
  form.options = form.options.filter((option) => option !== button.dataset.sysOptionRemove);
  // 지운 선택지는 고른 값에서도 뺀다.
  form.value = form.type === "CHECK" ? form.value.split(",").filter((item) => form.options.includes(item)).join(",") : (form.options.includes(form.value) ? form.value : "");
  renderSysSettingForm();
});
document.querySelector("#sysSettingForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const { mode, form } = sysView.modal;
  const key = `${form.ownerId}.${form.keyName}`;
  const rootId = form.ownerId.split(".")[0];
  const error = !form.ownerId ? "상위그룹을 선택하세요."
    : !SYS_CODE_PATTERN.test(form.keyName) ? "키는 영문 대문자로 시작하고 대문자·숫자·밑줄(_)만 쓸 수 있습니다."
    : !form.name.trim() ? "속성명을 입력하세요."
    : mode === "create" && sysStore.settings.some((setting) => setting.key === key) ? "이미 같은 키가 있습니다. 다른 키로 입력하세요."
    : sysValidate({ type:form.type, options:SYS_CHOICE_TYPES.includes(form.type) ? form.options : null }, form.value);
  if (error) { document.querySelector("#sysSettingError").textContent = error; return; }
  const next = { key, groupId:rootId, subGroupId:form.ownerId === rootId ? null : form.ownerId, name:form.name.trim(), description:form.description.trim() || null, type:form.type, value:form.value || null, options:SYS_CHOICE_TYPES.includes(form.type) ? form.options : null, access:form.access };
  if (mode === "create") { sysStore.settings.push(next); sysLog("I", next, null); }
  else {
    const setting = sysStore.settings.find((item) => item.key === key);
    const prev = setting.value;
    Object.assign(setting, next);
    if (prev !== setting.value) sysLog("U", setting, prev);
    delete sysView.drafts[key];
  }
  writeSysStore(); sysModal(null); renderSys(); sysToast("설정을 저장했습니다.");
});

/* 그룹 관리 창 */
/** 그룹 관리 창의 추가 줄 안내·버튼과 표를 그린다. @returns {void} */
function renderSysGroupTable() {
  const groups = [...sysStore.groups].sort((a, b) => a.id.localeCompare(b.id));
  const parent = document.querySelector("#sysGroupParent");
  const selected = parent.value;
  parent.innerHTML = '<option value="">상위 그룹 선택</option>' + groups.map((group) => `<option value="${esc(group.id)}"${group.id === selected ? " selected" : ""}>${esc(group.id)}</option>`).join("");
  document.querySelector("#sysGroupBody").innerHTML = groups.map((group) => `<tr><td>${esc(sysParent(group.id) ?? "최상위")}</td><td class="mono">${esc(group.id)}</td><td>${esc(group.name)}</td><td><input class="sys-input" value="${esc(group.description ?? "")}" data-sys-group-desc="${esc(group.id)}" aria-label="${esc(group.name)} 그룹 설명" maxlength="200" placeholder="그룹 설명 입력" /></td><td><button type="button" class="sys-icon-button" data-sys-group-delete="${esc(group.id)}" aria-label="${esc(group.name)} 그룹 삭제">${SYS_ICON_DELETE}</button></td></tr>`).join("");
  renderSysGroupHint();
}
/** 추가될 그룹코드 안내와 그룹 추가 버튼 상태 @returns {void} */
function renderSysGroupHint() {
  const parent = document.querySelector("#sysGroupParent").value;
  const code = document.querySelector("#sysGroupCode").value;
  const name = document.querySelector("#sysGroupName").value.trim();
  const invalid = code && !SYS_CODE_PATTERN.test(code);
  document.querySelector("#sysGroupHint").innerHTML = invalid ? '<span class="sys-invalid">영문 대문자로 시작하고 대문자·숫자·밑줄(_)만 쓸 수 있습니다.</span>' : `추가될 그룹코드: <code>${code ? esc(parent ? `${parent}.${code}` : code) : "-"}</code>${parent ? "" : " (상위 그룹을 고르지 않으면 최상위 그룹 = 화면 탭)"}`;
  document.querySelector("#sysGroupAdd").disabled = !code || invalid || !name;
}
document.querySelector("#sysGroupParent").addEventListener("change", renderSysGroupHint);
document.querySelector("#sysGroupCode").addEventListener("input", (event) => { event.target.value = event.target.value.toUpperCase(); renderSysGroupHint(); });
document.querySelector("#sysGroupName").addEventListener("input", renderSysGroupHint);
document.querySelector("#sysGroupForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const parent = document.querySelector("#sysGroupParent").value;
  const code = document.querySelector("#sysGroupCode").value;
  const id = parent ? `${parent}.${code}` : code;
  if (!SYS_CODE_PATTERN.test(code) || !document.querySelector("#sysGroupName").value.trim()) return;
  if (sysStore.groups.some((group) => group.id === id)) { sysToast("이미 같은 코드의 그룹이 있습니다.", true); return; }
  sysStore.groups.push({ id, name:document.querySelector("#sysGroupName").value.trim(), description:document.querySelector("#sysGroupDesc").value.trim() || null });
  ["#sysGroupCode","#sysGroupName","#sysGroupDesc"].forEach((selector) => { document.querySelector(selector).value = ""; });
  writeSysStore(); renderSys(); sysToast("그룹을 추가했습니다.");
});
document.querySelector("#sysGroupBody").addEventListener("change", (event) => {
  const input = event.target.closest("[data-sys-group-desc]");
  if (!input) return;
  const group = sysStore.groups.find((item) => item.id === input.dataset.sysGroupDesc);
  if ((group.description ?? "") === input.value.trim()) return;
  group.description = input.value.trim() || null;
  writeSysStore(); sysToast("그룹 설명을 저장했습니다.");
});
document.querySelector("#sysGroupBody").addEventListener("click", (event) => {
  const button = event.target.closest("[data-sys-group-delete]");
  if (button) openSysConfirm("group", sysStore.groups.find((group) => group.id === button.dataset.sysGroupDelete));
});

/* 목록·탭·이력 이벤트 */
document.querySelector("#sysTabs").addEventListener("click", (event) => { const tab = event.target.closest("[data-sys-tab]"); if (!tab) return; sysView.tab = tab.dataset.sysTab; renderSys(); });
document.querySelector("#sysSearch").addEventListener("input", (event) => { sysView.query = event.target.value; renderSysSections(); });
const sysSections = document.querySelector("#sysSections");
sysSections.addEventListener("click", (event) => {
  const toggle = event.target.closest("[data-sys-toggle]");
  if (toggle) { const id = toggle.dataset.sysToggle; if (sysView.collapsed.has(id)) sysView.collapsed.delete(id); else sysView.collapsed.add(id); renderSysSections(); return; }
  const edit = event.target.closest("[data-sys-edit]");
  if (edit) { openSysSettingModal(sysStore.settings.find((setting) => setting.key === edit.dataset.sysEdit)); return; }
  const remove = event.target.closest("[data-sys-delete]");
  if (remove) { openSysConfirm("setting", sysStore.settings.find((setting) => setting.key === remove.dataset.sysDelete)); return; }
  const revert = event.target.closest("[data-sys-revert]");
  if (revert) { delete sysView.drafts[revert.dataset.sysRevert]; renderSysSections(); return; }
  const chipRemove = event.target.closest("[data-sys-chip-remove]");
  if (chipRemove) {
    const key = chipRemove.dataset.sysChipRemove;
    const current = sysView.drafts[key] ?? sysStore.settings.find((setting) => setting.key === key).value ?? "";
    sysView.drafts[key] = sysRemoveChip(current, Number(chipRemove.dataset.chipIndex));
    renderSysSections();
    sysSections.querySelector(`[data-sys-chip-input="${CSS.escape(key)}"]`)?.focus();
    return;
  }
  const toggleValue = event.target.closest("[data-sys-bool]");
  if (toggleValue) { const key = toggleValue.dataset.sysBool; const current = sysView.drafts[key] ?? sysStore.settings.find((setting) => setting.key === key).value ?? "false"; sysView.drafts[key] = current === "true" ? "false" : "true"; renderSysSections(); }
});
sysSections.addEventListener("change", (event) => {
  const check = event.target.closest("input[data-sys-check]");
  if (check) { sysView.drafts[check.dataset.sysCheck] = sysCheckedValue(sysSections, check.dataset.sysCheck); renderSysSections(); return; }
  const input = event.target.closest("select[data-sys-value], input[type=radio][data-sys-value]");
  if (!input) return;
  sysView.drafts[input.dataset.sysValue] = input.value;
  renderSysSections();
});
sysSections.addEventListener("input", (event) => {
  const input = event.target.closest("input[type=text][data-sys-value], input[type=number][data-sys-value], textarea[data-sys-value]");
  if (!input) return;
  sysView.drafts[input.dataset.sysValue] = input.value;
  // 입력 중 포커스를 잃지 않도록 해당 행 표시만 갱신한다.
  const setting = sysStore.settings.find((item) => item.key === input.dataset.sysValue);
  const error = sysValidate(setting, input.value);
  input.classList.toggle("invalid", Boolean(error));
  if (input.nextElementSibling?.classList.contains("sys-invalid")) input.nextElementSibling.remove();
  if (error) input.insertAdjacentHTML("afterend", `<small class="sys-invalid">${esc(error)}</small>`);
  syncSysRowDirty(input.closest(".sys-row"), setting, input.value !== (setting.value ?? ""));
  renderSysSaveButton();
});
sysSections.addEventListener("keydown", (event) => {
  const input = event.target.closest("[data-sys-chip-input]");
  if (!input || event.key !== "Enter" || event.isComposing) return;
  event.preventDefault();
  const key = input.dataset.sysChipInput;
  const current = sysView.drafts[key] ?? sysStore.settings.find((setting) => setting.key === key).value ?? "";
  const result = sysAddChip(current, input.value);
  const error = sysSections.querySelector(`[data-sys-chip-error="${CSS.escape(key)}"]`);
  if (result.error) { error.textContent = result.error; error.hidden = false; return; }
  sysView.drafts[key] = result.value;
  renderSysSections();
  sysSections.querySelector(`[data-sys-chip-input="${CSS.escape(key)}"]`)?.focus();
});
document.querySelector("#sysSave").addEventListener("click", () => {
  const changes = sysChanges();
  if (changes.some((change) => sysValidate(sysStore.settings.find((setting) => setting.key === change.key), change.value))) return;
  changes.forEach((change) => { const setting = sysStore.settings.find((item) => item.key === change.key); const prev = setting.value; setting.value = change.value || null; if (prev !== setting.value) sysLog("U", setting, prev); });
  sysView.drafts = {}; writeSysStore(); renderSys(); sysToast("저장했습니다.");
});
document.querySelector("#sysAddSetting").addEventListener("click", () => openSysSettingModal());
document.querySelector("#sysOpenGroups").addEventListener("click", () => { ["#sysGroupCode","#sysGroupName","#sysGroupDesc"].forEach((selector) => { document.querySelector(selector).value = ""; }); document.querySelector("#sysGroupParent").value = ""; sysModal("#sysGroupModal"); renderSysGroupTable(); });
document.querySelectorAll("[data-sys-close]").forEach((button) => button.addEventListener("click", () => sysModal(null)));
["#sysSettingModal","#sysGroupModal"].forEach((selector) => document.querySelector(selector).addEventListener("click", (event) => { if (event.target.id === selector.slice(1)) sysModal(null); }));
document.querySelector("[data-sys-confirm-cancel]").addEventListener("click", sysCloseConfirm);
document.querySelector("#sysConfirmModal").addEventListener("click", (event) => { if (event.target.id === "sysConfirmModal") sysCloseConfirm(); });
document.querySelector("#sysConfirmOk").addEventListener("click", () => {
  const { kind, target } = sysView.confirm;
  if (kind === "group") {
    if (sysStore.groups.some((group) => group.id.startsWith(`${target.id}.`)) || sysStore.settings.some((setting) => setting.groupId === target.id || setting.subGroupId === target.id)) { document.querySelector("#sysConfirmError").textContent = "사용 중이라 삭제할 수 없습니다. 하위 그룹이나 설정을 먼저 삭제하세요."; return; }
    sysStore.groups = sysStore.groups.filter((group) => group.id !== target.id);
  } else {
    sysStore.settings = sysStore.settings.filter((setting) => setting.key !== target.key);
    delete sysView.drafts[target.key];
    sysLog("D", target, target.value);
  }
  writeSysStore(); sysCloseConfirm(); renderSys(); sysToast(kind === "group" ? "그룹을 삭제했습니다." : "설정을 삭제했습니다.");
});
document.querySelector("#sysHistDate").addEventListener("change", (event) => { sysView.hist = { ...sysView.hist, date:event.target.value || null, page:1 }; renderSysHistory(); });
document.querySelector("#sysHistDateClear").addEventListener("click", () => { sysView.hist = { ...sysView.hist, date:null, page:1 }; renderSysHistory(); });
document.querySelector("#sysHistGroup").addEventListener("change", (event) => { sysView.hist = { ...sysView.hist, groupId:event.target.value, page:1 }; renderSysHistory(); });
document.querySelector("#sysHistKey").addEventListener("input", (event) => { sysView.hist = { ...sysView.hist, key:event.target.value, page:1 }; renderSysHistory(); });
document.querySelector("#sysHistReset").addEventListener("click", () => { sysView.hist = { date:kstToday(), groupId:"", key:"", page:1 }; renderSysHistory(); });
document.querySelector("#sysHistPages").addEventListener("click", (event) => { const button = event.target.closest("[data-sys-page]"); if (!button || button.disabled) return; sysView.hist = { ...sysView.hist, page:Number(button.dataset.sysPage) }; renderSysHistory(); });
renderSys();

/* ───────── 회원가입 · 가입 승인 · 내 정보 (화면 기획용 목업: 실제 인증·발송·저장 없음) ───────── */
const ACCOUNT_STORE_KEY = "prototype-account-v2";
/** 데모 학원 코드 → 학원명 */
const ACADEMY_CODES = { RAON:"라온 학원", BRIDGE:"브릿지 학원" };
const CLASS_OPTIONS = ["중3 수학 심화","고1 영어 A","고2 과학"];
/** 알림 받는 방법. paid: 학원이 유료 발송을 연결해야 실제로 받을 수 있음 */
const NOTIFY_METHODS = [
  { id:"email", icon:"✉", name:"이메일", desc:"채점 결과·공지를 메일로 받아요", chip:"무료" },
  { id:"push", icon:"◉", name:"앱 푸시", desc:"이 기기 브라우저 알림으로 바로 받아요", chip:"무료" },
  { id:"sms", icon:"✆", name:"문자 메시지", desc:"휴대폰 문자로 받아요", chip:"준비 중", paid:true },
  { id:"kakao", icon:"TALK", name:"카카오톡", desc:"카카오톡 알림톡으로 받아요", chip:"준비 중", paid:true }
];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^01[016789]-?\d{3,4}-?\d{4}$/;
/** 역할별 내 정보 데모 계정 */
const ACCOUNT_PROFILES = {
  student:{ name:"유재혁", role:"학생", academy:"라온 학원", email:"jaehyuk@student.kr", phone:"01012345678", classLabel:"클래스", className:"고2 과학", joined:"2026-03-02" },
  admin:{ name:"전선생", role:"선생님 · 학원 관리자", academy:"라온 학원", email:"jeon@raon.kr", phone:"01098765432", classLabel:"담당 클래스", className:"고2 과학 외 2개", joined:"2025-12-15" }
};

/**
 * 기본 알림 설정(아무것도 고르지 않은 상태).
 * @returns {{methods: string[], email: string, pushAllowed: boolean, sms: {useVerified: boolean, phone: string}, kakao: {useVerified: boolean, phone: string}}}
 */
function defaultNotify() {
  return { methods:["email"], email:ACCOUNT_PROFILES.student.email, pushAllowed:false, sms:{ useVerified:true, phone:"" }, kakao:{ useVerified:true, phone:"" } };
}
/**
 * 저장된 목업 상태(가입 신청 목록·알림 설정)를 읽는다. 없거나 읽지 못하면 기본값.
 * @returns {{signups: object[], notify: object}}
 */
function readAccountStore() {
  const seed = {
    signups:[
      { id:1, type:"student", name:"이서연", grade:"중3", academy:"라온 학원", email:"seoyeon@student.kr", phone:"01023456789", requestedAt:"2026-11-20 18:42", status:"pending" },
      { id:2, type:"student", name:"최민준", grade:"고1", academy:"라온 학원", email:"minjun@student.kr", phone:"01034567890", requestedAt:"2026-11-21 09:15", status:"pending" },
      { id:3, type:"student", name:"정하은", grade:"고2", academy:"라온 학원", email:"haeun@student.kr", phone:"01045678901", requestedAt:"2026-11-21 10:03", status:"pending" },
      { id:4, type:"teacher", name:"박선생", grade:"", academy:"라온 학원", email:"park@teacher.kr", phone:"01056789012", requestedAt:"2026-11-22 11:30", status:"pending" }
    ],
    users:[],
    locks:{},
    // 비밀번호를 재설정한 데모·가입 승인 계정 (이메일 → { email, role, password, mustChange })
    passwords:{},
    notify:defaultNotify()
  };
  try {
    const saved = JSON.parse(localStorage.getItem(ACCOUNT_STORE_KEY));
    return saved && Array.isArray(saved.signups) ? { signups:saved.signups, users:saved.users ?? [], locks:saved.locks ?? {}, passwords:saved.passwords ?? {}, notify:{ ...seed.notify, ...saved.notify } } : seed;
  } catch { return seed; }
}
const accountStore = readAccountStore();
/** @returns {void} */
function writeAccountStore() {
  try { localStorage.setItem(ACCOUNT_STORE_KEY, JSON.stringify(accountStore)); } catch { /* 저장소를 쓸 수 없으면 새로고침 시 초기화된다 */ }
}
/**
 * 휴대폰 번호를 010-1234-5678 형태로 바꾼다.
 * @param {string} phone - 숫자만 또는 하이픈 포함 번호
 * @returns {string}
 */
function formatPhone(phone) {
  const digits = String(phone).replaceAll(/\D/g, "");
  return digits.length === 11 ? `${digits.slice(0,3)}-${digits.slice(3,7)}-${digits.slice(7)}` : digits.replace(/^(\d{3})(\d{3})(\d{4})$/, "$1-$2-$3");
}
/**
 * 휴대폰 번호 가운데를 가린다. (010-****-5678)
 * @param {string} phone - 휴대폰 번호
 * @returns {string}
 */
function maskPhone(phone) {
  const [head,,tail] = formatPhone(phone).split("-");
  return tail ? `${head}-****-${tail}` : formatPhone(phone);
}
/**
 * HTML에 넣을 문자열의 특수 문자를 바꾼다.
 * @param {string} text - 원본 문자열
 * @returns {string}
 */
function escapeHtml(text) {
  return String(text ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
}
/** @returns {string} 지금 시각 "YYYY-MM-DD HH:MM" */
function nowStamp() {
  const date = new Date();
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/* ── 로그인 · 회원가입 화면 ── */
const authScreen = document.querySelector("#authScreen");
const signupDraft = { type:"student", academy:null };
/**
 * 로그인/회원가입 화면을 연다.
 * @param {"login"|"signup"} view - 보여줄 화면
 * @returns {void}
 */
function openAuth(view) {
  authScreen.hidden = false;
  document.body.classList.add("auth-open");
  authScreen.querySelectorAll("[data-auth-view]").forEach((card) => { card.hidden = card.dataset.authView !== view; });
  if (view === "signup") showSignupStep(1);
  authScreen.querySelector(".auth-main").scrollTo?.({ top:0 });
}
/** @returns {void} 로그인 화면을 닫고 둘러보던 화면으로 돌아간다. */
function closeAuth() {
  authScreen.hidden = true;
  document.body.classList.remove("auth-open");
  // #login·#signup 대신 보던 화면 주소로 되돌린다.
  const current = document.body.dataset.currentPage;
  history.replaceState(null, "", location.pathname + location.search + (current ? pageHash(current) : ""));
}
/**
 * 회원가입 단계를 바꾼다.
 * @param {number} step - 1 기본 정보, 2 승인 대기
 * @returns {void}
 */
function showSignupStep(step) {
  authScreen.querySelectorAll("[data-signup-step]").forEach((panel) => { panel.hidden = Number(panel.dataset.signupStep) !== step; });
  document.querySelectorAll("#signupSteps [data-step]").forEach((item) => {
    const index = Number(item.dataset.step);
    item.classList.toggle("active", index === step);
    item.classList.toggle("done", index < step);
  });
}
/** @returns {void} 학생만 입력하는 항목(학년·보호자 안내)을 가입 유형에 맞게 보인다. */
function syncSignupType() {
  signupDraft.type = authScreen.querySelector('[name="signupType"]:checked').value;
  authScreen.querySelectorAll("[data-student-field]").forEach((field) => { field.hidden = signupDraft.type !== "student"; });
}
/** @returns {void} 학원 코드를 확인해 학원명을 보여준다. */
function checkAcademyCode() {
  const code = document.querySelector("#signupAcademyCode").value.trim().toUpperCase();
  const result = document.querySelector("#signupAcademyResult");
  signupDraft.academy = ACADEMY_CODES[code] ?? null;
  result.classList.toggle("ok", Boolean(signupDraft.academy));
  result.classList.toggle("bad", Boolean(code) && !signupDraft.academy);
  if (signupDraft.academy) result.textContent = `✓ ${signupDraft.academy}`;
  else result.textContent = code ? "학원 코드를 찾을 수 없습니다. (데모: RAON, BRIDGE)" : "학원에서 받은 코드를 입력하세요.";
}
document.querySelectorAll("[data-auth-go]").forEach((button) => button.addEventListener("click", () => openAuth(button.dataset.authGo)));
document.querySelectorAll("[data-auth-close]").forEach((button) => button.addEventListener("click", closeAuth));
/* 계정 메뉴(사이드바 ⋯): 내 정보 · 로그아웃. 사이드바 밖으로 띄우려고 fixed로 위치를 잡는다. */
const profileMenu = document.querySelector("#profileMenu");
const profileMenuToggle = document.querySelector("#profileMenuToggle");
/**
 * 계정 메뉴를 열거나 닫는다.
 * @param {boolean} open - 열지 여부
 * @returns {void}
 */
function setProfileMenu(open) {
  profileMenu.hidden = !open;
  profileMenuToggle.setAttribute("aria-expanded", String(open));
  if (!open) return;
  const rect = profileMenuToggle.getBoundingClientRect();
  // 펼친 사이드바(238px): 버튼 위쪽 / 접힌 사이드바(68px): 사이드바 오른쪽. 접히는 애니메이션 중에도 맞도록 폭은 상수로 둔다.
  const collapsed = document.body.classList.contains("sidebar-collapsed") || globalThis.matchMedia("(max-width: 820px)").matches;
  profileMenu.style.left = `${collapsed ? 76 : 12}px`;
  profileMenu.style.bottom = `${window.innerHeight - (collapsed ? rect.bottom : rect.top - 6)}px`;
  profileMenu.style.width = collapsed ? "180px" : "214px";
}
profileMenuToggle.addEventListener("click", (event) => { event.stopPropagation(); setProfileMenu(profileMenu.hidden); });
profileMenu.addEventListener("click", (event) => { if (event.target.closest("button")) setProfileMenu(false); });
document.addEventListener("click", (event) => { if (!profileMenu.hidden && !profileMenu.contains(event.target)) setProfileMenu(false); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !profileMenu.hidden) { setProfileMenu(false); profileMenuToggle.focus(); } });
window.addEventListener("resize", () => setProfileMenu(false));
// 로그아웃은 어느 화면에서든: 사이드바 계정 메뉴, 모바일 상단 버튼
document.querySelectorAll("[data-logout]").forEach((button) => button.addEventListener("click", () => openAuth("login")));
authScreen.querySelectorAll('[name="signupType"]').forEach((radio) => radio.addEventListener("change", syncSignupType));
document.querySelector("#signupAcademyCheck").addEventListener("click", checkAcademyCode);
document.querySelector("#signupAcademyCode").addEventListener("keydown", (event) => { if (event.key === "Enter") { event.preventDefault(); checkAcademyCode(); } });
document.querySelector("#signupAcademyCode").addEventListener("input", () => { signupDraft.academy = null; document.querySelector("#signupAcademyResult").classList.remove("ok","bad"); });
document.querySelector("#signupAgreeAll").addEventListener("change", (event) => { authScreen.querySelectorAll("[data-agree]").forEach((box) => { box.checked = event.target.checked; }); });
/** @returns {void} 개별 약관 체크에 맞춰 전체 동의 체크를 맞춘다. */
function syncAgreeAll() { document.querySelector("#signupAgreeAll").checked = [...authScreen.querySelectorAll("[data-agree]")].every((item) => item.checked); }
authScreen.querySelectorAll("[data-agree]").forEach((box) => box.addEventListener("change", syncAgreeAll));

/* 약관 보기: 가입 화면에서 약관 전문을 띄우고, 창에서 동의하면 해당 항목을 체크한다. (기획용 초안, 법률 검토 전) */
const TERMS = {
  service:{
    title:"서비스 이용약관",
    body:`<p class="terms-meta">시행일: 정식 서비스 시작일 · 기획용 초안 (법률 검토 전)</p>
<h3>제1조 (목적)</h3><p>이 약관은 쪽지시험(이하 "서비스")이 제공하는 시험지 업로드·자동 채점 서비스의 이용 조건과 절차, 회원과 서비스의 권리·의무를 정합니다.</p>
<h3>제2조 (용어)</h3><ol><li>"학원"은 서비스에 등록해 학원 코드를 받은 교육기관을 말합니다.</li><li>"선생님"은 학원 소속으로 시험지를 만들고 채점을 관리하는 회원을 말합니다.</li><li>"학생"은 학원 코드로 가입 신청하고 선생님의 승인을 받은 회원을 말합니다.</li></ol>
<h3>제3조 (회원 가입과 승인)</h3><ol><li>가입은 기본 정보를 입력해 신청하고, 학원(선생님)이 승인하면 완료됩니다.</li><li>학원은 소속을 확인할 수 없거나 정보가 사실과 다르면 가입 신청을 거절할 수 있으며, 거절 사유를 안내합니다.</li><li>만 14세 미만은 법정대리인(보호자)의 동의를 받아야 가입할 수 있습니다.</li></ol>
<h3>제4조 (계정 관리)</h3><p>회원은 아이디(이메일)와 비밀번호를 직접 관리해야 하며, 계정을 다른 사람에게 빌려주거나 넘길 수 없습니다. 계정이 도용된 것을 알게 되면 바로 학원 또는 서비스에 알려야 합니다.</p>
<h3>제5조 (서비스 내용)</h3><ol><li>시험지 사진 업로드와 촬영 품질 검사</li><li>OCR을 이용한 답안 인식과 자동 채점, 채점 결과·이력 조회</li><li>채점 결과와 학원 공지 알림 (회원이 고른 방법으로 발송)</li></ol><p>자동 채점 결과는 선생님의 검토를 거쳐 바뀌거나 확정될 수 있습니다.</p>
<h3>제6조 (회원의 의무)</h3><p>회원은 다른 사람의 시험지를 자기 것처럼 올리거나, 채점 결과를 조작하거나, 서비스 운영을 방해하는 행위를 해서는 안 됩니다.</p>
<h3>제7조 (업로드한 자료)</h3><p>회원이 올린 시험지 사진과 답안은 채점과 학습 기록 제공에만 사용하며, 그 권리는 회원과 학원에 있습니다.</p>
<h3>제8조 (이용 제한과 탈퇴)</h3><p>회원은 언제든지 탈퇴할 수 있습니다. 이 약관을 어기면 서비스 이용이 제한될 수 있습니다.</p>
<h3>제9조 (책임의 제한)</h3><p>손글씨 상태나 촬영 환경에 따라 OCR 인식 오류가 생길 수 있으며, 서비스는 선생님 검토 기능으로 이를 보완합니다. 천재지변 등 불가항력으로 서비스를 제공할 수 없는 경우에는 책임을 지지 않습니다.</p>`
  },
  privacy:{
    title:"개인정보 수집·이용 동의",
    body:`<p class="terms-meta">기획용 초안 (법률 검토 전)</p>
<p>쪽지시험은 회원 가입과 서비스 제공을 위해 아래와 같이 개인정보를 수집·이용합니다.</p>
<table class="terms-table"><thead><tr><th>수집 목적</th><th>수집 항목</th><th>보유 기간</th></tr></thead><tbody>
<tr><td>회원 가입, 본인 확인, 학원 승인</td><td>이름, 이메일, 비밀번호(암호화 저장), 휴대폰 번호(선택), 학년, 소속 학원</td><td>회원 탈퇴 시까지</td></tr>
<tr><td>시험지 채점과 결과 제공</td><td>시험지 사진, 답안 인식 결과, 점수, 채점 이력</td><td>회원 탈퇴 시까지</td></tr>
<tr><td>알림 발송</td><td>알림 받을 이메일·휴대폰 번호, 기기 알림 허용 정보</td><td>알림 해제 또는 탈퇴 시까지</td></tr>
</tbody></table>
<h3>동의를 거부할 권리</h3><p>개인정보 수집·이용에 동의하지 않을 수 있습니다. 다만 위 항목은 서비스 제공에 꼭 필요하므로, 동의하지 않으면 회원 가입을 할 수 없습니다.</p>
<h3>만 14세 미만 회원</h3><p>만 14세 미만 학생의 개인정보는 법정대리인(보호자)의 동의를 받아 수집합니다.</p>
<h3>처리 위탁</h3><p>알림 발송은 전문 업체에 맡겨 처리하며, 업체와 맡기는 업무는 개인정보 처리방침에서 안내합니다.</p>`
  }
};
let termsOpenKey = null;
/**
 * 약관 창을 연다.
 * @param {"service"|"privacy"} key - 약관 종류
 * @returns {void}
 */
function openTerms(key) {
  termsOpenKey = key;
  document.querySelector("#termsTitle").textContent = TERMS[key].title;
  const body = document.querySelector("#termsBody");
  body.innerHTML = TERMS[key].body;
  body.scrollTop = 0;
  const agreed = authScreen.querySelector(`[data-agree="${key}"]`).checked;
  document.querySelector("#termsAgree").textContent = agreed ? "동의함 ✓" : "동의";
  document.querySelector("#termsModal").classList.remove("hidden");
  body.focus();
}
/** @returns {void} 약관 창을 닫고 보기 버튼으로 초점을 돌린다. */
function closeTerms() {
  document.querySelector("#termsModal").classList.add("hidden");
  authScreen.querySelector(`[data-terms-open="${termsOpenKey}"]`)?.focus();
  termsOpenKey = null;
}
authScreen.querySelectorAll("[data-terms-open]").forEach((button) => button.addEventListener("click", () => openTerms(button.dataset.termsOpen)));
document.querySelectorAll("[data-terms-close]").forEach((button) => button.addEventListener("click", closeTerms));
document.querySelector("#termsModal").addEventListener("click", (event) => { if (event.target.id === "termsModal") closeTerms(); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape" && termsOpenKey) closeTerms(); });
document.querySelector("#termsAgree").addEventListener("click", () => {
  authScreen.querySelector(`[data-agree="${termsOpenKey}"]`).checked = true;
  syncAgreeAll();
  closeTerms();
});

/** 데모 계정 (비밀번호 확인·잠금 대상). 관리자는 잠그지 않는다. */
const DEMO_LOGINS = { "teacher@demo.com":{ password:"demo1234", admin:true, role:"admin" }, "student@demo.com":{ password:"demo1234", admin:false, role:"student" } };
/** 임시 비밀번호로 로그인한 직접 추가 계정 (비밀번호 변경 화면용) */
let changingUser = null;
document.querySelector("#loginForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.querySelector("#loginEmail").value.trim().toLowerCase();
  const password = document.querySelector("#loginPassword").value;
  const error = document.querySelector("#loginError");
  if (!EMAIL_PATTERN.test(email) || !password) { error.textContent = "이메일과 비밀번호를 입력해주세요."; return; }
  const added = accountStore.users.find((item) => item.email === email);
  // 직접 추가 계정은 그 계정의 비밀번호, 재설정한 데모·가입 승인 계정은 재설정한 비밀번호로 확인한다.
  const reset = added ? null : accountStore.passwords[email];
  const account = added ?? reset;
  const known = account ? { password:account.password, admin:false, role:account.role === "teacher" ? "admin" : "student" } : DEMO_LOGINS[email];
  if (known) {
    const lock = accountStore.locks[email] ?? { failed:0, lockedAt:null };
    if (lock.lockedAt && !known.admin) { error.textContent = "비밀번호를 5회 틀려 계정이 잠겼습니다. 선생님이나 관리자에게 잠금 해제를 요청해주세요."; return; }
    if (password !== known.password) {
      document.querySelector("#loginPassword").value = "";
      if (known.admin) { error.textContent = "이메일 또는 비밀번호가 올바르지 않습니다."; return; }
      lock.failed += 1;
      if (lock.failed >= 5) lock.lockedAt = nowStamp();
      accountStore.locks[email] = lock;
      writeAccountStore(); renderUsers();
      error.textContent = lock.lockedAt ? "비밀번호를 5회 틀려 계정이 잠겼습니다. 선생님이나 관리자에게 잠금 해제를 요청해주세요." : `이메일 또는 비밀번호가 올바르지 않습니다. (${5 - lock.failed}번 더 틀리면 계정이 잠깁니다)`;
      return;
    }
    delete accountStore.locks[email];
    writeAccountStore();
    if (account?.mustChange) {
      changingUser = account;
      error.textContent = "";
      openAuth("change-password");
      return;
    }
  }
  const signup = accountStore.signups.find((item) => item.email === email);
  if (signup?.status === "pending") { error.textContent = `${signup.academy} ${signup.type === "teacher" ? "관리자" : "선생님"}의 가입 승인을 기다리고 있습니다. 승인 전에는 학원 화면을 쓸 수 없어요.`; return; }
  if (signup?.status === "rejected") { error.textContent = `가입이 거절되었습니다. (${signup.rejectReason}) 학원에 문의해주세요.`; return; }
  error.textContent = "";
  closeAuth();
  let nextRole = known?.role ?? role;
  if (signup?.status === "approved") nextRole = signup.type === "teacher" ? "admin" : "student";
  applyRole(nextRole);
  sysToast("로그인했습니다. (데모)");
});
document.querySelector("#changePasswordForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const next = document.querySelector("#firstPassword").value;
  let message = "";
  if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(next)) message = "새 비밀번호는 8자 이상, 영문과 숫자를 섞어주세요.";
  else if (next !== document.querySelector("#firstPasswordConfirm").value) message = "새 비밀번호 확인이 일치하지 않습니다.";
  else if (changingUser && next === changingUser.password) message = "임시 비밀번호와 다른 비밀번호로 바꿔주세요.";
  document.querySelector("#changePasswordError").textContent = message;
  if (message || !changingUser) return;
  Object.assign(changingUser, { password:next, mustChange:false });
  writeAccountStore(); renderUsers();
  event.target.reset();
  closeAuth();
  applyRole(changingUser.role === "teacher" ? "admin" : "student");
  changingUser = null;
  sysToast("비밀번호를 바꿨습니다. 시작해볼까요?");
});

/* ── 사용자 관리 › 계정 직접 추가 (임시 비밀번호) ── */
/**
 * 임시 비밀번호를 만든다. 12자, 영문·숫자를 섞고 헷갈리는 글자(0·O·1·l·I)는 쓰지 않는다.
 * @returns {string}
 */
function makeTempPassword() {
  const letters = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ", digits = "23456789", all = letters + digits;
  const pick = (chars) => chars[Math.floor(Math.random() * chars.length)];
  const chars = [pick(letters), pick(digits), ...Array.from({ length:10 }, () => pick(all))];
  for (let i = chars.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [chars[i], chars[j]] = [chars[j], chars[i]]; }
  return chars.join("");
}
let addingRole = "student";
/** @returns {void} 계정 추가 창을 연다. (지금 보고 있는 종류) */
function openAddAccount() {
  addingRole = userRole;
  const student = addingRole === "student";
  document.querySelector("#addAccountTitle").textContent = student ? "학생 계정 추가" : "선생님 계정 추가";
  document.querySelector("#addAccountForm").reset();
  document.querySelector("#addAccountForm").hidden = false;
  document.querySelector("#tempPasswordPanel").hidden = true;
  document.querySelector("#addAccountSubmit").hidden = false;
  document.querySelector("#addAccountCancel").textContent = "취소";
  document.querySelector("#addAccountError").textContent = "";
  document.querySelectorAll("[data-add-student]").forEach((field) => { field.hidden = !student; });
  document.querySelector("#addAccountClass").innerHTML = `<option value="">클래스 선택</option>${CLASS_OPTIONS.map((name) => `<option>${name}</option>`).join("")}`;
  document.querySelector("#addAccountModal").classList.remove("hidden");
  document.querySelector("#addAccountName").focus();
}
/** @returns {void} */
function closeAddAccount() { document.querySelector("#addAccountModal").classList.add("hidden"); }
document.querySelector("#addAccountButton").addEventListener("click", openAddAccount);
document.querySelectorAll("[data-add-account-close]").forEach((button) => button.addEventListener("click", closeAddAccount));
document.querySelector("#addAccountGrade").addEventListener("change", (event) => {
  const select = document.querySelector("#addAccountClass");
  if (!select.value) select.value = CLASS_OPTIONS.find((name) => name.startsWith(event.target.value)) ?? "";
});
document.querySelector("#addAccountForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const value = (id) => document.querySelector(`#${id}`).value.trim();
  const student = addingRole === "student";
  const email = value("addAccountEmail").toLowerCase();
  const taken = [...Object.keys(DEMO_LOGINS), ...accountStore.users.map((item) => item.email), ...accountStore.signups.map((item) => item.email)].includes(email);
  let message = "";
  if (!value("addAccountName")) message = "이름을 입력해주세요.";
  else if (student && !value("addAccountGrade")) message = "학년을 선택해주세요.";
  else if (!EMAIL_PATTERN.test(email)) message = "이메일 형식을 확인해주세요.";
  else if (taken) message = "이미 가입한 이메일입니다. 다른 이메일을 입력해주세요.";
  else if (student && !value("addAccountClass")) message = "클래스를 배정해주세요.";
  else if (value("addAccountPhone") && !PHONE_PATTERN.test(value("addAccountPhone"))) message = "휴대폰 번호 형식을 확인해주세요.";
  document.querySelector("#addAccountError").textContent = message;
  if (message) return;
  const password = makeTempPassword();
  accountStore.users.push({ id:Date.now(), role:addingRole, name:value("addAccountName"), email, grade:student ? value("addAccountGrade") : "", className:student ? value("addAccountClass") : "", phone:value("addAccountPhone") ? formatPhone(value("addAccountPhone")) : "", password, mustChange:true, joinedAt:nowStamp() });
  writeAccountStore(); renderUsers();
  document.querySelector("#addAccountForm").hidden = true;
  document.querySelector("#tempPasswordPanel").hidden = false;
  document.querySelector("#addAccountSubmit").hidden = true;
  document.querySelector("#addAccountCancel").textContent = "확인";
  document.querySelector("#tempPasswordEmail").textContent = email;
  document.querySelector("#tempPasswordValue").textContent = password;
});
// 임시 비밀번호 복사 (계정 추가·비밀번호 재설정 창)
document.querySelectorAll("[data-copy-temp]").forEach((button) => button.addEventListener("click", () => {
  const value = button.closest("dd").querySelector("code").textContent;
  (navigator.clipboard?.writeText(value) ?? Promise.reject()).then(() => sysToast("임시 비밀번호를 복사했습니다."), () => sysToast("복사하지 못했습니다. 직접 적어주세요.", true));
}));

/* ── 사용자 관리 › 비밀번호 재설정 (선생님·관리자가 임시 비밀번호 재발급) ── */
/** @type {{name:string,email:string,role:"student"|"teacher"}|null} 재설정할 계정 */
let resetTarget = null;
/**
 * 비밀번호 재설정 확인 창을 연다.
 * @param {{name:string,email:string,role:"student"|"teacher"}} target - 재설정할 계정
 * @returns {void}
 */
function openResetPassword(target) {
  resetTarget = target;
  const locked = Boolean(accountStore.locks[target.email]?.lockedAt);
  document.querySelector("#resetLead").textContent = `${target.name}에게 새 임시 비밀번호를 발급합니다.`;
  const notes = ["지금 쓰는 비밀번호로는 더 이상 로그인할 수 없습니다.", "임시 비밀번호로 로그인하면 바로 새 비밀번호를 정하게 됩니다."];
  if (locked) notes.push("잠긴 계정이라 잠금도 함께 풀립니다.");
  const list = document.querySelector("#resetNotes");
  list.innerHTML = notes.map((note) => `<li>${note}</li>`).join("");
  list.hidden = false;
  document.querySelector("#resetTempPanel").hidden = true;
  document.querySelector("#resetSubmit").hidden = false;
  document.querySelector("#resetCancel").textContent = "취소";
  document.querySelector("#resetPasswordModal").classList.remove("hidden");
  document.querySelector("#resetSubmit").focus();
}
/** @returns {void} 비밀번호 재설정 창을 닫는다. */
function closeResetPassword() {
  document.querySelector("#resetPasswordModal").classList.add("hidden");
  resetTarget = null;
}
document.querySelectorAll("[data-reset-close]").forEach((button) => button.addEventListener("click", closeResetPassword));
document.querySelector("#resetSubmit").addEventListener("click", () => {
  if (!resetTarget) return;
  const { name, email, role: accountRole } = resetTarget;
  const password = makeTempPassword();
  const added = accountStore.users.find((item) => item.email === email);
  if (added) Object.assign(added, { password, mustChange:true });
  else accountStore.passwords[email] = { email, role:accountRole, password, mustChange:true };
  delete accountStore.locks[email];
  writeAccountStore(); renderUsers();
  document.querySelector("#resetLead").textContent = `${name}의 새 임시 비밀번호입니다. 본인에게 직접 전달해주세요.`;
  document.querySelector("#resetNotes").hidden = true;
  document.querySelector("#resetTempPanel").hidden = false;
  document.querySelector("#resetTempEmail").textContent = email;
  document.querySelector("#resetTempValue").textContent = password;
  document.querySelector("#resetSubmit").hidden = true;
  document.querySelector("#resetCancel").textContent = "확인";
});
// 로그인 화면 › 비밀번호 찾기 안내 (재설정은 선생님·관리자에게 요청)
document.querySelector("#forgotToggle").addEventListener("click", (event) => {
  const open = event.currentTarget.getAttribute("aria-expanded") !== "true";
  event.currentTarget.setAttribute("aria-expanded", String(open));
  document.querySelector("#forgotHelp").hidden = !open;
});

document.querySelector("#signupInfoForm").addEventListener("submit", (event) => {
  event.preventDefault();
  syncSignupType();
  const value = (id) => document.querySelector(`#${id}`).value.trim();
  const password = document.querySelector("#signupPassword").value;
  const email = value("signupEmail").toLowerCase();
  let message = "";
  if (!signupDraft.academy) message = "학원 코드를 입력하고 확인을 눌러주세요.";
  else if (!value("signupName")) message = "이름을 입력해주세요.";
  else if (signupDraft.type === "student" && !value("signupGrade")) message = "학년을 선택해주세요.";
  else if (!EMAIL_PATTERN.test(email)) message = "이메일 형식을 확인해주세요.";
  else if (value("signupPhone") && !PHONE_PATTERN.test(value("signupPhone"))) message = "휴대폰 번호 형식을 확인해주세요. (예: 010-1234-5678)";
  else if (accountStore.signups.some((item) => item.email === email && item.status !== "rejected")) message = "이미 가입한 이메일입니다.";
  else if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password)) message = "비밀번호는 8자 이상, 영문과 숫자를 섞어주세요.";
  else if (password !== document.querySelector("#signupPasswordConfirm").value) message = "비밀번호 확인이 일치하지 않습니다.";
  else if (![...authScreen.querySelectorAll("[data-agree]")].every((box) => box.checked)) message = "필수 약관에 동의해주세요.";
  document.querySelector("#signupInfoError").textContent = message;
  if (message) return;
  // 본인인증 없이 바로 가입 신청한다. (휴대폰은 선택, 입력값 그대로)
  const phone = value("signupPhone") ? formatPhone(value("signupPhone")) : "";
  const signup = { id:Date.now(), type:signupDraft.type, name:value("signupName"), grade:signupDraft.type === "student" ? value("signupGrade") : "", academy:signupDraft.academy, email, phone, requestedAt:nowStamp(), status:"pending" };
  accountStore.signups.push(signup);
  writeAccountStore();
  renderApprovals();
  const teacher = signup.type === "teacher";
  document.querySelector("#signupDoneText").textContent = `${signup.academy} ${teacher ? "관리자가" : "선생님이"} 승인하면 가입이 완료됩니다. 승인 전에 로그인하면 승인 대기 안내가 보여요.`;
  document.querySelector("#signupWaitLabel").textContent = teacher ? "학원 관리자 승인 대기" : "선생님 승인 대기";
  document.querySelector("#signupSummary").innerHTML = [["이름",signup.name],["학원",signup.academy],["가입 유형",teacher ? "선생님" : `학생 · ${signup.grade}`],["이메일",signup.email],["휴대폰",phone ? maskPhone(phone) : "입력 안 함"]].map(([term,detail]) => `<div><dt>${term}</dt><dd>${escapeHtml(detail)}</dd></div>`).join("");
  document.querySelector("#signupInfoForm").reset();
  Object.assign(signupDraft, { type:"student", academy:null });
  checkAcademyCode(); syncSignupType();
  showSignupStep(2);
});

/* ── 학생 관리 › 가입 승인 ── */
let rejectTargetId = null;
/** @returns {object[]} 승인을 기다리는 학생 가입 신청 */
function pendingStudentSignups() { return accountStore.signups.filter((item) => item.type === "student" && item.status === "pending"); }
/** 사용자 관리에서 보고 있는 종류 (학생 / 선생님) */
let userRole = "student";
/** @returns {object[]} 지금 보고 있는 종류의 승인 대기 신청 */
function pendingSignupsOf(type) { return accountStore.signups.filter((item) => item.type === type && item.status === "pending"); }
/** @returns {void} 가입 승인 표와 탭의 대기 건수를 그린다. (학생은 학년·클래스 배정, 선생님은 승인만) */
function renderApprovals() {
  const pending = pendingSignupsOf(userRole);
  const student = userRole === "student";
  const count = document.querySelector("#approvalCount");
  count.textContent = pending.length;
  count.hidden = pending.length === 0;
  document.querySelector("#approvalGuideTitle").textContent = `우리 학원 코드로 들어온 ${student ? "학생" : "선생님"} 가입 신청입니다.`;
  document.querySelector("#approvalGuideText").textContent = student ? "본인인증을 하지 않으므로 이름·학년을 확인한 뒤, 클래스를 배정하고 승인하면 학생 목록에 추가되고 학생이 로그인할 수 있습니다." : "선생님 가입은 관리자만 승인합니다. 승인하면 선생님 권한으로 학원 화면을 쓸 수 있습니다.";
  document.querySelector("#approvalHead").innerHTML = (student ? ["신청일","이름","학년","이메일","휴대폰","클래스 배정","처리"] : ["신청일","이름","이메일","휴대폰","처리"]).map((head) => `<th>${head}</th>`).join("");
  document.querySelector("#approvalEmpty").hidden = pending.length > 0;
  document.querySelector("#approvalBody").innerHTML = pending.map((item) => `<tr data-signup-id="${item.id}"><td class="nowrap">${escapeHtml(item.requestedAt)}</td><td><strong>${escapeHtml(item.name)}</strong></td>${student ? `<td>${escapeHtml(item.grade)}</td>` : ""}<td>${escapeHtml(item.email)}</td><td class="nowrap">${item.phone ? maskPhone(item.phone) : "-"}</td>${student ? `<td><select data-approval-class aria-label="${escapeHtml(item.name)} 클래스 배정"><option value="">클래스 선택</option>${CLASS_OPTIONS.map((name) => `<option${name.startsWith(item.grade) ? " selected" : ""}>${name}</option>`).join("")}</select></td>` : ""}<td class="nowrap"><button class="primary-button small" type="button" data-approve>승인</button> <button class="outline-button small" type="button" data-reject>거절</button></td></tr>`).join("");
}
/**
 * 카드의 "비밀번호 재설정" 버튼을 만든다.
 * @param {string} name - 이름
 * @param {string} email - 로그인 아이디
 * @param {"student"|"teacher"} accountRole - 계정 종류
 * @returns {string} 버튼 HTML
 */
function resetButton(name, email, accountRole) {
  return `<button class="reset-button" type="button" data-reset-email="${escapeHtml(email)}" data-reset-name="${escapeHtml(name)}" data-reset-role="${accountRole}" aria-label="${escapeHtml(name)} 비밀번호 재설정">비밀번호 재설정</button>`;
}
/** @returns {void} 선생님 계정 카드 (관리자·첫 로그인 전·잠김 배지, 잠금 해제, 비밀번호 재설정. 본인 카드는 재설정 없음) */
function renderTeacherCards() {
  const teachers = [{ name:"전선생", email:"teacher@demo.com", admin:true, note:"2025-12-15 등록" }]
    .concat(accountStore.signups.filter((item) => item.type === "teacher" && item.status === "approved").map((item) => ({ name:item.name, email:item.email, note:`${item.decidedAt} 승인` })))
    .concat(accountStore.users.filter((item) => item.role === "teacher").map((item) => ({ name:item.name, email:item.email, first:item.mustChange, note:`${item.joinedAt} 계정 추가` })));
  document.querySelector("#teacherCards").innerHTML = teachers.map((item) => { const locked = accountStore.locks[item.email]?.lockedAt; return `<article class="manage-card"><span class="avatar">${escapeHtml(item.name[0])}</span><div><h3>${escapeHtml(item.name)}${item.admin ? '<span class="account-badge admin">관리자</span>' : ""}${item.first ? '<span class="account-badge first">첫 로그인 전</span>' : ""}${locked ? '<span class="account-badge locked">잠김</span>' : ""}</h3><p>${escapeHtml(item.email)}</p><small>${escapeHtml(item.note)}</small></div><span class="manage-actions">${locked ? `<button class="unlock-button" type="button" data-unlock-email="${escapeHtml(item.email)}">잠금 해제</button>` : ""}${item.admin ? "" : resetButton(item.name, item.email, "teacher")}</span></article>`; }).join("");
}
/**
 * 사용자 종류(학생/선생님)를 바꾼다.
 * @param {"student"|"teacher"} type - 종류
 * @returns {void}
 */
function showUserRole(type) {
  userRole = type;
  document.querySelector("#userListTab").textContent = type === "student" ? "학생 목록" : "선생님 목록";
  document.querySelector("#addAccountButton").textContent = type === "student" ? "＋ 학생 추가" : "＋ 선생님 추가";
  document.querySelector("#studentCards").hidden = type !== "student";
  document.querySelector("#teacherCards").hidden = type !== "teacher";
  renderApprovals(); renderTeacherCards();
  showStudentTab("list");
}
/** @returns {void} 학생·선생님 목록을 다시 그린다. */
function renderUsers() { renderStaticCards(); renderTeacherCards(); renderApprovals(); }
// 잠금 해제·비밀번호 재설정 (학생·선생님 카드)
document.querySelector('[data-page-panel="students"]').addEventListener("click", (event) => {
  const reset = event.target.closest("[data-reset-email]");
  if (reset) { openResetPassword({ name:reset.dataset.resetName, email:reset.dataset.resetEmail, role:reset.dataset.resetRole }); return; }
  const button = event.target.closest("[data-unlock-email]");
  if (!button) return;
  delete accountStore.locks[button.dataset.unlockEmail];
  writeAccountStore(); renderUsers();
  sysToast(`${button.dataset.unlockEmail} 계정의 로그인 잠금을 풀었습니다.`);
});
/**
 * 학생 관리 탭(학생 목록/가입 승인)을 바꾼다.
 * @param {"list"|"approvals"} tab - 보여줄 탭
 * @returns {void}
 */
function showStudentTab(tab) {
  document.querySelectorAll("[data-student-tab]").forEach((button) => button.setAttribute("aria-selected", String(button.dataset.studentTab === tab)));
  document.querySelectorAll("[data-student-panel]").forEach((panel) => { panel.hidden = panel.dataset.studentPanel !== tab; });
}
document.querySelectorAll("[data-student-tab]").forEach((button) => button.addEventListener("click", () => showStudentTab(button.dataset.studentTab)));
document.querySelector("#approvalBody").addEventListener("click", (event) => {
  const row = event.target.closest("[data-signup-id]");
  if (!row) return;
  const signup = accountStore.signups.find((item) => item.id === Number(row.dataset.signupId));
  if (event.target.closest("[data-approve]")) {
    const className = signup.type === "student" ? row.querySelector("[data-approval-class]").value : "";
    if (signup.type === "student" && !className) { sysToast("클래스를 먼저 배정해주세요.", true); return; }
    Object.assign(signup, { status:"approved", className, decidedAt:nowStamp() });
    writeAccountStore(); renderUsers();
    sysToast(signup.type === "student" ? `${signup.name} 학생의 가입을 승인했습니다. (${className})` : `${signup.name} 선생님의 가입을 승인했습니다.`);
  } else if (event.target.closest("[data-reject]")) {
    rejectTargetId = signup.id;
    document.querySelector("#rejectText").textContent = signup.type === "student" ? `${signup.name} (${signup.grade} · ${signup.email}) 학생의 가입 신청을 거절합니다.` : `${signup.name} (${signup.email}) 선생님의 가입 신청을 거절합니다.`;
    document.querySelector("#rejectForm").reset();
    document.querySelector("#rejectEtcLabel").hidden = true;
    document.querySelector("#rejectModal").classList.remove("hidden");
  }
});
/** @returns {void} */
function closeRejectModal() { document.querySelector("#rejectModal").classList.add("hidden"); rejectTargetId = null; }
document.querySelectorAll("[data-reject-close]").forEach((button) => button.addEventListener("click", closeRejectModal));
document.querySelector("#rejectReason").addEventListener("change", (event) => { document.querySelector("#rejectEtcLabel").hidden = event.target.value !== "etc"; });
document.querySelector("#rejectForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const signup = accountStore.signups.find((item) => item.id === rejectTargetId);
  if (!signup) return;
  const select = document.querySelector("#rejectReason");
  const reason = select.value === "etc" ? document.querySelector("#rejectEtc").value.trim() : select.value;
  if (!reason) { sysToast("거절 사유를 입력해주세요.", true); return; }
  Object.assign(signup, { status:"rejected", rejectReason:reason, decidedAt:nowStamp() });
  writeAccountStore(); renderApprovals(); closeRejectModal();
  sysToast(`${signup.name} ${signup.type === "student" ? "학생" : "선생님"}의 가입을 거절했습니다.`);
});

/* ── 내 정보 ── */
let notifyDraft = structuredClone(accountStore.notify);
/** @returns {boolean} 알림 설정을 고친 뒤 저장하지 않았는지 */
function notifyDirty() { return JSON.stringify(notifyDraft) !== JSON.stringify(accountStore.notify); }
/** @returns {void} 저장·되돌리기 버튼과 안내 문구를 지금 상태에 맞춘다. */
function syncNotifyFooter() {
  const dirty = notifyDirty();
  document.querySelector("#notifySave").disabled = !dirty;
  document.querySelector("#notifyReset").disabled = !dirty;
  const hint = document.querySelector("#notifyHint");
  if (notifyDraft.methods.length === 0) hint.textContent = "고른 방법이 없으면 채점 결과와 학원 공지를 알림으로 받을 수 없어요.";
  else hint.textContent = dirty ? "바꾼 내용을 저장해주세요." : "";
  hint.classList.toggle("warn", notifyDraft.methods.length === 0);
}
/**
 * 문자·카카오톡 받을 번호 입력 (내 휴대폰 번호 / 다른 번호).
 * @param {"sms"|"kakao"} id - 알림 방법
 * @param {string} verifiedPhone - 내 휴대폰 번호 (가입할 때 넣은 번호)
 * @returns {string} HTML
 */
function notifyPhoneFields(id, verifiedPhone) {
  const target = notifyDraft[id];
  return `<div class="notify-radios"><label><input type="radio" name="${id}Phone" value="verified" data-notify-phone-mode="${id}"${target.useVerified ? " checked" : ""} /> 내 휴대폰 번호 <b>${maskPhone(verifiedPhone)}</b></label><label><input type="radio" name="${id}Phone" value="other" data-notify-phone-mode="${id}"${target.useVerified ? "" : " checked"} /> 다른 번호</label></div>${target.useVerified ? "" : `<input type="tel" inputmode="numeric" class="notify-input" data-notify-phone="${id}" value="${escapeHtml(target.phone)}" placeholder="010-0000-0000" aria-label="받을 휴대폰 번호" />`}`;
}
/**
 * 고른 알림 방법 하나의 입력 영역.
 * @param {object} method - NOTIFY_METHODS 항목
 * @returns {string} HTML
 */
function notifyDetail(method) {
  const profile = ACCOUNT_PROFILES.student;
  let body = "";
  if (method.id === "email") {
    body = `<label class="notify-field">받을 이메일<input type="email" class="notify-input" data-notify-email value="${escapeHtml(notifyDraft.email)}" placeholder="example@email.com" /></label><small>계정 이메일(${profile.email})과 다른 주소로도 받을 수 있어요.</small>`;
  } else if (method.id === "push") {
    body = notifyDraft.pushAllowed
      ? `<div class="push-state on"><span><strong>이 기기에서 받는 중</strong><small>Chrome · Windows</small></span><button class="text-button" type="button" data-push-toggle>끄기</button></div>`
      : `<div class="push-state"><span><strong>이 기기는 아직 알림이 꺼져 있어요</strong><small>버튼을 누르면 브라우저가 알림 허용을 물어봐요.</small></span><button class="secondary-button" type="button" data-push-toggle>이 기기에서 알림 허용</button></div>`;
    body += "<small>아이폰은 Safari에서 ‘홈 화면에 추가’한 뒤 알림을 허용할 수 있어요.</small>";
  } else {
    body = `<div class="notify-field">받을 휴대폰 번호${notifyPhoneFields(method.id, profile.phone)}</div><small>${method.id === "sms" ? "학원에서 문자 발송을 연결하면 받을 수 있어요." : "학원에서 카카오 알림톡을 연결하면 받을 수 있어요."} (유료 서비스 · 준비 중)</small>`;
  }
  return `<section class="notify-detail" data-notify-detail="${method.id}"><h4><span class="notify-icon ${method.id}">${method.icon}</span>${method.name}</h4>${body}</section>`;
}
/** @returns {void} 알림 방법 선택 칸과 고른 방법별 입력 영역을 그린다. */
function renderNotify() {
  document.querySelector("#notifyOptions").innerHTML = NOTIFY_METHODS.map((method) => `<label class="notify-option${notifyDraft.methods.includes(method.id) ? " checked" : ""}"><input type="checkbox" value="${method.id}" data-notify-method${notifyDraft.methods.includes(method.id) ? " checked" : ""} /><span class="notify-icon ${method.id}">${method.icon}</span><span class="notify-text"><strong>${method.name}</strong><small>${method.desc}</small></span><em class="notify-chip${method.paid ? " paid" : ""}">${method.chip}</em><i class="notify-check" aria-hidden="true"></i></label>`).join("");
  const selected = NOTIFY_METHODS.filter((method) => notifyDraft.methods.includes(method.id));
  document.querySelector("#notifyDetails").innerHTML = selected.length ? selected.map(notifyDetail).join("") : `<p class="notify-empty">위에서 알림 받을 방법을 골라주세요.</p>`;
  syncNotifyFooter();
}
/** @returns {void} 지금 역할(학생/선생님)의 내 정보를 그린다. */
function renderMyInfo() {
  const student = role === "student";
  const profile = ACCOUNT_PROFILES[student ? "student" : "admin"];
  document.querySelector("#myInfoAvatar").textContent = profile.name[0];
  document.querySelector("#myInfoName").textContent = profile.name;
  document.querySelector("#myInfoRole").textContent = profile.role;
  document.querySelector("#myInfoAcademy").textContent = profile.academy;
  document.querySelector("#myInfoEmail").textContent = profile.email;
  document.querySelector("#myInfoPhone").textContent = maskPhone(profile.phone);
  document.querySelector("#myInfoClassLabel").textContent = profile.classLabel;
  document.querySelector("#myInfoClass").textContent = profile.className;
  document.querySelector("#myInfoJoined").textContent = profile.joined;
  document.querySelector("#pageSubtitle").textContent = student ? "계정 정보와 알림 받는 방법을 관리합니다." : "계정 정보와 비밀번호를 관리합니다.";
  if (student) renderNotify();
}
document.querySelector("#notifyOptions").addEventListener("change", (event) => {
  const box = event.target.closest("[data-notify-method]");
  if (!box) return;
  const methods = new Set(notifyDraft.methods);
  if (box.checked) methods.add(box.value); else methods.delete(box.value);
  notifyDraft.methods = NOTIFY_METHODS.map((method) => method.id).filter((id) => methods.has(id));
  renderNotify();
});
document.querySelector("#notifyDetails").addEventListener("input", (event) => {
  if (event.target.matches("[data-notify-email]")) notifyDraft.email = event.target.value.trim();
  else if (event.target.matches("[data-notify-phone]")) notifyDraft[event.target.dataset.notifyPhone].phone = event.target.value.trim();
  else return;
  syncNotifyFooter();
});
document.querySelector("#notifyDetails").addEventListener("change", (event) => {
  const radio = event.target.closest("[data-notify-phone-mode]");
  if (!radio) return;
  notifyDraft[radio.dataset.notifyPhoneMode].useVerified = radio.value === "verified";
  renderNotify();
});
document.querySelector("#notifyDetails").addEventListener("click", (event) => {
  if (!event.target.closest("[data-push-toggle]")) return;
  notifyDraft.pushAllowed = !notifyDraft.pushAllowed;
  if (notifyDraft.pushAllowed) sysToast("이 기기에서 알림을 허용했습니다. (데모)");
  renderNotify();
});
document.querySelector("#notifyReset").addEventListener("click", () => { notifyDraft = structuredClone(accountStore.notify); renderNotify(); });
document.querySelector("#notifySave").addEventListener("click", () => {
  const methods = new Set(notifyDraft.methods);
  let message = "";
  if (methods.has("email") && !EMAIL_PATTERN.test(notifyDraft.email)) message = "받을 이메일 주소를 확인해주세요.";
  else if (methods.has("push") && !notifyDraft.pushAllowed) message = "앱 푸시를 받으려면 이 기기에서 알림을 허용해주세요.";
  else if (["sms","kakao"].some((id) => methods.has(id) && !notifyDraft[id].useVerified && !PHONE_PATTERN.test(notifyDraft[id].phone))) message = "받을 휴대폰 번호를 확인해주세요.";
  if (message) { sysToast(message, true); return; }
  ["sms","kakao"].forEach((id) => { if (!notifyDraft[id].useVerified) notifyDraft[id].phone = formatPhone(notifyDraft[id].phone); });
  accountStore.notify = structuredClone(notifyDraft);
  writeAccountStore(); renderNotify();
  sysToast("알림 받는 방법을 저장했습니다.");
});
document.querySelector("#myInfoPhoneChange").addEventListener("click", () => sysToast("휴대폰 번호 변경은 준비 중입니다. 학원에 요청해주세요."));
document.querySelector("#passwordForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const next = document.querySelector("#pwNext").value;
  let message = "";
  if (!document.querySelector("#pwCurrent").value) message = "현재 비밀번호를 입력해주세요.";
  else if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(next)) message = "새 비밀번호는 8자 이상, 영문과 숫자를 섞어주세요.";
  else if (next !== document.querySelector("#pwConfirm").value) message = "새 비밀번호 확인이 일치하지 않습니다.";
  document.querySelector("#pwError").textContent = message;
  if (message) return;
  event.target.reset();
  sysToast("비밀번호를 변경했습니다. (데모)");
});
syncSignupType();
renderUsers();

renderRecords(); renderStaticCards(); renderTemplateList(); updateHistoryPeriodOptions(); syncOuterTemplatePreview(); setInlineEditMode(false); loadTemplate(selectedTemplateId);
renderMc();
applyRole(mobileQuery.matches ? "student" : desktopRole);
// 주소에 #/화면이름이 있으면 그 화면으로 시작한다. (새로고침해도 보던 화면 유지)
// 상담 화면(counsel.js)까지 준비된 뒤에 연다.
document.addEventListener("DOMContentLoaded", () => {
  pageHashReady = true;
  if (!openPageFromHash() && !["#login","#signup"].includes(location.hash)) syncPageHash(document.body.dataset.currentPage);
});
// 뒤로·앞으로 가기, 주소 직접 수정. 편집기를 연 동안에는 화면을 바꾸지 않는다.
window.addEventListener("popstate", () => {
  const name = pageFromHash();
  if (!name || name === document.body.dataset.currentPage) return;
  if (inlineEditing || mcDraft) {
    history.pushState(null, "", pageHash(document.body.dataset.currentPage));
    sysToast("편집 중입니다. 저장하거나 취소해주세요.", true);
    return;
  }
  openPageFromHash();
});
// 기획 확인용: 주소 끝에 #login, #signup을 붙이면 해당 화면이 바로 열린다.
if (["#login","#signup"].includes(location.hash)) openAuth(location.hash.slice(1));

/**
 * 화면 제목 "시험지 관리 · 주관식"을 경로처럼 그린다: 앞 단계는 흐리게, 사이는 꺾쇠 선, 현재 위치는 진하게.
 * showPage가 textContent로 제목을 넣은 뒤 다시 그린다.
 */
(() => {
  const CHEVRON = '<span class="crumb-sep" aria-hidden="true"><svg viewBox="0 0 7 11" fill="none"><path d="M1.5 1.5 5.5 5.5 1.5 9.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
  const title = document.querySelector("#pageTitle");
  if (!title) return;
  /**
   * 제목 글을 경로 마크업으로 바꾼다.
   * @returns {void}
   */
  function render() {
    const parts = title.textContent.split(" · ").map((part) => part.trim()).filter(Boolean);
    if (parts.length < 2 || title.querySelector(".crumb-sep")) return;
    title.innerHTML = parts.map((part, index) => (index === parts.length - 1 ? `<span class="crumb-current">${part}</span>` : `<span class="crumb">${part}</span>${CHEVRON}`)).join("");
  }
  new MutationObserver(render).observe(title, { childList: true, characterData: true, subtree: true });
  render();
})();

/**
 * 접힌 사이드바 플라이아웃: 그룹에 마우스가 들어오면 열고, 나가면 닫는다.
 * 하위 메뉴를 클릭하면 화면이 바뀌면서 바로 닫히고, 마우스가 다시 들어와야 다시 열린다.
 */
(() => {
  const OPEN = "flyout-open";
  const collapsed = () => document.body.classList.contains("sidebar-collapsed");
  document.querySelectorAll("#desktopNav .nav-group").forEach((group) => {
    group.addEventListener("mouseenter", () => { if (collapsed()) group.classList.add(OPEN); });
    group.addEventListener("mouseleave", () => group.classList.remove(OPEN));
    group.addEventListener("click", (event) => {
      if (!collapsed()) return;
      // 하위 메뉴를 고르면 닫는다. (상위 버튼 클릭은 아코디언 토글이라 그대로 둔다)
      if (event.target.closest(".nav-child")) group.classList.remove(OPEN);
    });
  });
  // 사이드바를 펼치면 열려 있던 플라이아웃은 모두 닫는다.
  document.querySelector("[data-sidebar-toggle]")?.addEventListener("click", () => {
    document.querySelectorAll(`#desktopNav .nav-group.${OPEN}`).forEach((group) => group.classList.remove(OPEN));
  });
})();

/**
 * 좁은 화면(820px 이하)에서는 사이드바를 항상 접는다. 넓어지면 사용자가 저장해 둔 접힘 상태로 돌아간다.
 * 접힘 모양은 토글로 접었을 때와 같은 .sidebar-collapsed 규칙 한 벌을 쓴다.
 * 인쇄 중에는 브라우저가 종이 폭(A4 약 794px)으로 다시 배치해 좁은 화면으로 잡히므로, 그동안은 건드리지 않는다.
 */
(() => {
  const narrow = globalThis.matchMedia("(max-width: 820px)");
  const printMedia = globalThis.matchMedia("print");
  const KEY = "prototype-sidebar-collapsed";
  let printing = false;
  const apply = () => {
    if (printing || printMedia.matches) return;
    let saved = false;
    try { saved = localStorage.getItem(KEY) === "1"; } catch { /* 저장소 없음 */ }
    document.body.classList.toggle("sidebar-collapsed", narrow.matches || saved);
  };
  if (narrow.addEventListener) narrow.addEventListener("change", apply); else narrow.addListener(apply);
  window.addEventListener("beforeprint", () => { printing = true; });
  // 인쇄 창을 닫으면 실제 화면 폭 기준으로 다시 맞춘다.
  window.addEventListener("afterprint", () => { printing = false; apply(); });
  apply();
})();

/**
 * 사이드바 접힘 상태를 저장해 새로고침해도 유지한다. (복원은 <head>의 인라인 스크립트가 먼저 한다)
 */
(() => {
  const KEY = "prototype-sidebar-collapsed";
  const toggle = document.querySelector("[data-sidebar-toggle]");
  if (!toggle) return;
  const collapsed = document.body.classList.contains("sidebar-collapsed");
  toggle.setAttribute("aria-expanded", String(!collapsed));
  toggle.setAttribute("aria-label", collapsed ? "사이드바 펼치기" : "사이드바 접기");
  toggle.addEventListener("click", () => {
    try { localStorage.setItem(KEY, document.body.classList.contains("sidebar-collapsed") ? "1" : "0"); } catch { /* 저장 못 해도 동작은 한다 */ }
  });
})();
