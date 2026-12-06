-- =============================================================================
-- 시험지 양식 저장 · 출제 · 채점 제외 (docs/superpowers/specs/2026-12-05-exam-sheet-design.md)
--
-- 흐름
--   작성 중(draft): 선생님이 언제든 저장한다. 학생에게 보이지 않는다.
--   출제(published): 학생에게 보이고 업로드할 수 있다. 이때부터 양식·문항을 고칠 수 없다. (되돌릴 수 없음)
--   채점 제외: 출제 후 잘못 낸 문항을 표시한다. 그 문항은 모두 정답 처리하고 이미 채점한 점수를 다시 계산한다.
--
-- 점수 = 맞은 문항 배점 합 ÷ 전체 배점 합 × 100 (소수 둘째 자리 반올림)
--   맞음 = 채점 제외 문항이거나, 선생님 검토 결과(없으면 자동 채점 결과)가 정답
--   규칙 코드: supabase/functions/_shared/sheet-rules.ts
-- =============================================================================

create type public.sheet_status as enum ('draft', 'published');

-- -----------------------------------------------------------------------------
-- 양식
-- -----------------------------------------------------------------------------
alter table public.answer_sheets
  add column status public.sheet_status not null default 'draft',
  add column published_at timestamptz,
  add column published_by uuid references public.profiles (id) on delete set null,
  -- 객관식 보기 수 (양식마다 4지 또는 5지로 고정)
  add column choice_count smallint,
  -- 문항 수. 학생은 문항(정답 포함)을 볼 수 없어 양식에 따로 둔다.
  add column question_count integer not null default 0 check (question_count >= 0);

-- 기존 양식: 객관식은 4지, 채점 이력이 있으면 이미 쓰고 있으므로 출제로 본다.
update public.answer_sheets set choice_count = 4 where type = 'objective';
update public.answer_sheets s
set status = 'published', published_at = s.updated_at
where exists (select 1 from public.grading_jobs j where j.answer_sheet_id = s.id);
update public.answer_sheets s
set question_count = (select count(*) from public.answer_items i where i.answer_sheet_id = s.id);

alter table public.answer_sheets
  add constraint answer_sheets_choice_count check (
    (type = 'objective' and choice_count in (4, 5))
    or (type = 'subjective' and choice_count is null)
  );

comment on column public.answer_sheets.status is '작성 중(draft) / 출제(published). 출제 후에는 수정·삭제 불가';
comment on column public.answer_sheets.choice_count is '객관식 보기 수 (4 또는 5), 주관식은 null';
comment on column public.answer_sheets.question_count is '문항 수 (저장 함수가 맞춘다)';

-- -----------------------------------------------------------------------------
-- 문항
-- -----------------------------------------------------------------------------
alter table public.answer_items
  -- 객관식 정답 보기 index 목록 (0부터, 여러 개 가능)
  add column correct_choices smallint[] not null default '{}',
  add column voided boolean not null default false,
  add column voided_at timestamptz,
  add column voided_by uuid references public.profiles (id) on delete set null;

update public.answer_items set correct_choices = array[correct_choice] where correct_choice is not null;
alter table public.answer_items drop column correct_choice;

comment on column public.answer_items.correct_choices is '객관식 정답 보기 index 목록 (0부터, 여러 개 가능)';
comment on column public.answer_items.voided is '채점 제외 (출제 후 잘못 낸 문항, 모두 정답 처리)';

-- -----------------------------------------------------------------------------
-- 잠금: 출제한 양식·문항은 고칠 수 없다. (채점 제외 표시만 예외)
-- -----------------------------------------------------------------------------
create function public.lock_published_answer_sheet()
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
      new.choice_count, new.question_count, new.academy_id)
     is distinct from
     (old.status, old.title, old.category, old.subject, old.unit, old.name_region, old.type,
      old.choice_count, old.question_count, old.academy_id) then
    raise exception '출제한 시험지는 수정할 수 없습니다. 복사해서 새 양식으로 만들어주세요.' using errcode = '55000';
  end if;
  return new;
end;
$$;

create trigger answer_sheets_lock_published
  before update or delete on public.answer_sheets
  for each row execute function public.lock_published_answer_sheet();

create function public.lock_published_answer_item()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sheet uuid := coalesce(new.answer_sheet_id, old.answer_sheet_id);
  v_status public.sheet_status;
