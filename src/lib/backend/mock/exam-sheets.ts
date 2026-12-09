import { JUDGE_RULES, suggestJudgeRule } from "@shared/answer-judge.ts";
import {
  findPublishProblem,
  findSaveProblem,
  normalizeCorrectChoices,
} from "@shared/sheet-rules.ts";
import { defaultRegion } from "@/lib/exam-sheet";
import {
  BackendError,
  type ExamSheetDetail,
  type ExamSheetItem,
  type ExamSheetSummary,
  type ExamSheetsApi,
  type Profile,
  type SheetType,
} from "../types";

/** 예시 양식 (기획 프로토타입 public/prototype/app.js의 예시 데이터) */
type SheetSeed = {
  id: number;
  name: string;
  category: string;
  subject: string;
  /** 예전 목록 표시용 문항 수 (실제 문항 수는 아래 원본 기준) */
  count: number;
};

/** 객관식 예시 문항 (정답 보기 index) */
type ObjectiveSeed = { question: string; choices: string[]; answer: number };

const SUBJECTIVE_SHEETS: SheetSeed[] = [
  {
    id: 1,
    name: "산화 환원 미니테스트",
    category: "과학 · 산화 환원",
    subject: "과학",
    count: 5,
  },
  {
    id: 2,
    name: "일차방정식 단답 점검",
    category: "중3 수학 · 일차방정식",
    subject: "수학",
    count: 5,
  },
  {
    id: 3,
    name: "영어 단어 주간 테스트",
    category: "고1 영어 · 단어",
    subject: "영어",
    count: 5,
  },
  {
    id: 4,
    name: "맞춤법 확인 문제",
    category: "국어 · 맞춤법",
    subject: "국어",
    count: 5,
  },
  {
    id: 5,
    name: "우리나라 지리 단답",
    category: "사회 · 우리나라 지리",
    subject: "사회",
    count: 5,
  },
  {
    id: 6,
    name: "조선 시대 주요 사건",
    category: "한국사 · 조선 시대",
    subject: "한국사",
    count: 5,
  },
  {
    id: 7,
    name: "분수와 소수 계산",
    category: "수학 · 분수와 소수",
    subject: "수학",
    count: 5,
  },
  {
    id: 8,
    name: "물질의 상태 변화",
    category: "과학 · 물질의 상태",
    subject: "과학",
    count: 5,
  },
  {
    id: 9,
    name: "영어 숙어 쪽지시험",
    category: "고1 영어 · 숙어",
    subject: "영어",
    count: 5,
  },
  {
    id: 10,
    name: "고전 문학 작품 확인",
    category: "국어 · 고전 문학",
    subject: "국어",
    count: 5,
  },
];

