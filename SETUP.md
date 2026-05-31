# LLM Cost Tracker - Setup Guide

Complete setup instructions for the LLM Cost Tracker SDK and Dashboard.

## Prerequisites

- Node.js 18+ 
- npm or yarn
- API keys for LLM providers (Anthropic, OpenAI, and/or Google)

## Installation Steps

### 1. Install Dependencies

```bash
npm install
```

This installs:
- Next.js 14 (framework)
- React 18 (UI)
- better-sqlite3 (database)
- Anthropic, OpenAI, Google AI SDKs
- Recharts (charts)
- Tailwind CSS (styling)
- TypeScript (type safety)

### 2. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and add your API keys:

```env
# Required: Add keys for the providers you want to use
ANTHROPIC_API_KEY=sk-ant-xxxxx
OPENAI_API_KEY=sk-xxxxx
GOOGLE_AI_API_KEY=xxxxx

# Optional: For Postgres instead of SQLite
# DATABASE_URL=postgresql://user:password@localhost:5432/llm_tracker

# Optional: For webhook alerts
ALERT_WEBHOOK_URL=https://your-webhook-endpoint.com/alerts
DAILY_BUDGET_THRESHOLD=10.00
```

**Note:** You only need to set keys for the providers you plan to use.

### 3. Start the Development Server

```bash
npm run dev
```

The dashboard will be available at: http://localhost:3000/dashboard

### 4. Verify Installation

1. Open http://localhost:3000/dashboard in your browser
2. You should see the dashboard (empty initially)
3. The SQLite database file `llm-tracker.db` will be created automatically

## Using the SDK Wrapper

### Basic Usage

Import and use the tracked functions in your application:

```typescript
import { trackedAnthropic } from "@/lib/ai-tracker";

async function myFunction() {
  const response = await trackedAnthropic(
    {
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: [
        { role: "user", content: "Hello, Claude!" }
      ],
    },
    {
      feature: "greeting",
      userId: "user-123",
      tags: ["test", "demo"],
    }
  );
  
  console.log(response.content);
}
```

### Provider-Specific Examples

#### Anthropic

```typescript
import { trackedAnthropic } from "@/lib/ai-tracker";

const response = await trackedAnthropic(
  {
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    messages: [{ role: "user", content: "Explain quantum computing" }],
  },
  { feature: "education", userId: "student-456" }
);
```

#### OpenAI

```typescript
import { trackedOpenAI } from "@/lib/ai-tracker";

const response = await trackedOpenAI(
  {
    model: "gpt-4o",
    messages: [{ role: "user", content: "Write a haiku about coding" }],
  },
  { feature: "creative-writing" }
);
```

#### Google Gemini

```typescript
import { trackedGemini } from "@/lib/ai-tracker";

const response = await trackedGemini(
  {
    model: "gemini-1.5-pro",
    prompt: "Summarize the latest AI trends",
  },
  { feature: "research-summary" }
);
```

### Generic Wrapper

```typescript
import { trackedChat } from "@/lib/ai-tracker";

// Dynamically choose provider
const provider = "anthropic"; // or "openai" or "gemini"

const response = await trackedChat(
  provider,
  { model: "claude-sonnet-4-6", messages: [...] },
  { feature: "dynamic-routing" }
);
```

## Database Setup

### SQLite (Default)

No additional setup required. The database file `llm-tracker.db` is created automatically in the project root.

**Location:** `./llm-tracker.db`

**Backup:** Simply copy the `.db` file to back up your data.

### Postgres (Optional)

To use Postgres instead of SQLite:

#### 1. Install Postgres Client

```bash
npm install pg
npm install --save-dev @types/pg
```

#### 2. Create Database

```sql
CREATE DATABASE llm_tracker;
```

#### 3. Update Environment Variable

```env
DATABASE_URL=postgresql://username:password@localhost:5432/llm_tracker
```

#### 4. Modify `lib/ai-tracker/db.ts`

Replace the entire file with the Postgres implementation (see README.md for full code).

Key changes:
- Import `pg` instead of `better-sqlite3`
- Use `Pool` instead of `Database`
- Change all `.prepare().run()` to `await pool.query()`
- Update SQL syntax (e.g., `SERIAL` instead of `AUTOINCREMENT`)

## Setting Up Budget Alerts

### Option 1: Local Cron Job

For development or self-hosted deployments:

#### 1. Configure Environment

```env
DAILY_BUDGET_THRESHOLD=10.00
ALERT_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
```

#### 2. Run Cron Script

```bash
npx tsx scripts/setup-cron.ts
```

This runs a cron job that checks daily at 11:59 PM.

#### 3. Keep Running (Production)

