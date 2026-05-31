-- Migration: Create usage_logs table
-- This migration creates the main table for tracking LLM API usage

CREATE TABLE IF NOT EXISTS usage_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  provider      TEXT NOT NULL,
  model         TEXT NOT NULL,
  feature       TEXT,
  user_id       TEXT,
  tags          TEXT,
  input_tokens  INTEGER NOT NULL DEFAULT 0,
  output_tokens INTEGER NOT NULL DEFAULT 0,
  cost_usd      REAL    NOT NULL DEFAULT 0,
  latency_ms    INTEGER,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_usage_created ON usage_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_usage_feature ON usage_logs(feature);
CREATE INDEX IF NOT EXISTS idx_usage_model   ON usage_logs(model);
CREATE INDEX IF NOT EXISTS idx_usage_user    ON usage_logs(user_id);

-- Made with Bob