/** [질문, 정답, 허용 표기] */
const SUBJECTIVE_SOURCE: Record<number, [string, string, string?][]> = {
  1: [
    ["전자를 잃는 반응을 무엇이라고 하는가?", "산화", "산화 반응"],
    ["전자를 얻는 반응을 무엇이라고 하는가?", "환원", "환원 반응"],
    ["원소의 산화 상태를 나타내는 값을 쓰시오.", "산화수", "산화 수"],
    ["산화와 환원이 동시에 일어나는 반응은?", "산화 환원 반응", "산화환원반응"],
    ["산소를 잃는 반응을 쓰시오.", "환원", "환원 반응"],
  ],
  2: [
    ["2x + 3 = 11일 때 x의 값은?", "4"],
    ["3x − 5 = 10일 때 x의 값은?", "5"],
    ["x ÷ 2 = 3일 때 x의 값은?", "6"],
    ["4x = 2일 때 x의 값은?", "1/2", "0.5"],
    ["5x + 2 = 3x + 8일 때 x의 값은?", "3"],
  ],
  3: [
    ["'사과'를 영어로 쓰시오.", "apple"],
    ["'도서관'을 영어로 쓰시오.", "library"],
    ["'환경'을 영어로 쓰시오.", "environment"],
    ["'중요한'을 영어로 쓰시오.", "important"],
    ["'아이스크림'을 영어로 쓰시오.", "ice cream"],
  ],
  4: [
    ["'몇 일'을 바르게 고쳐 쓰시오.", "며칠"],
    ["'어떻해'를 바르게 고쳐 쓰시오.", "어떡해"],
    ["'되요'를 바르게 고쳐 쓰시오.", "돼요"],
    ["'금새'를 바르게 고쳐 쓰시오.", "금세"],
    ["'설겆이'를 바르게 고쳐 쓰시오.", "설거지"],
  ],
  5: [
    ["우리나라의 수도는?", "서울", "서울특별시"],
    ["남한에서 가장 높은 산은?", "한라산"],
    ["남한에서 가장 긴 강은?", "낙동강"],
    ["우리나라에서 가장 큰 섬은?", "제주도"],
    ["울릉도 동남쪽에 있는 우리나라 섬은?", "독도"],
  ],
  6: [
    ["조선을 세운 왕은?", "태조", "이성계"],
    ["훈민정음을 만든 왕은?", "세종", "세종대왕"],
    ["1592년 일본이 조선을 침략한 전쟁은?", "임진왜란"],
    ["거북선을 만든 장군은?", "이순신"],
    ["조선의 기본 법전은?", "경국대전"],
  ],
  7: [
    ["1/2 + 1/4 = ?", "3/4", "0.75"],
    ["0.3 × 4 = ?", "1.2"],
    ["3/5를 소수로 나타내시오.", "0.6"],
    ["2.5 ÷ 0.5 = ?", "5"],
    ["1/3 × 6 = ?", "2"],
  ],
  8: [
    ["액체가 기체로 변하는 현상은?", "기화"],
    ["기체가 액체로 변하는 현상은?", "액화"],
    ["고체가 액체로 변하는 현상은?", "융해"],
    ["물의 화학식을 쓰시오.", "H₂O"],
    ["고체가 바로 기체로 변하는 현상은?", "승화"],
  ],
  9: [
    ["'포기하다'를 뜻하는 숙어는?", "give up"],
    ["'찾다'를 뜻하는 숙어는?", "look for"],
    ["'돌보다'를 뜻하는 숙어는?", "take care of", "look after"],
    ["'~에 관심이 있다'를 뜻하는 숙어는?", "be interested in"],
    ["'(잠에서) 일어나다'를 뜻하는 숙어는?", "get up"],
  ],
  10: [
    ["'춘향전'의 남자 주인공은?", "이몽룡"],
    ["허균이 쓴 것으로 알려진 한글 소설은?", "홍길동전"],
    ["'심청전'에서 심청이 몸을 던진 곳은?", "인당수"],
    ["'흥부전'에서 제비가 물어다 준 것은?", "박씨"],
    ["김만중이 쓴 소설로, 성진이 주인공인 작품은?", "구운몽"],
  ],
};

const OBJECTIVE_SHEETS: SheetSeed[] = [
  {
    id: 1,
    name: "산화 환원 객관식 미니테스트",
    category: "과학 · 산화 환원",
    subject: "과학",
    count: 5,
  },
  {
    id: 2,
    name: "영어 문법 객관식",
    category: "고1 영어 · 문법",
    subject: "영어",
    count: 5,
  },
  {
    id: 3,
    name: "수학 개념 객관식",
    category: "중3 수학 · 함수",
    subject: "수학",
    count: 5,
  },
];

