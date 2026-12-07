-- =============================================================================
-- 시험지 판정 규칙 (과목별 단답형 판정: 일반 · 영어 · 수학 · 과학)
--   규칙 코드: supabase/functions/_shared/answer-judge.ts (JudgeRule)
--   시험지마다 하나를 고른다. 과목으로 자동 선택하고, 선생님이 바꿀 수 있다. 출제 후에는 고칠 수 없다.
-- =============================================================================

alter table public.answer_sheets
  add column judge_rule text not null default 'general'
    constraint answer_sheets_judge_rule check (judge_rule in ('general', 'english', 'math', 'science'));

comment on column public.answer_sheets.judge_rule is
  '판정 규칙: general 일반(국어·사회 등) / english 영어 / math 수학 / science 과학(화학식·반응식)';

-- 기존 양식은 과목으로 정한다. (출제 잠금 트리거는 아직 이 칸을 보지 않으므로 출제한 양식도 바뀐다)
update public.answer_sheets
set judge_rule = case
  when subject ~* '수학|math' then 'math'
  when subject ~* '영어|english' then 'english'
  when subject ~* '과학|화학|물리|생명|생물|지구|science|chem' then 'science'
  else 'general'
end;

-- 출제 잠금: 판정 규칙도 출제 후에는 고칠 수 없다. (…_answer_sheet_publish.sql과 같고 judge_rule만 더한다)
create or replace function public.lock_published_answer_sheet()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.status <> 'published' then
    return coalesce(new, old);
  end if;
  if tg_op = 'DELETE' then
    raise exception '출제한 시험지는 삭제할 수 없습니다.' using errcode = '55000';
  end if;
  if (new.status, new.title, new.category, new.subject, new.unit, new.name_region, new.type,
      new.choice_count, new.question_count, new.academy_id, new.judge_rule)
     is distinct from
     (old.status, old.title, old.category, old.subject, old.unit, old.name_region, old.type,
      old.choice_count, old.question_count, old.academy_id, old.judge_rule) then
    raise exception '출제한 시험지는 수정할 수 없습니다. 복사해서 새 양식으로 만들어주세요.' using errcode = '55000';
  end if;
  return new;
end;
$$;

/*
  작성 중 양식을 저장한다. p_id가 null이면 새로 만든다.
  p_sheet = { type, title, category, subject, unit, choiceCount, judgeRule }  (type은 새로 만들 때만 쓴다)
  p_items = [{ question, points, acceptedAnswers, choices, correctChoices, region }]  (순서대로 1번부터)
  빈 질문·정답은 저장할 수 있다. (출제할 때 검사)
*/
create or replace function public.save_answer_sheet(p_id uuid, p_sheet jsonb, p_items jsonb)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_academy uuid := public.require_teacher();
  v_sheet public.answer_sheets;
  v_type public.sheet_type;
  v_choice_count smallint;
  v_title text := btrim(coalesce(p_sheet ->> 'title', ''));
  v_rule text := coalesce(nullif(btrim(coalesce(p_sheet ->> 'judgeRule', '')), ''), 'general');
  v_item jsonb;
  v_no integer := 0;
  v_choices text[];
  v_correct smallint[];