begin
  -- 양식을 지우며 함께 지워질 때는 양식이 이미 없다. (작성 중 양식만 지울 수 있다)
  select status into v_status from public.answer_sheets where id = v_sheet;
  if v_status is distinct from 'published' then
    return coalesce(new, old);
  end if;
  if tg_op = 'UPDATE'
     and (new.answer_sheet_id, new.question_no, new.question, new.points, new.accepted_answers,
          new.choices, new.correct_choices, new.region)
         is not distinct from
         (old.answer_sheet_id, old.question_no, old.question, old.points, old.accepted_answers,
          old.choices, old.correct_choices, old.region) then
    return new;
  end if;
  raise exception '출제한 시험지의 문항은 수정할 수 없습니다. 잘못 낸 문항은 채점 제외해주세요.' using errcode = '55000';
end;
$$;

create trigger answer_items_lock_published
  before insert or update or delete on public.answer_items
  for each row execute function public.lock_published_answer_item();

-- 채점 작업은 출제한 시험지에만 만든다. (학생·선생님 모두)
create function public.check_grading_job_sheet()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.answer_sheets
    where id = new.answer_sheet_id and status = 'published' and academy_id = new.academy_id
  ) then
    raise exception '출제하지 않은 시험지에는 올릴 수 없습니다.' using errcode = '55000';
  end if;
  return new;
end;
$$;

create trigger grading_jobs_check_sheet
  before insert or update of answer_sheet_id on public.grading_jobs
  for each row execute function public.check_grading_job_sheet();

-- -----------------------------------------------------------------------------
-- 조회 권한: 학생은 출제한 양식만 본다. (문항은 기존대로 선생님만)
-- -----------------------------------------------------------------------------
drop policy "소속 학원 시험지 조회" on public.answer_sheets;

create policy "소속 학원 시험지 조회" on public.answer_sheets
  for select to authenticated
  using (
    academy_id = (select public.current_academy_id())
    and (status = 'published' or (select public.is_teacher()))
  );

-- -----------------------------------------------------------------------------
-- 함수 (호출한 선생님 권한으로 실행: 소속 학원 양식만 RLS로 보인다)
-- -----------------------------------------------------------------------------

-- 선생님이 아니거나 학원이 없으면 forbidden
create function public.require_teacher()
returns uuid
language plpgsql
stable
set search_path = ''
as $$
declare
  v_academy uuid := public.current_academy_id();
begin
  if v_academy is null or not public.is_teacher() then
    raise exception '선생님만 시험지를 관리할 수 있습니다.' using errcode = '42501';
  end if;
  return v_academy;
end;
$$;

/*
  작성 중 양식을 저장한다. p_id가 null이면 새로 만든다.
  p_sheet = { type, title, category, subject, unit, choiceCount }  (type은 새로 만들 때만 쓴다)
  p_items = [{ question, points, acceptedAnswers, choices, correctChoices, region }]  (순서대로 1번부터)
  빈 질문·정답은 저장할 수 있다. (출제할 때 검사)
*/
create function public.save_answer_sheet(p_id uuid, p_sheet jsonb, p_items jsonb)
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
  v_item jsonb;
  v_no integer := 0;
  v_choices text[];
  v_correct smallint[];
begin
  if v_title = '' then
    raise exception '시험지 이름을 입력해주세요.' using errcode = '23514';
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
    insert into public.answer_sheets (academy_id, type, title, category, subject, unit, choice_count, created_by)
    values (v_academy, v_type, v_title, btrim(coalesce(p_sheet ->> 'category', '')),
            btrim(coalesce(p_sheet ->> 'subject', '')), btrim(coalesce(p_sheet ->> 'unit', '')),
            v_choice_count, (select auth.uid()))
    returning * into v_sheet;
  else
    update public.answer_sheets
    set title = v_title,
        category = btrim(coalesce(p_sheet ->> 'category', '')),
        subject = btrim(coalesce(p_sheet ->> 'subject', '')),
        unit = btrim(coalesce(p_sheet ->> 'unit', '')),
        choice_count = v_choice_count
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

-- 출제한다. 모든 문항의 질문·정답이 있어야 한다.
create function public.publish_answer_sheet(p_id uuid)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_sheet public.answer_sheets;
  v_problem integer;