const OBJECTIVE_SOURCE: Record<number, ObjectiveSeed[]> = {
  1: [
    {
      question: "전자를 잃는 반응을 무엇이라 하는가?",
      choices: ["환원", "산화", "중화", "연소"],
      answer: 1,
    },
    {
      question: "전자를 얻는 반응을 무엇이라 하는가?",
      choices: ["산화", "환원", "분해", "치환"],
      answer: 1,
    },
    {
      question: "원소의 산화 상태를 나타내는 값은?",
      choices: ["원자량", "산화수", "몰수", "질량수"],
      answer: 1,
    },
    {
      question: "산화와 환원이 동시에 일어나는 반응은?",
      choices: ["중화 반응", "산화 환원 반응", "분해 반응", "앙금 생성"],
      answer: 1,
    },
    {
      question: "산화 반응을 모두 고르시오.",
      choices: [
        "철이 녹스는 반응",
        "구리가 산소와 결합",
        "산화 구리가 구리로",
        "메테인이 연소",
      ],
      answer: 0,
    },
  ],
  2: [
    {
      question: "She ___ to school every day. 빈칸에 알맞은 것은?",
      choices: ["go", "goes", "going", "gone"],
      answer: 1,
    },
    {
      question: "동사의 과거형이 바르게 짝지어진 것은?",
      choices: ["eat - eated", "go - went", "see - seed", "run - runned"],
      answer: 1,
    },
    {
      question: "He is taller ___ me. 빈칸에 알맞은 것은?",
      choices: ["then", "than", "that", "as"],
      answer: 1,
    },
    {
      question: "child의 복수형은?",
      choices: ["childs", "children", "childrens", "childes"],
      answer: 1,
    },
    {
      question: "I have ___ apple. 빈칸에 알맞은 것은?",
      choices: ["a", "an", "many", "two"],
      answer: 1,
    },
  ],
  3: [
    {
      question: "소수를 모두 고르시오.",
      choices: ["4", "2", "3", "9"],
      answer: 1,
    },
    {
      question: "y = 2x + 1의 기울기는?",
      choices: ["1", "2", "3", "-2"],
      answer: 1,
    },
    {
      question: "정삼각형의 한 내각의 크기는?",
      choices: ["45°", "60°", "90°", "120°"],
      answer: 1,
    },
    {
      question: "원의 넓이를 구하는 식은?",
      choices: ["2πr", "πr²", "πd", "r²"],
      answer: 1,
    },
    {
      question: "(−3)²의 값은?",
      choices: ["−9", "9", "6", "−6"],
      answer: 1,
    },
  ],
};

/** 데모 저장 데이터 (학원 id 포함) */
type StoredSheet = ExamSheetDetail & { academyId: string };
type Store = { sheets: StoredSheet[] };

const STORAGE_KEY = "mock-exam-sheets-v1";
const ACADEMY_ID = "mock-academy";

/** 유형별로 하나씩 작성 중 예시를 둔다. (나머지는 출제) */
const DRAFT_SEEDS: Record<SheetType, number> = { subjective: 10, objective: 3 };

/**
 * 예시 날짜 (id가 작을수록 최근). 목록이 최근 수정 순이라 예시 순서를 유지한다.
 * @param {number} id - 예시 id
 * @returns {string} ISO
 */
function seedDate(id: number) {
  return new Date(Date.UTC(2026, 10, 30 - id, 1)).toISOString();
}

/**
 * 예시 하나를 저장 형식으로 바꾼다.
 * @param {SheetSeed} seed - 예시 양식
 * @param {SheetType} type - 유형
 * @param {number | null} choiceCount - 객관식 보기 수
 * @param {ExamSheetItem[]} items - 문항
 * @returns {StoredSheet}
 */
function toStored(
  seed: SheetSeed,
  type: SheetType,
  choiceCount: number | null,
  items: ExamSheetItem[],
): StoredSheet {
  const draft = DRAFT_SEEDS[type] === seed.id;
  return {
    id: `mock-${type}-${seed.id}`,
    academyId: ACADEMY_ID,
    type,
    title: seed.name,
    category: seed.category,
    subject: seed.subject,
    status: draft ? "draft" : "published",
    questionCount: items.length,
    choiceCount,
    judgeRule:
      type === "subjective" ? suggestJudgeRule(seed.subject) : "general",
    updatedAt: seedDate(seed.id),
    publishedAt: draft ? null : seedDate(seed.id),
    items,
  };
}

/**
 * 예시 양식으로 데모 초기값을 만든다.
 * @returns {Store}
 */
