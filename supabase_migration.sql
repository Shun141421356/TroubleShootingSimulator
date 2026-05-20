-- Supabase に実行するSQL
-- Dashboard > SQL Editor で貼り付けて実行してください

-- カスタムシナリオテーブル
create table if not exists scenarios (
  id          bigserial primary key,
  name        text not null,
  yaml_content text not null,
  created_at  timestamptz default now()
);

-- スコアテーブル
create table if not exists scores (
  id              bigserial primary key,
  scenario_id     text not null,
  scenario_name   text not null,
  score           integer not null,
  action_count    integer not null,
  elapsed_seconds integer not null,
  correct         boolean not null,
  created_at      timestamptz default now()
);

-- RLS: 誰でも読み書きできる（認証なしの場合）
alter table scenarios enable row level security;
alter table scores enable row level security;

create policy "public read scenarios"  on scenarios for select using (true);
create policy "public insert scenarios" on scenarios for insert with check (true);
create policy "public delete scenarios" on scenarios for delete using (true);

create policy "public read scores"  on scores for select using (true);
create policy "public insert scores" on scores for insert with check (true);