begin
  if v_title = '' then
    raise exception '시험지 이름을 입력해주세요.' using errcode = '23514';
  end if;
  if v_rule not in ('general', 'english', 'math', 'science') then
    raise exception '판정 규칙이 올바르지 않습니다.' using errcode = '23514';
  end if;
  if jsonb_typeof(coalesce(p_items, 'null'::jsonb)) <> 'array' then
    raise exception '문항 목록이 올바르지 않습니다.' using errcode = '23514';
  end if;

  if p_id is null then
    v_type := (p_sheet ->> 'type')::public.sheet_type;
  else
    select * into v_sheet from public.answer_sheets where id = p_id for update;
    if not found then
      raise exception '시험지를 찾을 수 없습니다.' using errcode = 'P0002';
    end if;
    if v_sheet.status = 'published' then
      raise exception '출제한 시험지는 수정할 수 없습니다. 복사해서 새 양식으로 만들어주세요.' using errcode = '55000';
    end if;
    v_type := v_sheet.type;
  end if;

  if v_type = 'objective' then
    v_choice_count := (p_sheet ->> 'choiceCount')::smallint;
    if v_choice_count is null or v_choice_count not in (4, 5) then
      raise exception '객관식 보기 수는 4개 또는 5개입니다.' using errcode = '23514';
    end if;
  end if;

  if p_id is null then
    insert into public.answer_sheets (academy_id, type, title, category, subject, unit, choice_count, judge_rule, created_by)
    values (v_academy, v_type, v_title, btrim(coalesce(p_sheet ->> 'category', '')),
            btrim(coalesce(p_sheet ->> 'subject', '')), btrim(coalesce(p_sheet ->> 'unit', '')),
            v_choice_count, v_rule, (select auth.uid()))
    returning * into v_sheet;
  else
    update public.answer_sheets
    set title = v_title,
        category = btrim(coalesce(p_sheet ->> 'category', '')),
        subject = btrim(coalesce(p_sheet ->> 'subject', '')),
        unit = btrim(coalesce(p_sheet ->> 'unit', '')),
        choice_count = v_choice_count,
        judge_rule = v_rule
    where id = p_id
    returning * into v_sheet;
  end if;

  delete from public.answer_items where answer_sheet_id = v_sheet.id;
  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_no := v_no + 1;
    v_choices := coalesce(array(select jsonb_array_elements_text(v_item -> 'choices')), '{}');
    v_correct := coalesce(array(select (jsonb_array_elements_text(v_item -> 'correctChoices'))::smallint), '{}');
    if v_type = 'objective' then
      if coalesce(array_length(v_choices, 1), 0) <> v_choice_count then
        raise exception '%번 문항 보기 수가 맞지 않습니다.', v_no using errcode = '23514';
      end if;
      if exists (select 1 from unnest(v_correct) c where c < 0 or c >= v_choice_count) then
        raise exception '%번 문항 정답 보기가 올바르지 않습니다.', v_no using errcode = '23514';
      end if;
    else
      v_choices := '{}';
      v_correct := '{}';
    end if;
    insert into public.answer_items
      (answer_sheet_id, question_no, question, points, accepted_answers, choices, correct_choices, region)
    values (
      v_sheet.id, v_no, coalesce(v_item ->> 'question', ''),
      greatest(coalesce((v_item ->> 'points')::integer, 1), 0),
      case when v_type = 'subjective'
        then coalesce(array(select jsonb_array_elements_text(v_item -> 'acceptedAnswers')), '{}')
        else '{}' end,
      v_choices,
      array(select distinct c from unnest(v_correct) c order by c),
      v_item -> 'region'
    );
  end loop;

  update public.answer_sheets set question_count = v_no where id = v_sheet.id;
  return v_sheet.id;
end;
$$;

-- 복사할 때 판정 규칙도 가져간다. (나머지는 …_answer_sheet_publish.sql과 같다)
create or replace function public.copy_answer_sheet(p_id uuid)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_academy uuid := public.require_teacher();
  v_source public.answer_sheets;
  v_id uuid;
begin
  select * into v_source from public.answer_sheets where id = p_id;
  if not found then
    raise exception '시험지를 찾을 수 없습니다.' using errcode = 'P0002';
  end if;
  insert into public.answer_sheets
    (academy_id, type, title, category, subject, unit, name_region, choice_count, question_count, judge_rule, created_by)
  values
    (v_academy, v_source.type, v_source.title || ' (복사본)', v_source.category, v_source.subject,
     v_source.unit, v_source.name_region, v_source.choice_count, v_source.question_count, v_source.judge_rule,
     (select auth.uid()))
  returning id into v_id;
  insert into public.answer_items
    (answer_sheet_id, question_no, question, points, accepted_answers, choices, correct_choices, region)
  select v_id, question_no, question, points, accepted_answers, choices, correct_choices, region
  from public.answer_items where answer_sheet_id = p_id;
  return v_id;
end;
$$;