function createInitialStore(): Store {
  const subjective = SUBJECTIVE_SHEETS.map((seed) =>
    toStored(
      seed,
      "subjective",
      null,
      (SUBJECTIVE_SOURCE[seed.id] ?? []).map(
        ([question, answer, aliases], index): ExamSheetItem => ({
          questionNo: index + 1,
          question,
          points: 1,
          acceptedAnswers: [answer, ...(aliases ? aliases.split(",") : [])].map(
            (item) => item.trim(),
          ),
          choices: [],
          correctChoices: [],
          region: defaultRegion(index),
          voided: false,
        }),
      ),
    ),
  );
  const objective = OBJECTIVE_SHEETS.map((seed) =>
    toStored(
      seed,
      "objective",
      4,
      (OBJECTIVE_SOURCE[seed.id] ?? []).map((item, index): ExamSheetItem => ({
        questionNo: index + 1,
        question: item.question,
        points: 1,
        acceptedAnswers: [],
        choices: item.choices,
        correctChoices: [item.answer],
        region: null,
        voided: false,
      })),
    ),
  );
  return { sheets: [...subjective, ...objective] };
}

/**
 * 저장된 데모 데이터를 읽는다. 없거나 읽을 수 없으면 예시로 시작한다.
 * @returns {Store}
 */
function readStore(): Store {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Store;
  } catch {
    // 저장소를 쓸 수 없으면 초기값을 사용한다.
  }
  return createInitialStore();
}

/**
 * 데모 데이터를 저장한다.
 * @param {Store} store - 저장할 데이터
 * @returns {void}
 */
function writeStore(store: Store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // 저장소를 쓸 수 없으면 새로고침 시 초기값으로 돌아간다.
  }
}

/**
 * 목록 항목만 남긴다. (문항·학원 id 제외)
 * @param {StoredSheet} sheet - 저장된 양식
 * @returns {ExamSheetSummary}
 */
function toSummary(sheet: StoredSheet): ExamSheetSummary {
  return {
    id: sheet.id,
    type: sheet.type,
    title: sheet.title,
    category: sheet.category,
    subject: sheet.subject,
    status: sheet.status,
    questionCount: sheet.questionCount,
    choiceCount: sheet.choiceCount,
    judgeRule: sheet.judgeRule,
    updatedAt: sheet.updatedAt,
    publishedAt: sheet.publishedAt,
  };
}

/**
 * 새 양식 id
 * @returns {string}
 */
