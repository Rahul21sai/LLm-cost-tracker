"use client";

import { useState, useEffect, useCallback } from "react";
import MetricCard from "../components/dashboard/MetricCard";
import DailyChart from "../components/dashboard/DailyChart";
import ModelBreakdown from "../components/dashboard/ModelBreakdown";
import FeatureBreakdown from "../components/dashboard/FeatureBreakdown";
import RecentLogsTable from "../components/dashboard/RecentLogsTable";
import AlertBanner from "../components/dashboard/AlertBanner";
import BudgetSettings from "../components/dashboard/BudgetSettings";
import { SummaryResponse, LogsResponse } from "@/lib/ai-tracker/types";

function formatTokenCount(n: number): string {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

const NAV_LINKS = ["Overview", "Usage Metrics", "Cost Analysis", "API Keys"];

export default function DashboardPage() {
  const [days, setDays] = useState(30);
  const [summary, setSummary] = useState<SummaryResponse | null>(null);
  const [logs, setLogs] = useState<LogsResponse | null>(null);
  const [logsPage, setLogsPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [budgetThreshold, setBudgetThreshold] = useState(0);
  const [showAlert, setShowAlert] = useState(false);

  const fetchSummary = useCallback(async () => {
    const res = await fetch(`/api/dashboard/summary?days=${days}`);
    if (!res.ok) throw new Error("summary fetch failed");
    const data: SummaryResponse = await res.json();
    setSummary(data);
    return data;
  }, [days]);

  const fetchLogs = useCallback(async () => {
    const res = await fetch(`/api/dashboard/logs?page=${logsPage}&limit=50&days=${days}`);
    if (!res.ok) throw new Error("logs fetch failed");
    const data: LogsResponse = await res.json();
    setLogs(data);
  }, [logsPage, days]);

  useEffect(() => {
    setLoading(true);
    setError(false);
    Promise.all([fetchSummary(), fetchLogs()])
      .then(([summaryData]) => {
        if (budgetThreshold > 0 && summaryData.summary.total_cost > budgetThreshold) {
          setShowAlert(true);
        }
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [fetchSummary, fetchLogs, budgetThreshold]);

  const handleExport = () => window.open(`/api/dashboard/export?days=${days}`, "_blank");

  // ── Loading skeleton ──────────────────────────────────────────────────────
  if (loading) {
    return (
      <Shell days={days} setDays={setDays}>
        <div className="animate-pulse space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-28 bg-gray-100 rounded-xl" />
            ))}
          </div>
          <div className="h-64 bg-gray-100 rounded-xl" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="h-56 bg-gray-100 rounded-xl" />
            <div className="h-56 bg-gray-100 rounded-xl" />
          </div>
          <div className="h-80 bg-gray-100 rounded-xl" />
        </div>
      </Shell>
    );
  }

  // ── Error state ────────────────────────────────────────────────────────────
  if (error || !summary || !logs) {
    return (
      <Shell days={days} setDays={setDays}>
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <p className="text-[22px] font-semibold text-[#1d1d1f] mb-2">
            Could not load dashboard
          </p>
          <p className="text-[14px] text-[#86868b] mb-6">
            Make sure the Next.js server is running and <code>better-sqlite3</code> is installed.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 text-[14px] font-medium text-white bg-[#1d1d1f] rounded-xl hover:bg-black transition-colors"
          >
            Retry
          </button>
        </div>
      </Shell>
    );
  }

  const { total_cost, total_calls, total_input_tokens, total_output_tokens, avg_latency_ms } =
    summary.summary;
  const totalTokens = total_input_tokens + total_output_tokens;

  return (
    <Shell days={days} setDays={setDays}>
      {/* Budget alert */}
      {showAlert && budgetThreshold > 0 && (
        <AlertBanner
          spend={total_cost}
          threshold={budgetThreshold}
          onDismiss={() => setShowAlert(false)}
        />
      )}

      {/* Metric cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <MetricCard
          title="Total Spend"
          value={`$${total_cost.toFixed(2)}`}
          icon="💰"
          subtitle={`${total_calls.toLocaleString()} API calls`}
        />
        <MetricCard
          title="Total Calls"
          value={total_calls.toLocaleString()}
          icon="📡"
          subtitle={`~${(total_calls / days).toFixed(0)}/day`}
        />
        <MetricCard
          title="Total Tokens"
          value={formatTokenCount(totalTokens)}
          icon="🔢"
          subtitle={`${formatTokenCount(total_input_tokens)} in · ${formatTokenCount(total_output_tokens)} out`}
        />
        <MetricCard
          title="Avg Latency"
          value={avg_latency_ms > 0 ? `${(avg_latency_ms / 1000).toFixed(2)}s` : "—"}
          icon="⏱"
          subtitle="Per API call"
        />
      </div>

      {/* Daily chart */}
      <div className="mb-8">
        <DailyChart data={summary.daily} />
      </div>

      {/* Model + Feature breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
        <ModelBreakdown data={summary.byModel} />
        <FeatureBreakdown data={summary.byFeature} />
      </div>

      {/* Budget settings */}
      <div className="mb-8">
        <BudgetSettings onThresholdChange={setBudgetThreshold} />
      </div>

      {/* Logs table */}
      <RecentLogsTable
        logs={logs.logs}
        total={logs.total}
        page={logs.page}
        totalPages={logs.totalPages}
        onPageChange={setLogsPage}
        onExport={handleExport}
      />
    </Shell>
  );
}

// ── Layout shell (nav + sidebar + main) ──────────────────────────────────────

function Shell({
  children,
  days,
  setDays,
}: {
  children: React.ReactNode;
  days: number;
  setDays: (d: number) => void;
}) {
  return (
    <div className="min-h-screen bg-[#fbfbfd]">
      {/* Top nav */}
      <header className="fixed top-0 inset-x-0 z-50 glass-nav border-b border-black/5">
        <div className="flex items-center justify-between h-14 px-8 max-w-7xl mx-auto">
          <div className="flex items-center gap-10">
            <span className="text-[15px] font-semibold tracking-tight text-[#1d1d1f]">
              LLM Cost Tracker
            </span>
            <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium text-[#86868b]">
              <a href="#" className="text-[#1d1d1f]">Dashboard</a>
              {["Analytics", "Models", "Logs"].map((l) => (
                <a key={l} href="#" className="hover:text-[#1d1d1f] transition-colors">{l}</a>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            {/* Date range selector */}
            <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
              {([7, 30, 90] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => setDays(d)}
                  className={`px-3 py-1.5 rounded-md text-[12px] font-medium transition-all ${
                    days === d
                      ? "bg-white text-[#1d1d1f] shadow-sm"
                      : "text-[#86868b] hover:text-[#1d1d1f]"
                  }`}
                >
                  {d}d
                </button>
              ))}
            </div>
            <button className="px-3 py-1.5 text-[13px] font-medium text-white bg-[#1d1d1f] hover:bg-black rounded-lg transition-colors">
              + Alert
            </button>
          </div>
        </div>
      </header>

      {/* Sidebar */}
      <aside className="hidden xl:flex flex-col py-8 px-4 gap-1 h-screen w-56 fixed left-0 top-14 border-r border-black/5 bg-transparent">
        <div className="mb-6 px-2">
          <p className="text-[11px] text-[#86868b] font-semibold uppercase tracking-widest mb-0.5">
            Cost Tracker
          </p>
          <p className="text-[13px] font-medium text-[#1d1d1f]">All Providers</p>
        </div>
        <nav className="flex flex-col gap-0.5">
          {[
            { label: "Overview", icon: "⊞", active: true },
            { label: "Usage Metrics", icon: "📈", active: false },
            { label: "Cost Analysis", icon: "💸", active: false },
            { label: "API Keys", icon: "🔑", active: false },
          ].map(({ label, icon, active }) => (
            <a
              key={label}
              href="#"
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                active
                  ? "bg-gray-200/60 text-[#1d1d1f]"
                  : "text-[#86868b] hover:bg-gray-100 hover:text-[#1d1d1f]"
              }`}
            >
              <span className="text-[14px]">{icon}</span>
              {label}
            </a>
          ))}
        </nav>
        <div className="mt-auto pt-4 border-t border-black/5">
          <a
            href="#"
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium text-[#86868b] hover:bg-gray-100 hover:text-[#1d1d1f] transition-colors"
          >
            <span className="text-[14px]">❓</span> Help
          </a>
        </div>
      </aside>

      {/* Main */}
      <main className="pt-20 pb-20 px-6 md:px-8 max-w-7xl mx-auto xl:pl-64">
        {/* Page header */}
        <div className="mb-8">
          <h1 className="text-[28px] font-semibold tracking-tight text-[#1d1d1f] mb-1">
            Financial Dashboard
          </h1>
          <p className="text-[14px] text-[#86868b]">
            Real-time spend and performance across all LLM providers.
          </p>
        </div>
        {children}
      </main>
    </div>
  );
}

// Made with Bob
