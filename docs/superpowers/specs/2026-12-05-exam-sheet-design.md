# 시험지 양식 백엔드 연결·편집 설계

- 날짜: 2026-12-05
- 범위: 주관식·객관식 시험지 양식을 DB에 저장하고, 리액트 화면에서 만들기·편집·출제·채점 제외까지 한다. (프로토타입은 바꾸지 않는다)

## 1. 정책

| 상태 | 수정 | 학생에게 보임 | 삭제 | 채점 제외 |
| --- | --- | --- | --- | --- |
| 작성 중 (`draft`) | 언제든 저장 | 안 보임 | 가능 | 없음 |
| 출제 (`published`) | 불가 (되돌릴 수 없음) | 보임, 업로드 가능 | 불가 | 문항별로 가능 |

- **출제**: 문항이 1개 이상이고 모든 문항의 질문·정답이 채워져 있어야 한다. 출제하면 제목·분류·문항·정답·영역을 고칠 수 없다. (DB가 막는다)
- **채점 제외**: 출제 후 잘못 낸 문항을 표시한다. 그 문항은 **모두 정답 처리**하고, 이미 채점한 시험지 점수도 다시 계산한다. 되돌릴 수 없다.
- **복사**: 출제한 양식을 고치려면 복사해서 새 양식(작성 중)으로 만든다. 채점 제외 표시는 복사하지 않는다.
- **채점 작업**: 출제된 양식에만 만들 수 있다. (학생·선생님 모두)

## 2. 점수 규칙

- 점수 = 맞은 문항 배점 합 ÷ 전체 배점 합 × 100 (소수 둘째 자리 반올림)
- 문항이 맞았는지 = 선생님 검토 결과(`reviewed_is_correct`)가 있으면 그것, 없으면 자동 채점(`is_correct`). 채점 제외 문항은 항상 맞음.
- 배점이 모두 1이면 기존 판정 엔진(`answer-judge.ts`의 `gradeSheet`)과 같은 값이다.
- 규칙 코드: `supabase/functions/_shared/sheet-rules.ts` (SQL 함수와 같은 규칙)

## 3. DB (`supabase/migrations/20261205000000_answer_sheet_publish.sql`)

- `answer_sheets`: `status`(`draft`/`published`), `published_at`, `published_by`, `choice_count`(객관식 4·5, 주관식 null), `question_count`(학생은 문항을 볼 수 없어 따로 둔다)
- `answer_items`: `correct_choices smallint[]`(객관식 복수 정답, 기존 `correct_choice` 대체), `voided`, `voided_at`, `voided_by`
- 함수 (선생님만, 소속 학원만)
  - `save_answer_sheet(p_id, p_sheet jsonb, p_items jsonb) → uuid`: 작성 중일 때만, 양식과 문항을 한꺼번에 바꾼다. `p_id`가 null이면 새로 만든다.
  - `publish_answer_sheet(p_id)`
  - `void_answer_item(p_sheet_id, p_question_no)`: 출제된 양식만, 점수 재계산
  - `copy_answer_sheet(p_id) → uuid`
- 잠금 트리거: 출제된 양식·문항은 수정·삭제 불가 (`55000`). 채점 제외 함수만 예외.
- RLS: 학생은 출제된 양식만 조회. 채점 작업은 출제된 양식에만 (트리거).
- 오류 코드: 작성 중이 아님·출제 조건 미충족 `55000 conflict`, 입력 오류 `23514 invalid_value`, 채점 이력 있는 양식 삭제 `23503 in_use`

## 4. 백엔드 계약 (`ExamSheetsApi`)

| 함수 | 설명 |
| --- | --- |
| `list(type)` | 소속 학원 양식 (최근 수정 순). 학생은 출제된 것만 |
| `get(id)` | 양식 + 문항 (선생님) |
| `save(input)` | 작성 중 양식 저장, id 반환 |
| `publish(id)` | 출제 |
| `voidItem(id, questionNo)` | 채점 제외 |
| `copy(id)` | 복사, 새 id 반환 |
| `remove(id)` | 작성 중 양식 삭제 |

- Supabase: 위 RPC와 테이블 조회
- Spring: `GET/POST /api/answer-sheets`, `GET/PUT/DELETE /api/answer-sheets/{id}`, `POST /api/answer-sheets/{id}/publish|copy`, `POST /api/answer-sheets/{id}/items/{no}/void`
- Mock: 브라우저 저장소, 지금 예시 양식은 출제 상태, 유형마다 작성 중 예시 1개

## 5. 화면

- 목록: 작성 중·출제 배지, 문항 수
- 주관식: 새 양식, 편집(제목·분류·과목, 질문·기준 답안·허용 표기, 문항 추가·삭제, OCR 영역 모서리 끌어 크기 조절(좌표 실시간 반영), 좌표 직접 입력)
- 객관식: 새 양식(4지·5지 고정, 편집 중 바꾸면 뒤 보기를 지움), 편집(제목·분류·과목, 질문·보기, 정답 여러 개 지정, 문항 추가·삭제)
- 저장: 이름만 필수. 출제 버튼을 누르면 먼저 빈 질문·정답을 검사해 그 문항을 고르고 안내한다. 통과하면 확인 창
- 버튼: 작성 중 = 삭제·복사·인쇄·편집하기·출제 / 편집 중 = 취소·저장 / 출제 = 인쇄·복사, 문항 요약에 채점 제외
- 인쇄: 정답 없이 시험지만 (정렬 마커, 머리글, 주관식은 OCR 영역 크기 그대로 빈 답 칸·채점 기호 칸, 객관식은 보기와 복수 정답 문항 "(모두 고르시오)"). 편집 중에는 저장한 뒤 인쇄
- 업로드 화면 시험지 선택: 출제된 양식만

## 6. 검증

- 단위 테스트: 점수·검사 규칙, Mock, Supabase 변환
- SQL 테스트(PGlite): 저장·출제·잠금·채점 제외·점수 재계산·권한
- 브라우저 e2e: 새 양식 → 저장 → 출제 → 채점 제외, 객관식 동일