function newId() {
  return `mock-sheet-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * 승인된 계정의 소속 학원 (승인 전·잠김이면 null, DB의 current_academy_id와 같다)
 * @param {Profile | null} actor - 로그인한 데모 계정
 * @returns {string | null}
 */
function academyOf(actor: Profile | null) {
  return actor?.status === "active" ? actor.academyId : null;
}

/**
 * 데모 시험지 양식 기능을 만든다. DB 함수(…_answer_sheet_publish.sql)와 같은 규칙으로 동작한다.
 * (데모에는 채점 작업이 없어 채점 제외 시 점수 재계산은 하지 않는다)
 * @param {() => Profile | null} getActor - 현재 로그인한 데모 계정 프로필
 * @returns {ExamSheetsApi}
 */
export function createMockExamSheets(
  getActor: () => Profile | null,
): ExamSheetsApi {
  let store = readStore();

  /** 선생님의 소속 학원 (아니면 forbidden) */
  const requireTeacher = () => {
    const actor = getActor();
    const academyId = academyOf(actor);
    if (actor?.role !== "teacher" || !academyId)
      throw new BackendError(
        "forbidden",
        "선생님만 시험지를 관리할 수 있습니다.",
      );
    return academyId;
  };

  /** 소속 학원 양식 (없으면 not_found) */
  const findSheet = (id: string) => {
    const academyId = requireTeacher();
    const sheet = store.sheets.find(
      (item) => item.id === id && item.academyId === academyId,
    );
    if (!sheet)
      throw new BackendError("not_found", "시험지를 찾을 수 없습니다.");
    return sheet;
  };

  const commit = (sheets: StoredSheet[]) => {
    store = { sheets };
    writeStore(store);
  };

  const replace = (sheet: StoredSheet) =>
    commit(store.sheets.map((item) => (item.id === sheet.id ? sheet : item)));

  return {
    async list(type) {
      const actor = getActor();
      const academyId = academyOf(actor);
      if (!academyId) return [];
      return store.sheets
        .filter(
          (sheet) =>
            sheet.academyId === academyId &&
            sheet.type === type &&
            (actor?.role === "teacher" || sheet.status === "published"),
        )
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .map(toSummary);
    },

    async get(id) {
      const { academyId, ...detail } = findSheet(id);
      void academyId;
      return structuredClone(detail);
    },

    async save(input) {
      const academyId = requireTeacher();
      const existing = input.id ? findSheet(input.id) : null;
      if (existing?.status === "published")
        throw new BackendError(
          "conflict",
          "출제한 시험지는 수정할 수 없습니다. 복사해서 새 양식으로 만들어주세요.",
        );
      const type = existing?.type ?? input.type;
      const choiceCount = type === "objective" ? input.choiceCount : null;
      const problem = findSaveProblem({
        type,
        title: input.title,
        choiceCount,
        items: input.items,
      });
      if (problem) throw new BackendError("invalid_value", problem.message);
      if (!JUDGE_RULES.includes(input.judgeRule))
        throw new BackendError(
          "invalid_value",
          "판정 규칙이 올바르지 않습니다.",
        );

      const items = input.items.map((item, index): ExamSheetItem => ({
        questionNo: index + 1,
        question: item.question,
        points: Math.max(0, item.points),
        acceptedAnswers: type === "subjective" ? item.acceptedAnswers : [],
        choices: type === "objective" ? item.choices : [],
        correctChoices:
          type === "objective"
            ? normalizeCorrectChoices(item.correctChoices)
            : [],
        region: item.region,
        voided: false,
      }));
      const sheet: StoredSheet = {
        id: existing?.id ?? newId(),
        academyId,
        type,
        title: input.title.trim(),
        category: input.category.trim(),
        subject: input.subject.trim(),
        status: "draft",
        questionCount: items.length,
        choiceCount,
        judgeRule: type === "subjective" ? input.judgeRule : "general",
        updatedAt: new Date().toISOString(),
        publishedAt: null,
        items,
      };
      if (existing) replace(sheet);
      else commit([...store.sheets, sheet]);
      return sheet.id;
    },

    async publish(id) {
      const sheet = findSheet(id);
      if (sheet.status === "published")
        throw new BackendError("conflict", "이미 출제한 시험지입니다.");
      const problem = findPublishProblem(sheet.type, sheet.items);
      if (problem) throw new BackendError("conflict", problem.message);
      const now = new Date().toISOString();
      replace({
        ...sheet,
        status: "published",
        publishedAt: now,
        updatedAt: now,
      });
    },

    async voidItem(id, questionNo) {
      const sheet = findSheet(id);
      if (sheet.status !== "published")
        throw new BackendError(
          "conflict",
          "출제한 시험지만 채점 제외할 수 있습니다. 작성 중에는 문항을 고쳐주세요.",
        );
      const item = sheet.items.find((entry) => entry.questionNo === questionNo);
      if (!item)
        throw new BackendError("not_found", "문항을 찾을 수 없습니다.");
      if (item.voided)
        throw new BackendError("conflict", "이미 채점 제외한 문항입니다.");
      replace({
        ...sheet,
        items: sheet.items.map((entry) =>
          entry.questionNo === questionNo ? { ...entry, voided: true } : entry,
        ),
      });
    },

    async copy(id) {
      const source = findSheet(id);
      const sheet: StoredSheet = {
        ...structuredClone(source),
        id: newId(),
        title: `${source.title} (복사본)`,
        status: "draft",
        updatedAt: new Date().toISOString(),
        publishedAt: null,
        items: source.items.map((item) => ({ ...item, voided: false })),
      };
      commit([...store.sheets, sheet]);
      return sheet.id;
    },

    async remove(id) {
      const sheet = findSheet(id);
      if (sheet.status === "published")
        throw new BackendError(
          "conflict",
          "출제한 시험지는 삭제할 수 없습니다.",
        );
      commit(store.sheets.filter((item) => item.id !== id));
    },
  };
}
