# LLM Cost Tracker

A complete SDK wrapper and dashboard for tracking LLM API costs across Anthropic, OpenAI, and Google Gemini providers.

## Features

- 🔌 **Zero-config SDK wrapper** - Drop-in replacement for provider SDKs
- 📊 **Real-time dashboard** - Beautiful UI with charts and breakdowns
- 💰 **Cost tracking** - Automatic cost calculation per API call
- 🏷️ **Feature tagging** - Track costs by feature or user
- 📈 **Analytics** - Daily trends, model comparisons, and more
- 🚨 **Budget alerts** - Get notified when spending exceeds thresholds
- 📤 **CSV export** - Export usage data for analysis
- 🗄️ **Local SQLite** - No external database required (Postgres optional)

## Quick Start

### 1. Installation

```bash
npm install
```

### 2. Environment Setup

Copy `.env.example` to `.env` and add your API keys:

```bash
cp .env.example .env
```

Edit `.env`:

```env
ANTHROPIC_API_KEY=your_anthropic_key_here
OPENAI_API_KEY=your_openai_key_here
GOOGLE_AI_API_KEY=your_google_ai_key_here
```

### 3. Run the Dashboard

```bash
npm run dev
```

Visit http://localhost:3000/dashboard to see your cost tracking dashboard.

### 4. Use the SDK Wrapper

Replace your existing LLM SDK calls with the tracked versions:

#### Anthropic Example

```typescript
import { trackedAnthropic } from "@/lib/ai-tracker";

// Before:
// const response = await anthropic.messages.create({...});

// After:
const response = await trackedAnthropic(
  {
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    messages: [{ role: "user", content: "Hello!" }],
  },
  {
    feature: "chat-completion",
    userId: "user-123",
    tags: ["production", "customer-support"],
  }
);
```

#### OpenAI Example

```typescript
import { trackedOpenAI } from "@/lib/ai-tracker";

const response = await trackedOpenAI(
  {
    model: "gpt-4o",
    messages: [{ role: "user", content: "Hello!" }],
  },
  {
    feature: "code-generation",
    userId: "user-456",
  }
);
```

#### Gemini Example

```typescript
import { trackedGemini } from "@/lib/ai-tracker";

const response = await trackedGemini(
  {
    model: "gemini-1.5-pro",
    prompt: "Hello!",
  },
  {
    feature: "summarization",
  }
);
```

#### Generic Wrapper

```typescript
import { trackedChat } from "@/lib/ai-tracker";

// Works with any provider
const response = await trackedChat(
  "anthropic", // or "openai" or "gemini"
  { model: "claude-sonnet-4-6", messages: [...] },
  { feature: "my-feature" }
);
```

## Dashboard Features

### Metric Cards
- Total spend across all providers
- Total API calls with daily average
- Token usage (input/output breakdown)
- Average latency per call

### Daily Spend Chart
- Bar chart showing daily cost trends
- Hover for detailed breakdown

### Cost Breakdowns
- **By Model**: See which models cost the most
- **By Feature**: Track costs per feature tag
- Color-coded by provider (Purple=Anthropic, Teal=OpenAI, Amber=Google)

### Recent Logs Table
- Paginated view of all API calls
- Filter by model, feature, date range
- Export to CSV for external analysis

### Budget Alerts
- Set daily spending thresholds
- Visual warning banner when exceeded
- Stored in browser localStorage

## API Routes

### GET /api/dashboard/summary?days=30
Returns aggregated statistics:
- Total cost, calls, tokens, latency
- Breakdown by model and feature
- Daily cost trends

### GET /api/dashboard/logs?page=1&limit=50&days=30
Returns paginated usage logs with optional filters:
- `page`: Page number (default: 1)
- `limit`: Results per page (default: 50)
- `feature`: Filter by feature tag
- `model`: Filter by model name
- `days`: Date range (default: 30)

### GET /api/dashboard/export?days=30
Streams CSV export of all usage logs.

### POST /api/alerts/check
Check if daily spending exceeds threshold and send webhook:
```json
{
  "threshold_usd": 10.0,
  "webhook_url": "https://your-webhook.com/alerts"
}
```

## Database

### SQLite (Default)
The tracker uses SQLite by default, storing data in `llm-tracker.db` at the project root.

**Schema:**
```sql
CREATE TABLE usage_logs (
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
```

### Switching to Postgres

1. **Install Postgres client:**
```bash
npm install pg
npm install --save-dev @types/pg
```

2. **Update `lib/ai-tracker/db.ts`:**

Replace the SQLite implementation with:

