/**
 * 회원가입 약관 내용. 기획용 초안이며 법률 검토 전이다.
 * 화면은 블록 목록을 그대로 그린다. (components/sign-up/terms-dialog.tsx)
 */

/** 약관 종류 */
export type TermsKey = "service" | "privacy";

/** 약관 본문 블록 */
export type TermsBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] };

/** 약관 문서 */
export type TermsDoc = {
  key: TermsKey;
  /** 가입 화면 체크 항목 이름 */
  label: string;
  title: string;
  /** 본문 위 안내 (시행일·초안 표시) */
  meta: string;
  blocks: TermsBlock[];
};

export const TERMS: TermsDoc[] = [
  {
    key: "service",
    label: "[필수] 서비스 이용약관 동의",
    title: "서비스 이용약관",
    meta: "시행일: 정식 서비스 시작일 · 기획용 초안 (법률 검토 전)",
    blocks: [
      { type: "heading", text: "제1조 (목적)" },
      {
        type: "paragraph",
        text: '이 약관은 쪽지시험(이하 "서비스")이 제공하는 시험지 업로드·자동 채점 서비스의 이용 조건과 절차, 회원과 서비스의 권리·의무를 정합니다.',
      },
      { type: "heading", text: "제2조 (용어)" },
      {
        type: "list",
        items: [
          '"학원"은 서비스에 등록해 학원 코드를 받은 교육기관을 말합니다.',
          '"선생님"은 학원 소속으로 시험지를 만들고 채점을 관리하는 회원을 말합니다.',
          '"학생"은 학원 코드로 가입 신청하고 선생님의 승인을 받은 회원을 말합니다.',
        ],
      },
      { type: "heading", text: "제3조 (회원 가입과 승인)" },
      {
        type: "list",
        items: [
          "가입은 기본 정보를 입력해 신청하고, 학원(선생님)이 승인하면 완료됩니다.",
          "학원은 소속을 확인할 수 없거나 정보가 사실과 다르면 가입 신청을 거절할 수 있으며, 거절 사유를 안내합니다.",
          "만 14세 미만은 법정대리인(보호자)의 동의를 받아야 가입할 수 있습니다.",
        ],
      },
      { type: "heading", text: "제4조 (계정 관리)" },
      {
        type: "paragraph",
        text: "회원은 아이디(이메일)와 비밀번호를 직접 관리해야 하며, 계정을 다른 사람에게 빌려주거나 넘길 수 없습니다. 계정이 도용된 것을 알게 되면 바로 학원 또는 서비스에 알려야 합니다.",
      },
      { type: "heading", text: "제5조 (서비스 내용)" },
      {
        type: "list",
        items: [
          "시험지 사진 업로드와 촬영 품질 검사",
          "OCR을 이용한 답안 인식과 자동 채점, 채점 결과·이력 조회",
          "채점 결과와 학원 공지 알림 (회원이 고른 방법으로 발송)",
        ],
      },
      {
        type: "paragraph",
        text: "자동 채점 결과는 선생님의 검토를 거쳐 바뀌거나 확정될 수 있습니다.",
      },
      { type: "heading", text: "제6조 (회원의 의무)" },
      {
        type: "paragraph",
        text: "회원은 다른 사람의 시험지를 자기 것처럼 올리거나, 채점 결과를 조작하거나, 서비스 운영을 방해하는 행위를 해서는 안 됩니다.",
      },
      { type: "heading", text: "제7조 (업로드한 자료)" },
      {
        type: "paragraph",
        text: "회원이 올린 시험지 사진과 답안은 채점과 학습 기록 제공에만 사용하며, 그 권리는 회원과 학원에 있습니다.",
      },
      { type: "heading", text: "제8조 (이용 제한과 탈퇴)" },
      {
        type: "paragraph",
        text: "회원은 언제든지 탈퇴할 수 있습니다. 이 약관을 어기면 서비스 이용이 제한될 수 있습니다.",
      },
      { type: "heading", text: "제9조 (책임의 제한)" },
      {
        type: "paragraph",
        text: "손글씨 상태나 촬영 환경에 따라 OCR 인식 오류가 생길 수 있으며, 서비스는 선생님 검토 기능으로 이를 보완합니다. 천재지변 등 불가항력으로 서비스를 제공할 수 없는 경우에는 책임을 지지 않습니다.",
      },
    ],
  },
  {
    key: "privacy",
    label: "[필수] 개인정보 수집·이용 동의",
    title: "개인정보 수집·이용 동의",
    meta: "기획용 초안 (법률 검토 전)",
    blocks: [
      {
        type: "paragraph",
        text: "쪽지시험은 회원 가입과 서비스 제공을 위해 아래와 같이 개인정보를 수집·이용합니다.",
      },
      {
        type: "table",
        head: ["수집 목적", "수집 항목", "보유 기간"],
        rows: [
          [
            "회원 가입, 본인 확인, 학원 승인",
            "이름, 이메일, 비밀번호(암호화 저장), 휴대폰 번호(선택), 학년, 소속 학원",
            "회원 탈퇴 시까지",
          ],
          [
            "시험지 채점과 결과 제공",
            "시험지 사진, 답안 인식 결과, 점수, 채점 이력",
            "회원 탈퇴 시까지",
          ],
          [
            "알림 발송",
            "알림 받을 이메일·휴대폰 번호, 기기 알림 허용 정보",
            "알림 해제 또는 탈퇴 시까지",
          ],
        ],
      },
      { type: "heading", text: "동의를 거부할 권리" },
      {
        type: "paragraph",
        text: "개인정보 수집·이용에 동의하지 않을 수 있습니다. 다만 위 항목은 서비스 제공에 꼭 필요하므로, 동의하지 않으면 회원 가입을 할 수 없습니다.",
      },
      { type: "heading", text: "만 14세 미만 회원" },
      {
        type: "paragraph",
        text: "만 14세 미만 학생의 개인정보는 법정대리인(보호자)의 동의를 받아 수집합니다.",
      },
      { type: "heading", text: "처리 위탁" },
      {
        type: "paragraph",
        text: "알림 발송은 전문 업체에 맡겨 처리하며, 업체와 맡기는 업무는 개인정보 처리방침에서 안내합니다.",
      },
    ],
  },
];
