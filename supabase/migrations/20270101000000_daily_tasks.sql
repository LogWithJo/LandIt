begin;

create type public.daily_task_key as enum (
  'job_applications',
  'linkedin_connection',
  'linkedin_post',
  'linkedin_comments',
  'interview_preps'
);

create table public.daily_task_completions (
  user_id uuid not null references auth.users(id) on delete cascade,
  task_date date not null,
  task_key public.daily_task_key not null,
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, task_date, task_key)
);

create index daily_task_completions_user_date_idx
  on public.daily_task_completions (user_id, task_date);

create or replace function public.set_daily_task_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger daily_task_completions_updated_at
before update on public.daily_task_completions
for each row execute function public.set_daily_task_updated_at();

alter table public.daily_task_completions enable row level security;

revoke all on table public.daily_task_completions from anon, authenticated;

create policy "Users can read their daily tasks"
on public.daily_task_completions for select to authenticated
using (user_id = auth.uid());

create or replace function public.prepare_my_daily_tasks(p_timezone text)
returns setof public.daily_task_completions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_task_date date;
begin
  if v_user_id is null then raise exception 'Not authenticated'; end if;
  if p_timezone is null or length(trim(p_timezone)) = 0 then
    raise exception 'Timezone is required';
  end if;

  v_task_date := (now() at time zone p_timezone)::date;

  delete from public.daily_task_completions
  where user_id = v_user_id and task_date <> v_task_date;

  insert into public.daily_task_completions (user_id, task_date, task_key)
  select v_user_id, v_task_date, task_key
  from unnest(enum_range(null::public.daily_task_key)) as task_key
  on conflict (user_id, task_date, task_key) do nothing;

  return query
  select * from public.daily_task_completions
  where user_id = v_user_id and task_date = v_task_date
  order by task_key;
end;
$$;

create or replace function public.toggle_my_daily_task(
  p_task_key public.daily_task_key,
  p_completed boolean,
  p_timezone text
)
returns public.daily_task_completions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_task_date date;
  v_task public.daily_task_completions;
begin
  if v_user_id is null then raise exception 'Not authenticated'; end if;
  if p_timezone is null or length(trim(p_timezone)) = 0 then
    raise exception 'Timezone is required';
  end if;

  v_task_date := (now() at time zone p_timezone)::date;

  insert into public.daily_task_completions
    (user_id, task_date, task_key, completed)
  values (v_user_id, v_task_date, p_task_key, p_completed)
  on conflict (user_id, task_date, task_key)
  do update set completed = excluded.completed, updated_at = now()
  returning * into v_task;

  return v_task;
end;
$$;

revoke all on function public.prepare_my_daily_tasks(text) from public;
revoke all on function public.toggle_my_daily_task(
  public.daily_task_key, boolean, text
) from public;
grant execute on function public.prepare_my_daily_tasks(text) to authenticated;
grant execute on function public.toggle_my_daily_task(
  public.daily_task_key, boolean, text
) to authenticated;

commit;