begin
  perform public.require_teacher();
  select * into v_sheet from public.answer_sheets where id = p_id for update;
  if not found then
    raise exception '시험지를 찾을 수 없습니다.' using errcode = 'P0002';
  end if;
  if v_sheet.status = 'published' then
    raise exception '이미 출제한 시험지입니다.' using errcode = '55000';
  end if;
  if v_sheet.question_count = 0 then
    raise exception '문항이 없어 출제할 수 없습니다.' using errcode = '55000';
  end if;

  select min(question_no) into v_problem
  from public.answer_items i
  where i.answer_sheet_id = p_id
    and (
      btrim(i.question) = ''
      or (v_sheet.type = 'subjective'
          and btrim(coalesce(i.accepted_answers[1], '')) = '')
      or (v_sheet.type = 'objective'
          and (cardinality(i.correct_choices) = 0
               or exists (select 1 from unnest(i.choices) c where btrim(c) = '')))
    );
  if v_problem is not null then
    raise exception '%번 문항의 질문·정답을 모두 입력해야 출제할 수 있습니다.', v_problem using errcode = '55000';
  end if;

  update public.answer_sheets
  set status = 'published', published_at = now(), published_by = (select auth.uid())
  where id = p_id;
end;
$$;

-- 출제한 양식의 문항을 채점 제외한다. (모두 정답 처리, 이미 채점한 점수 다시 계산, 되돌릴 수 없음)
create function public.void_answer_item(p_sheet_id uuid, p_question_no integer)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_sheet public.answer_sheets;
  v_item public.answer_items;
begin
  perform public.require_teacher();
  select * into v_sheet from public.answer_sheets where id = p_sheet_id for update;
  if not found then
    raise exception '시험지를 찾을 수 없습니다.' using errcode = 'P0002';
  end if;
  if v_sheet.status <> 'published' then
    raise exception '출제한 시험지만 채점 제외할 수 있습니다. 작성 중에는 문항을 고쳐주세요.' using errcode = '55000';
  end if;
  select * into v_item from public.answer_items
  where answer_sheet_id = p_sheet_id and question_no = p_question_no for update;
  if not found then
    raise exception '문항을 찾을 수 없습니다.' using errcode = 'P0002';
  end if;
  if v_item.voided then
    raise exception '이미 채점 제외한 문항입니다.' using errcode = '55000';
  end if;

  update public.answer_items
  set voided = true, voided_at = now(), voided_by = (select auth.uid())
  where id = v_item.id;

  -- 제외 문항은 더 검토할 필요가 없다.
  update public.grading_items gi
  set needs_review = false
  from public.grading_jobs j
  where gi.grading_job_id = j.id and j.answer_sheet_id = p_sheet_id and gi.question_no = p_question_no;

  -- 이미 점수가 난 시험지만 다시 계산한다.
  with total as (
    select coalesce(sum(points), 0) as points from public.answer_items where answer_sheet_id = p_sheet_id
  ), earned as (
    select j.id,
           sum(case when ai.voided or coalesce(gi.reviewed_is_correct, gi.is_correct, false)
                    then ai.points else 0 end) as points
    from public.grading_jobs j
    join public.answer_items ai on ai.answer_sheet_id = j.answer_sheet_id
    left join public.grading_items gi on gi.grading_job_id = j.id and gi.question_no = ai.question_no
    where j.answer_sheet_id = p_sheet_id and j.score is not null
    group by j.id
  )
  update public.grading_jobs j
  set score = case when total.points > 0 then round(100.0 * earned.points / total.points, 2) else 0 end
  from earned, total
  where j.id = earned.id;
end;
$$;

-- 양식을 복사해 새 양식(작성 중)으로 만든다. 채점 제외 표시는 복사하지 않는다.
create function public.copy_answer_sheet(p_id uuid)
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
    (academy_id, type, title, category, subject, unit, name_region, choice_count, question_count, created_by)
  values
    (v_academy, v_source.type, v_source.title || ' (복사본)', v_source.category, v_source.subject,
     v_source.unit, v_source.name_region, v_source.choice_count, v_source.question_count, (select auth.uid()))
  returning id into v_id;
  insert into public.answer_items
    (answer_sheet_id, question_no, question, points, accepted_answers, choices, correct_choices, region)
  select v_id, question_no, question, points, accepted_answers, choices, correct_choices, region
  from public.answer_items where answer_sheet_id = p_id;
  return v_id;
end;
$$;

revoke execute on function public.require_teacher() from public, anon;
revoke execute on function public.save_answer_sheet(uuid, jsonb, jsonb) from public, anon;
revoke execute on function public.publish_answer_sheet(uuid) from public, anon;
revoke execute on function public.void_answer_item(uuid, integer) from public, anon;
revoke execute on function public.copy_answer_sheet(uuid) from public, anon;
grant execute on function public.require_teacher() to authenticated;
grant execute on function public.save_answer_sheet(uuid, jsonb, jsonb) to authenticated;
grant execute on function public.publish_answer_sheet(uuid) to authenticated;
grant execute on function public.void_answer_item(uuid, integer) to authenticated;
grant execute on function public.copy_answer_sheet(uuid) to authenticated;
