import { NextRequest, NextResponse } from "next/server";
import { getSummary } from "@/lib/ai-tracker/db";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const days = parseInt(searchParams.get("days") || "30", 10);

    const data = getSummary(days);

    return NextResponse.json(data);
  } catch (error) {
    console.error("[API] Error fetching summary:", error);
    return NextResponse.json(
      { error: "Failed to fetch summary" },
      { status: 500 }
    );
  }
}

// Made with Bob