```typescript
import { Pool } from "pg";

let pool: Pool | null = null;

export function getDb(): Pool {
  if (pool) return pool;
  
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL environment variable is required for Postgres");
  }
  
  pool = new Pool({ connectionString: databaseUrl });
  runMigrations(pool);
  return pool;
}

async function runMigrations(db: Pool): Promise<void> {
  await db.query(`
    CREATE TABLE IF NOT EXISTS usage_logs (
      id            SERIAL PRIMARY KEY,
      provider      TEXT NOT NULL,
      model         TEXT NOT NULL,
      feature       TEXT,
      user_id       TEXT,
      tags          TEXT,
      input_tokens  INTEGER NOT NULL DEFAULT 0,
      output_tokens INTEGER NOT NULL DEFAULT 0,
      cost_usd      NUMERIC(10, 6) NOT NULL DEFAULT 0,
      latency_ms    INTEGER,
      created_at    TIMESTAMP NOT NULL DEFAULT NOW()
    );
    
    CREATE INDEX IF NOT EXISTS idx_usage_created ON usage_logs(created_at);
    CREATE INDEX IF NOT EXISTS idx_usage_feature ON usage_logs(feature);
    CREATE INDEX IF NOT EXISTS idx_usage_model   ON usage_logs(model);
    CREATE INDEX IF NOT EXISTS idx_usage_user    ON usage_logs(user_id);
  `);
}

// Update all query methods to use async/await with pool.query()
```

3. **Set DATABASE_URL:**
```env
DATABASE_URL=postgresql://user:password@localhost:5432/llm_tracker
```

## Budget Alerts with Cron

### Option 1: Node-cron (Local)

Run the cron script:

```bash
# Set environment variables
export DAILY_BUDGET_THRESHOLD=10.00
export ALERT_WEBHOOK_URL=https://your-webhook.com/alerts

# Run the cron job
npx tsx scripts/setup-cron.ts
```

The script checks daily at 11:59 PM and sends a webhook if the threshold is exceeded.

### Option 2: Vercel Cron (Production)

Add to `vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/alerts/check",
      "schedule": "59 23 * * *"
    }
  ]
}
```

Create `app/api/cron/daily-check/route.ts`:

```typescript
import { NextResponse } from "next/server";
import { getTodaySpend } from "@/lib/ai-tracker/db";

export async function GET() {
  const threshold = parseFloat(process.env.DAILY_BUDGET_THRESHOLD || "0");
  const webhookUrl = process.env.ALERT_WEBHOOK_URL;
  
  if (!threshold || !webhookUrl) {
    return NextResponse.json({ skipped: true });
  }
  
  const spend = getTodaySpend();
  
  if (spend > threshold) {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        alert: "daily_budget_exceeded",
        spend,
        threshold,
        date: new Date().toISOString().split("T")[0],
      }),
    });
  }
  
  return NextResponse.json({ triggered: spend > threshold, spend });
}
```

## Pricing

Model pricing is defined in `lib/ai-tracker/pricing.ts`. Current rates (per 1M tokens):

**Anthropic:**
- Claude Opus 4: $15 input / $75 output
- Claude Sonnet 4: $3 input / $15 output
- Claude Haiku 4: $0.80 input / $4 output

**OpenAI:**
- GPT-4o: $2.50 input / $10 output
- GPT-4o-mini: $0.15 input / $0.60 output
- GPT-4 Turbo: $10 input / $30 output

**Google:**
- Gemini 1.5 Pro: $1.25 input / $5 output
- Gemini 1.5 Flash: $0.075 input / $0.30 output

To add new models, update the `PRICING` object in `lib/ai-tracker/pricing.ts`.

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── dashboard/
│   │   │   ├── summary/route.ts    # Summary statistics
│   │   │   ├── logs/route.ts       # Paginated logs
│   │   │   └── export/route.ts     # CSV export
│   │   └── alerts/
│   │       └── check/route.ts      # Budget alert check
│   ├── components/
│   │   └── dashboard/
│   │       ├── MetricCard.tsx
│   │       ├── DailyChart.tsx
│   │       ├── ModelBreakdown.tsx
│   │       ├── FeatureBreakdown.tsx
│   │       ├── RecentLogsTable.tsx
│   │       ├── AlertBanner.tsx
│   │       └── BudgetSettings.tsx
│   ├── dashboard/
│   │   ├── page.tsx               # Main dashboard
│   │   └── loading.tsx            # Loading skeleton
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                   # Redirects to /dashboard
├── lib/
│   └── ai-tracker/
│       ├── wrapper.ts             # SDK wrapper
│       ├── db.ts                  # Database layer
│       ├── pricing.ts             # Model pricing
│       ├── types.ts               # TypeScript types
│       └── index.ts               # Main exports
├── migrations/
│   └── 001_create_usage_logs.sql
├── scripts/
│   └── setup-cron.ts              # Cron job setup
└── package.json
```

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. For Postgres: Add DATABASE_URL
5. Deploy

### Self-hosted

```bash
npm run build
npm start
```

## License

MIT

## Contributing

Contributions welcome! Please open an issue or PR.

## Support

For issues or questions, please open a GitHub issue.