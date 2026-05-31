import { NextRequest, NextResponse } from "next/server";
import { getAllLogsForExport } from "@/lib/ai-tracker/db";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const days = parseInt(searchParams.get("days") || "30", 10);

    const logs = getAllLogsForExport(days);

    // Generate CSV content
    const headers = [
      "id",
      "provider",
      "model",
      "feature",
      "user_id",
      "tags",
      "input_tokens",
      "output_tokens",
      "cost_usd",
      "latency_ms",
      "created_at",
    ];

    const csvRows = [headers.join(",")];

    for (const log of logs) {
      const row = [
        log.id,
        log.provider,
        log.model,
        log.feature || "",
        log.user_id || "",
        log.tags || "",
        log.input_tokens,
        log.output_tokens,
        log.cost_usd,
        log.latency_ms || "",
        log.created_at,
      ];
      csvRows.push(row.map((field) => `"${field}"`).join(","));
    }

    const csvContent = csvRows.join("\n");

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="llm-usage-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error("[API] Error exporting logs:", error);
    return NextResponse.json(
      { error: "Failed to export logs" },
      { status: 500 }
    );
  }
}

// Made with Bob
