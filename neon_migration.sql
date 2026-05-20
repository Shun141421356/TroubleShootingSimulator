-- Neon Console の SQL Editor で実行してください
-- https://console.neon.tech → プロジェクト選択 → SQL Editor

CREATE TABLE IF NOT EXISTS scenarios (
  id          BIGSERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  yaml_content TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS scores (
  id               BIGSERIAL PRIMARY KEY,
  scenario_id      TEXT NOT NULL,
  scenario_name    TEXT NOT NULL,
  score            INTEGER NOT NULL,
  action_count     INTEGER NOT NULL,
  elapsed_seconds  INTEGER NOT NULL,
  correct          BOOLEAN NOT NULL,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- インデックス（スコア取得を高速化）
CREATE INDEX IF NOT EXISTS idx_scores_scenario_id ON scores(scenario_id);
CREATE INDEX IF NOT EXISTS idx_scores_score_desc  ON scores(score DESC);
