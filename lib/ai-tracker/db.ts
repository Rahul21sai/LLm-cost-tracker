import Database from "better-sqlite3";
import path from "path";
import { UsageLog } from "./types";

// Singleton database instance
let db: Database.Database | null = null;

/**
 * Get or create the database instance
 * Automatically runs migrations on first initialization
 */
export function getDb(): Database.Database {
  if (db) {
    return db;
  }

  // Use DATABASE_URL for Postgres or default to SQLite
  const databaseUrl = process.env.DATABASE_URL;
  
  if (databaseUrl && databaseUrl.startsWith("postgresql://")) {
    throw new Error(
      "Postgres support requires switching to a Postgres client. " +
      "See setup documentation for migration instructions."
    );
  }

  // Initialize SQLite database
  const dbPath = path.join(process.cwd(), "llm-tracker.db");
  db = new Database(dbPath);
  
  // Enable WAL mode for better concurrent access
  db.pragma("journal_mode = WAL");
  
  // Run migrations
  runMigrations(db);
  
  console.log(`[LLM Cost Tracker] Database initialized at ${dbPath}`);
  
  return db;
}

/**
 * Run database migrations
 */
function runMigrations(database: Database.Database): void {
  // Create usage_logs table
  database.exec(`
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
  `);

  // Create indexes for better query performance
  database.exec(`
    CREATE INDEX IF NOT EXISTS idx_usage_created ON usage_logs(created_at);
    CREATE INDEX IF NOT EXISTS idx_usage_feature ON usage_logs(feature);
    CREATE INDEX IF NOT EXISTS idx_usage_model   ON usage_logs(model);
    CREATE INDEX IF NOT EXISTS idx_usage_user    ON usage_logs(user_id);
  `);

  console.log("[LLM Cost Tracker] Database migrations completed");
}

/**
 * Insert a usage log entry
 * Non-blocking operation that catches and logs errors
 */
