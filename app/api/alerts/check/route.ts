import { NextRequest, NextResponse } from "next/server";
import { getTodaySpend } from "@/lib/ai-tracker/db";
import { AlertCheckRequest, AlertCheckResponse, AlertWebhookPayload } from "@/lib/ai-tracker/types";

export async function POST(request: NextRequest) {
  try {
    const body: AlertCheckRequest = await request.json();
    const { threshold_usd, webhook_url } = body;

    if (!threshold_usd || !webhook_url) {
      return NextResponse.json(
        { error: "threshold_usd and webhook_url are required" },
        { status: 400 }
      );
    }

    const spend = getTodaySpend();
    const triggered = spend > threshold_usd;

    if (triggered) {
      // Send webhook notification
      const payload: AlertWebhookPayload = {
        alert: "daily_budget_exceeded",
        spend,
        threshold: threshold_usd,
        date: new Date().toISOString().split("T")[0],
      };

      try {
        await fetch(webhook_url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });
        console.log(`[Alert] Webhook sent to ${webhook_url}. Spend: $${spend.toFixed(4)}, Threshold: $${threshold_usd}`);
      } catch (webhookError) {
        console.error("[Alert] Failed to send webhook:", webhookError);
      }
    }

    const response: AlertCheckResponse = {
      triggered,
      spend,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("[API] Error checking alerts:", error);
    return NextResponse.json(
      { error: "Failed to check alerts" },
      { status: 500 }
    );
  }
}

// Made with Bob
