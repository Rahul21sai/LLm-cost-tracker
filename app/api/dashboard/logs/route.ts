import { NextRequest, NextResponse } from "next/server";
import { getLogs } from "@/lib/ai-tracker/db";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "50", 10);
    const feature = searchParams.get("feature") || undefined;
    const model = searchParams.get("model") || undefined;
    const days = parseInt(searchParams.get("days") || "30", 10);

    const { logs, total } = getLogs({
      page,
      limit,
      feature,
      model,
      days,
    });

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      logs,
      total,
      page,
      limit,
      totalPages,
    });
  } catch (error) {
    console.error("[API] Error fetching logs:", error);
    return NextResponse.json(
      { error: "Failed to fetch logs" },
      { status: 500 }
    );
  }
}

// Made with Bob
