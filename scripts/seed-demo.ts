/**
 * Seed script — inserts realistic demo data into llm-tracker.db
 * Run: npx ts-node --project tsconfig.json scripts/seed-demo.ts
 */

import Database from "better-sqlite3";
import path from "path";

const db = new Database(path.join(process.cwd(), "llm-tracker.db"));

// Ensure table exists
db.exec(`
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
  CREATE INDEX IF NOT EXISTS idx_usage_created ON usage_logs(created_at);
  CREATE INDEX IF NOT EXISTS idx_usage_feature ON usage_logs(feature);
  CREATE INDEX IF NOT EXISTS idx_usage_model   ON usage_logs(model);
  CREATE INDEX IF NOT EXISTS idx_usage_user    ON usage_logs(user_id);
`);

const insert = db.prepare(`
  INSERT INTO usage_logs
    (provider, model, feature, user_id, tags, input_tokens, output_tokens, cost_usd, latency_ms, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

type Entry = {
  provider: string;
  model: string;
  feature: string;
  pricing: { input: number; output: number };
};

const ENTRIES: Entry[] = [
  { provider: "anthropic", model: "claude-sonnet-4-6",   feature: "customer-support", pricing: { input: 3.0, output: 15.0 } },
  { provider: "anthropic", model: "claude-haiku-4-5-20251001", feature: "summarization",    pricing: { input: 0.8, output: 4.0  } },
  { provider: "openai",    model: "gpt-4o",               feature: "semantic-search",  pricing: { input: 2.5, output: 10.0 } },
  { provider: "openai",    model: "gpt-4o-mini",          feature: "code-generation",  pricing: { input: 0.15, output: 0.6 } },
  { provider: "gemini",    model: "gemini-1.5-pro",        feature: "data-analysis",    pricing: { input: 1.25, output: 5.0 } },
  { provider: "gemini",    model: "gemini-1.5-flash",      feature: "summarization",    pricing: { input: 0.075, output: 0.3} },
];

const USERS = ["user-alice", "user-bob", "user-charlie", "user-dave", null];

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function dateMinus(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  // random time within the day
  d.setHours(rand(0, 23), rand(0, 59), rand(0, 59));
  return d.toISOString().replace("T", " ").slice(0, 19);
}

// Insert ~300 rows spread over last 60 days
const insertMany = db.transaction(() => {
  for (let i = 0; i < 300; i++) {
    const entry = ENTRIES[rand(0, ENTRIES.length - 1)];
    const inputTokens = rand(200, 15_000);
    const outputTokens = rand(50, 4_000);
    const costUsd =
      (inputTokens / 1_000_000) * entry.pricing.input +
      (outputTokens / 1_000_000) * entry.pricing.output;
    const latencyMs = rand(300, 8_000);
    const userId = USERS[rand(0, USERS.length - 1)];
    const daysAgo = rand(0, 60);

    insert.run(
      entry.provider,
      entry.model,
      entry.feature,
      userId,
      JSON.stringify([entry.feature, entry.provider]),
      inputTokens,
      outputTokens,
      costUsd,
      latencyMs,
      dateMinus(daysAgo)
    );
  }
});

insertMany();

console.log("[Seed] ✅ Inserted 300 demo rows into llm-tracker.db");
console.log("[Seed] Start the dev server and visit http://localhost:3000/dashboard");

db.close();