Use a process manager like PM2:

```bash
npm install -g pm2
pm2 start scripts/setup-cron.ts --name llm-cron
pm2 save
pm2 startup
```

### Option 2: Vercel Cron (Recommended for Vercel)

#### 1. Create `vercel.json`

```json
{
  "crons": [
    {
      "path": "/api/cron/daily-check",
      "schedule": "59 23 * * *"
    }
  ]
}
```

#### 2. Create Cron Route

Create `app/api/cron/daily-check/route.ts`:

```typescript
import { NextResponse } from "next/server";
import { getTodaySpend } from "@/lib/ai-tracker/db";

export async function GET(request: Request) {
  // Verify cron secret (optional but recommended)
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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

#### 3. Set Environment Variables in Vercel

- `DAILY_BUDGET_THRESHOLD`
- `ALERT_WEBHOOK_URL`
- `CRON_SECRET` (optional, for security)

### Webhook Payload Format

When the budget is exceeded, the webhook receives:

```json
{
  "alert": "daily_budget_exceeded",
  "spend": 12.5432,
  "threshold": 10.00,
  "date": "2024-01-15"
}
```

### Slack Webhook Example

1. Create a Slack Incoming Webhook
2. Use the webhook URL as `ALERT_WEBHOOK_URL`
3. Slack will receive formatted messages automatically

## Deployment

### Vercel (Recommended)

#### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/llm-cost-tracker.git
git push -u origin main
```

#### 2. Import in Vercel

1. Go to https://vercel.com
2. Click "New Project"
3. Import your GitHub repository
4. Add environment variables:
   - `ANTHROPIC_API_KEY`
   - `OPENAI_API_KEY`
   - `GOOGLE_AI_API_KEY`
   - `DATABASE_URL` (if using Postgres)
   - `ALERT_WEBHOOK_URL` (optional)
   - `DAILY_BUDGET_THRESHOLD` (optional)

#### 3. Deploy

Vercel will automatically build and deploy your application.

**Note:** For production with Vercel, you must use Postgres (not SQLite) because Vercel's filesystem is read-only.

### Self-Hosted

#### 1. Build

```bash
npm run build
```

#### 2. Start

```bash
npm start
```

The application runs on port 3000 by default.

#### 3. Use a Process Manager

```bash
npm install -g pm2
pm2 start npm --name "llm-tracker" -- start
pm2 save
pm2 startup
```

#### 4. Reverse Proxy (Optional)

Use Nginx or Caddy to proxy requests:

**Nginx example:**

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Troubleshooting

### Database Issues

**Error: "Cannot open database"**
- Ensure the project directory is writable
- Check file permissions on `llm-tracker.db`

**Error: "Database is locked"**
- SQLite doesn't handle high concurrency well
- Consider switching to Postgres for production

### API Key Issues

**Error: "API key not set"**
- Verify `.env` file exists and contains the correct keys
- Restart the development server after changing `.env`

### TypeScript Errors

**Error: "Cannot find module"**
- Run `npm install` to ensure all dependencies are installed
- Delete `node_modules` and `.next`, then reinstall:
  ```bash
  rm -rf node_modules .next
  npm install
  ```

### Dashboard Not Loading

**Blank dashboard:**
- Check browser console for errors
- Verify API routes are accessible: http://localhost:3000/api/dashboard/summary
- Ensure database is initialized (check for `llm-tracker.db` file)

### Pricing Not Accurate

**Costs seem wrong:**
- Verify model names match exactly (case-sensitive)
- Check `lib/ai-tracker/pricing.ts` for current rates
- Add custom pricing for new models

## Next Steps

1. **Test the wrapper** - Make a few API calls and verify they appear in the dashboard
2. **Set up alerts** - Configure budget thresholds and webhooks
3. **Customize pricing** - Update `lib/ai-tracker/pricing.ts` with your negotiated rates
4. **Add features** - Tag your API calls with feature names for better tracking
5. **Export data** - Use the CSV export for deeper analysis

## Support

- **Documentation:** See README.md for detailed API documentation
- **Issues:** Open a GitHub issue for bugs or feature requests
- **Examples:** Check the `examples/` directory for usage patterns

## Security Notes

- Never commit `.env` file to version control
- Use environment variables for all sensitive data
- Rotate API keys regularly
- Set up proper authentication for production deployments
- Use HTTPS in production
- Consider rate limiting for API routes

## Performance Tips

- SQLite is fine for < 10,000 calls/day
- Use Postgres for higher volumes
- Add database indexes for custom queries
- Consider archiving old data periodically
- Use CDN for static assets in production

## License

MIT - See LICENSE file for details