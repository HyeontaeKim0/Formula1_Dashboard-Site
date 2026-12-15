-- Sunday Parc 게시판 DB 설정
-- Supabase SQL Editor에서 위에서부터 순서대로 실행한다(2026-12-11 ~ 12-14에 실행한 내용).
-- 이 파일은 자동으로 적용되지 않는다. DB를 바꾸면 여기도 같이 고친다.
--
-- 권한은 두 겹이다. grant는 "어떤 칸을 건드릴 수 있나", policy(RLS)는 "어떤 줄을 건드릴 수 있나".


-- 1. 프로필(닉네임) -------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null,
  created_at timestamptz not null default now(),
  constraint nickname_format check (nickname ~ '^[가-힣a-zA-Z0-9]{2,12}$')
);

-- 대소문자만 다른 닉네임도 중복으로 막는다
create unique index profiles_nickname_lower_key on public.profiles (lower(nickname));

alter table public.profiles enable row level security;

create policy "누구나 프로필을 읽을 수 있다"
  on public.profiles for select using (true);

create policy "로그인한 본인만 자기 프로필을 만들 수 있다"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);

-- update·delete 권한과 정책을 일부러 두지 않는다 → 닉네임은 변경 불가
grant select on public.profiles to anon, authenticated;
grant insert on public.profiles to authenticated;


-- 2. 글 -------------------------------------------------------------------

create table public.posts (
  id bigint generated always as identity primary key,
  -- profiles를 가리키므로 닉네임이 없는 사람은 글을 쓸 수 없다
  author_id uuid not null default auth.uid()
    references public.profiles (id) on delete cascade,
  title text not null,
  content text not null,
  created_at timestamptz not null default now(),
  deleted_at timestamptz, -- 비어 있으면 살아 있는 글
  constraint title_rule check (char_length(title) <= 50 and title ~ '\S'),
  constraint content_rule check (char_length(content) <= 2000 and content ~ '\S')
);

create index posts_list_idx on public.posts (created_at desc)
  where deleted_at is null;

alter table public.posts enable row level security;

-- 본인 예외가 없으면 삭제 표시(update)가 거절될 수 있다
create policy "삭제 안 된 글은 누구나, 삭제한 글은 본인만 읽는다"
  on public.posts for select
  using (deleted_at is null or (select auth.uid()) = author_id);

create policy "로그인한 본인 이름으로만 쓴다"
  on public.posts for insert to authenticated
  with check ((select auth.uid()) = author_id);

create policy "본인 글에 삭제 표시만 할 수 있다"
  on public.posts for update to authenticated
  using ((select auth.uid()) = author_id and deleted_at is null)
  with check ((select auth.uid()) = author_id and deleted_at is not null);

revoke all on public.posts from anon, authenticated;
grant select on public.posts to anon, authenticated;
grant insert (title, content) on public.posts to authenticated; -- 작성자·시각은 DB가 채운다
grant update (deleted_at) on public.posts to authenticated;


-- 3. 도배 제한 ------------------------------------------------------------
-- 브라우저가 DB에 직접 저장하므로 제한은 DB에 둔다. 삭제한 글도 센다.

create or replace function public.check_post_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- 같은 사람의 글은 한 번에 하나씩 처리
  perform pg_advisory_xact_lock(hashtext(new.author_id::text));

  if exists (
    select 1 from public.posts
    where author_id = new.author_id
      and created_at > now() - interval '1 minute'
  ) then
    raise exception 'limit_minute';
  end if;

  if (
    select count(*) from public.posts
    where author_id = new.author_id
      and created_at > now() - interval '24 hours'
  ) >= 20 then
    raise exception 'limit_day';
  end if;

  return new;
end;
$$;

create trigger posts_limit
  before insert on public.posts
  for each row execute function public.check_post_limit();


-- 4. 글 수정 --------------------------------------------------------------

alter table public.posts add column updated_at timestamptz;

create or replace function public.set_post_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- 제목이나 본문이 실제로 바뀐 경우에만 기록. updated_at은 grant를 주지 않아 브라우저가 못 넣는다
create trigger posts_updated_at
  before update on public.posts
  for each row
  when (old.title is distinct from new.title
        or old.content is distinct from new.content)
  execute function public.set_post_updated_at();

-- 2번의 "삭제 표시만" 정책을 "수정과 삭제 표시"로 바꾼다
drop policy "본인 글에 삭제 표시만 할 수 있다" on public.posts;

