import cron from "node-cron";

/**
 * Setup script for daily budget alert checks
 * This script runs a cron job that checks if daily spending exceeds the threshold
 * and sends a webhook notification if configured
 */

const DAILY_BUDGET_THRESHOLD = parseFloat(process.env.DAILY_BUDGET_THRESHOLD || "0");
const ALERT_WEBHOOK_URL = process.env.ALERT_WEBHOOK_URL || "";

async function checkDailyBudget() {
  if (!DAILY_BUDGET_THRESHOLD || !ALERT_WEBHOOK_URL) {
    console.log("[Cron] Daily budget check skipped - threshold or webhook URL not configured");
    return;
  }

  try {
    const response = await fetch("http://localhost:3000/api/alerts/check", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        threshold_usd: DAILY_BUDGET_THRESHOLD,
        webhook_url: ALERT_WEBHOOK_URL,
      }),
    });

    const data = await response.json();
    
    if (data.triggered) {
      console.log(`[Cron] Budget alert triggered! Spend: $${data.spend.toFixed(4)}`);
    } else {
      console.log(`[Cron] Budget check passed. Spend: $${data.spend.toFixed(4)}`);
    }
  } catch (error) {
    console.error("[Cron] Failed to check daily budget:", error);
  }
}

// Run every day at 11:59 PM
cron.schedule("59 23 * * *", () => {
  console.log("[Cron] Running daily budget check...");
  checkDailyBudget();
});

// Also run at startup for testing
console.log("[Cron] Daily budget alert cron job initialized");
console.log("[Cron] Will check budget daily at 11:59 PM");

// Keep the process running
process.on("SIGINT", () => {
  console.log("[Cron] Shutting down...");
  process.exit(0);
});

// Made with Bob
