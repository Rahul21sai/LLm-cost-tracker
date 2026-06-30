"use client";

import { useState } from "react";
import { UsageLog } from "@/lib/ai-tracker/types";

interface RecentLogsTableProps {
  logs: UsageLog[];
  total: number;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onExport: () => void;
}

const providerDot: Record<string, string> = {
  anthropic: "bg-purple-500",
  openai:    "bg-teal-500",
  gemini:    "bg-amber-500",
};

function formatTokens(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

function formatTs(ts: string): string {
  const d = new Date(ts);
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function RecentLogsTable({
  logs,
  total,
  page,
  totalPages,
  onPageChange,
  onExport,
}: RecentLogsTableProps) {
  const [search, setSearch] = useState("");

  const visible = search.trim()
    ? logs.filter(
        (l) =>
          l.model.toLowerCase().includes(search.toLowerCase()) ||
          (l.feature ?? "").toLowerCase().includes(search.toLowerCase()) ||
          (l.user_id ?? "").toLowerCase().includes(search.toLowerCase())
      )
    : logs;

  return (
    <div className="apple-card overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h3 className="text-[15px] font-semibold tracking-tight text-[#1d1d1f]">
          Recent API Calls
        </h3>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#86868b]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"
              />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter logs…"
              className="pl-9 pr-4 py-1.5 border border-gray-200 rounded-lg bg-gray-50 text-[13px] text-[#1d1d1f] placeholder-[#86868b] focus:outline-none focus:ring-2 focus:ring-[#0066cc]/30 focus:border-[#0066cc] transition-colors w-56"
            />
          </div>
          <button
            onClick={onExport}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-[#1d1d1f] bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            Export CSV
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-[13px]">
          <thead className="bg-gray-50/70 text-left">
            <tr>
              <th className="px-6 py-3 font-medium text-[#86868b] whitespace-nowrap">Model</th>
              <th className="px-6 py-3 font-medium text-[#86868b] whitespace-nowrap">Feature</th>
              <th className="px-6 py-3 font-medium text-[#86868b] text-right whitespace-nowrap">Input</th>
              <th className="px-6 py-3 font-medium text-[#86868b] text-right whitespace-nowrap">Output</th>
              <th className="px-6 py-3 font-medium text-[#86868b] text-right whitespace-nowrap">Cost</th>
              <th className="px-6 py-3 font-medium text-[#86868b] text-right whitespace-nowrap">Latency</th>
              <th className="px-6 py-3 font-medium text-[#86868b] text-right whitespace-nowrap">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {visible.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-10 text-center text-[#86868b]">
                  {search ? "No logs match your filter." : "No API calls recorded yet."}
                </td>
              </tr>
            ) : (
              visible.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="px-6 py-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full flex-shrink-0 ${
                          providerDot[log.provider] ?? "bg-gray-400"
                        }`}
                      />
                      <span className="font-medium text-[#1d1d1f]">{log.model}</span>
                    </div>
                  </td>
                  <td className="px-6 py-3.5 whitespace-nowrap">
                    {log.feature ? (
                      <span className="px-2 py-0.5 bg-gray-100 text-[#1d1d1f] rounded text-[11px] font-medium">
                        {log.feature}
                      </span>
                    ) : (
                      <span className="text-[#86868b]">—</span>
                    )}
                  </td>
                  <td className="px-6 py-3.5 text-right font-mono text-[12px] text-[#1d1d1f]">
                    {formatTokens(log.input_tokens)}
                  </td>
                  <td className="px-6 py-3.5 text-right font-mono text-[12px] text-[#1d1d1f]">
                    {formatTokens(log.output_tokens)}
                  </td>
                  <td className="px-6 py-3.5 text-right font-medium text-[#1d1d1f]">
                    ${log.cost_usd.toFixed(4)}
                  </td>
                  <td className="px-6 py-3.5 text-right text-[#86868b]">
                    {log.latency_ms ? `${(log.latency_ms / 1000).toFixed(2)}s` : "—"}
                  </td>
                  <td className="px-6 py-3.5 text-right text-[#86868b]">
                    {formatTs(log.created_at)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between text-[13px]">
        <span className="text-[#86868b]">
          {total.toLocaleString()} total calls
          {totalPages > 1 && ` · page ${page} of ${totalPages}`}
        </span>
        {totalPages > 1 && (
          <div className="flex items-center gap-1">
            <button
              onClick={() => onPageChange(page - 1)}
              disabled={page === 1}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-[#1d1d1f] hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <span className="px-3 py-1 rounded-lg bg-[#1d1d1f] text-white font-medium text-[13px]">
              {page}
            </span>
            <button
              onClick={() => onPageChange(page + 1)}
              disabled={page === totalPages}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-[#1d1d1f] hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// Made with Bob