export function insertUsageLog(log: Omit<UsageLog, "id" | "created_at">): void {
  try {
    const database = getDb();
    const stmt = database.prepare(`
      INSERT INTO usage_logs (
        provider, model, feature, user_id, tags,
        input_tokens, output_tokens, cost_usd, latency_ms
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      log.provider,
      log.model,
      log.feature || null,
      log.user_id || null,
      log.tags || null,
      log.input_tokens,
      log.output_tokens,
      log.cost_usd,
      log.latency_ms || null
    );
  } catch (error) {
    console.error("[LLM Cost Tracker] Failed to insert usage log:", error);
  }
}

/**
 * Get summary statistics for a date range
 */
export function getSummary(days: number = 30): {
  summary: {
    total_cost: number;
    total_input_tokens: number;
    total_output_tokens: number;
    total_calls: number;
    avg_latency_ms: number;
  };
  byModel: Array<{
    model: string;
    provider: string;
    cost: number;
    calls: number;
  }>;
  byFeature: Array<{
    feature: string;
    cost: number;
    calls: number;
  }>;
  daily: Array<{
    day: string;
    cost: number;
    calls: number;
  }>;
} {
  const database = getDb();
  const dateThreshold = new Date();
  dateThreshold.setDate(dateThreshold.getDate() - days);
  const dateStr = dateThreshold.toISOString();

  // Get overall summary
  const summaryStmt = database.prepare(`
    SELECT 
      COALESCE(SUM(cost_usd), 0) as total_cost,
      COALESCE(SUM(input_tokens), 0) as total_input_tokens,
      COALESCE(SUM(output_tokens), 0) as total_output_tokens,
      COUNT(*) as total_calls,
      COALESCE(AVG(latency_ms), 0) as avg_latency_ms
    FROM usage_logs
    WHERE created_at >= ?
  `);
  const summary = summaryStmt.get(dateStr) as any;

  // Get breakdown by model
  const byModelStmt = database.prepare(`
    SELECT 
      model,
      provider,
      SUM(cost_usd) as cost,
      COUNT(*) as calls
    FROM usage_logs
    WHERE created_at >= ?
    GROUP BY model, provider
    ORDER BY cost DESC
  `);
  const byModel = byModelStmt.all(dateStr) as any[];

  // Get breakdown by feature (exclude nulls)
  const byFeatureStmt = database.prepare(`
    SELECT 
      feature,
      SUM(cost_usd) as cost,
      COUNT(*) as calls
    FROM usage_logs
    WHERE created_at >= ? AND feature IS NOT NULL
    GROUP BY feature
    ORDER BY cost DESC
  `);
  const byFeature = byFeatureStmt.all(dateStr) as any[];

  // Get daily breakdown
  const dailyStmt = database.prepare(`
    SELECT 
      DATE(created_at) as day,
      SUM(cost_usd) as cost,
      COUNT(*) as calls
    FROM usage_logs
    WHERE created_at >= ?
    GROUP BY DATE(created_at)
    ORDER BY day ASC
  `);
  const daily = dailyStmt.all(dateStr) as any[];

  return {
    summary: {
      total_cost: summary.total_cost,
      total_input_tokens: summary.total_input_tokens,
      total_output_tokens: summary.total_output_tokens,
      total_calls: summary.total_calls,
      avg_latency_ms: summary.avg_latency_ms,
    },
    byModel,
    byFeature,
    daily,
  };
}

/**
 * Get paginated usage logs with optional filters
 */
export function getLogs(params: {
  page: number;
  limit: number;
  feature?: string;
  model?: string;
  days?: number;
}): {
  logs: UsageLog[];
  total: number;
} {
  const database = getDb();
  const { page, limit, feature, model, days = 30 } = params;
  const offset = (page - 1) * limit;

  const dateThreshold = new Date();
  dateThreshold.setDate(dateThreshold.getDate() - days);
  const dateStr = dateThreshold.toISOString();

  // Build WHERE clause
  const conditions: string[] = ["created_at >= ?"];
  const values: any[] = [dateStr];

  if (feature) {
    conditions.push("feature = ?");
    values.push(feature);
  }

  if (model) {
    conditions.push("model = ?");
    values.push(model);
  }

  const whereClause = conditions.join(" AND ");

  // Get total count
  const countStmt = database.prepare(`
    SELECT COUNT(*) as count
    FROM usage_logs
    WHERE ${whereClause}
  `);
  const { count } = countStmt.get(...values) as { count: number };

  // Get paginated logs
  const logsStmt = database.prepare(`
    SELECT *
    FROM usage_logs
    WHERE ${whereClause}
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `);
  const logs = logsStmt.all(...values, limit, offset) as UsageLog[];

  return {
    logs,
    total: count,
  };
}

/**
 * Get all logs for export (with date filter)
 */
export function getAllLogsForExport(days: number = 30): UsageLog[] {
  const database = getDb();
  const dateThreshold = new Date();
  dateThreshold.setDate(dateThreshold.getDate() - days);
  const dateStr = dateThreshold.toISOString();

  const stmt = database.prepare(`
    SELECT *
    FROM usage_logs
    WHERE created_at >= ?
    ORDER BY created_at DESC
  `);

  return stmt.all(dateStr) as UsageLog[];
}

/**
 * Get today's total spend
 */
export function getTodaySpend(): number {
  const database = getDb();
  const today = new Date().toISOString().split("T")[0];

  const stmt = database.prepare(`
    SELECT COALESCE(SUM(cost_usd), 0) as spend
    FROM usage_logs
    WHERE DATE(created_at) = ?
  `);

  const result = stmt.get(today) as { spend: number };
  return result.spend;
}

/**
 * Close the database connection
 * Should be called when shutting down the application
 */
export function closeDb(): void {
  if (db) {
    db.close();
    db = null;
    console.log("[LLM Cost Tracker] Database connection closed");
  }
}

// Made with Bob
