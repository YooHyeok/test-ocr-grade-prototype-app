-- =============================================================================
-- 시스템 설정 값 유형 추가: TEXT(여러 줄 글, 화면 표시 Textarea) · CHIPS(칩 목록)
--   TEXT     여러 줄 글 하나, 값 그대로 저장 (화면 표시는 Textarea, prop_type이 5자까지라 코드는 TEXT)
--   CHIPS    값 목록. 엔터로 칩을 하나씩 추가하고 ×로 지운다. 필터링 등 다른 기능의 설정값으로 쓴다.
--            칩마다 한 줄씩 줄바꿈으로 이어 저장한다. (칩 안에 쉼표를 써도 된다) 빈 칩·같은 칩은 둘 수 없다.
-- 두 유형은 선택지가 없다. (선택지는 RADIO·SEL·CHECK만)
-- 규칙 코드: src/lib/system-settings.ts (validateSettingValue)
-- =============================================================================

/*
  칩 값이 올바른지 본다. 빈 값(칩 없음)은 허용, 빈 칩·같은 칩이 있으면 false.
  check 제약에는 하위 질의를 쓸 수 없어 함수로 검사한다.
*/
create function public.is_valid_chips(p_value text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(p_value, '') = ''
    or (
      not exists (select 1 from unnest(string_to_array(p_value, E'\n')) chip where btrim(chip) = '')
      and (select count(*) from unnest(string_to_array(p_value, E'\n')))
        = (select count(distinct chip) from unnest(string_to_array(p_value, E'\n')) chip)
    );
$$;

alter table public.system_settings
  drop constraint system_settings_prop_type_check;

alter table public.system_settings
  add constraint system_settings_prop_type_check
    check (prop_type in ('STR', 'TEXT', 'NUM', 'BOOL', 'RADIO', 'SEL', 'CHECK', 'CHIPS')),
  add constraint system_settings_chips_val
    check (prop_type <> 'CHIPS' or public.is_valid_chips(prop_val));

comment on column public.system_settings.prop_type is
  '속성 값 유형 (STR 문자열 / TEXT 여러 줄 글 / NUM 숫자 / BOOL 불리언 / RADIO 라디오 / SEL 선택 상자 / CHECK 체크박스 / CHIPS 칩 목록)';
comment on column public.system_settings.prop_val is
  '속성 값 (BOOL은 true/false, CHECK는 고른 값을 구분자로 이음, CHIPS는 칩을 줄바꿈으로 이음)';