create policy "삭제 안 된 본인 글은 고칠 수 있다"
  on public.posts for update to authenticated
  using ((select auth.uid()) = author_id and deleted_at is null)
  with check ((select auth.uid()) = author_id);

grant update (title, content) on public.posts to authenticated;


-- 5. 댓글 (2단: 댓글 → 대댓글) --------------------------------------------

create table public.comments (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.posts (id) on delete cascade,
  parent_id bigint references public.comments (id) on delete cascade, -- 비어 있으면 1단 댓글
  author_id uuid not null default auth.uid()
    references public.profiles (id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now(),
  deleted_at timestamptz,
  -- 삭제한 댓글은 내용을 비우므로 길이 규칙에서 제외한다
  constraint comment_content_rule check (
    deleted_at is not null
    or (char_length(content) <= 500 and content ~ '\S')
  )
);

create index comments_post_idx on public.comments (post_id, created_at);

alter table public.comments enable row level security;

-- posts의 읽기 정책이 같이 적용되어, 삭제한 글의 댓글은 남에게 안 보인다.
-- 삭제한 댓글의 줄은 읽힌다(대댓글의 자리를 지키기 위해). 내용은 비어 있다.
create policy "보이는 글의 댓글은 누구나 읽는다"
  on public.comments for select
  using (exists (select 1 from public.posts p where p.id = post_id));

create policy "로그인한 본인 이름으로만 댓글을 쓴다"
  on public.comments for insert to authenticated
  with check ((select auth.uid()) = author_id);

create policy "본인 댓글에 삭제 표시만 할 수 있다"
  on public.comments for update to authenticated
  using ((select auth.uid()) = author_id and deleted_at is null)
  with check ((select auth.uid()) = author_id and deleted_at is not null);

revoke all on public.comments from anon, authenticated;
grant select on public.comments to anon, authenticated;
grant insert (post_id, parent_id, content) on public.comments to authenticated;
grant update (deleted_at) on public.comments to authenticated;

-- 쓰기 전 검사: 삭제된 글, 3단 댓글, 도배(10초에 1개)
create or replace function public.check_comment()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.posts
    where id = new.post_id and deleted_at is null
  ) then
    raise exception 'post_not_found';
  end if;

  -- 부모는 같은 글의, 삭제 안 된 1단 댓글이어야 한다
  if new.parent_id is not null and not exists (
    select 1 from public.comments
    where id = new.parent_id
      and post_id = new.post_id
      and parent_id is null
      and deleted_at is null
  ) then
    raise exception 'invalid_parent';
  end if;

  perform pg_advisory_xact_lock(hashtext(new.author_id::text));

  if exists (
    select 1 from public.comments
    where author_id = new.author_id
      and created_at > now() - interval '10 seconds'
  ) then
    raise exception 'limit_comment';
  end if;

  return new;
end;
$$;

create trigger comments_check
  before insert on public.comments
  for each row execute function public.check_comment();

-- 삭제하면 내용을 실제로 지운다. 화면에서만 가리면 API로는 그대로 읽힌다
create or replace function public.clear_deleted_comment()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.content := '';
  new.deleted_at := now();
  return new;
end;
$$;

create trigger comments_clear_on_delete
  before update on public.comments
  for each row
  when (new.deleted_at is not null)
  execute function public.clear_deleted_comment();


-- 6. 좋아요 ---------------------------------------------------------------

create table public.post_likes (
  post_id bigint not null references public.posts (id) on delete cascade,
  user_id uuid not null default auth.uid()
    references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  -- 같은 사람이 같은 글에 두 번 누를 수 없다
  primary key (post_id, user_id)
);

alter table public.post_likes enable row level security;

create policy "보이는 글의 좋아요는 누구나 읽는다"
  on public.post_likes for select
  using (exists (select 1 from public.posts p where p.id = post_id));

create policy "본인 이름으로 삭제 안 된 글에만 누른다"
  on public.post_likes for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.posts p
      where p.id = post_id and p.deleted_at is null
    )
  );

create policy "본인 좋아요만 취소한다"
  on public.post_likes for delete to authenticated
  using ((select auth.uid()) = user_id);

-- 취소는 삭제 표시 없이 줄을 지운다
revoke all on public.post_likes from anon, authenticated;
grant select on public.post_likes to anon, authenticated;
grant insert (post_id) on public.post_likes to authenticated;
grant delete on public.post_likes to authenticated;
