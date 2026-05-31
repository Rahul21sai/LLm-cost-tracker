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

export default function DashboardPage() {
  const [days, setDays] = useState(30);
  const [summary, setSummary] = useState<SummaryResponse | null>(null);
  const [logs, setLogs] = useState<LogsResponse | null>(null);
  const [logsPage, setLogsPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [budgetThreshold, setBudgetThreshold] = useState(0);
  const [showAlert, setShowAlert] = useState(false);

  const fetchSummary = useCallback(async () => {
    try {
      const response = await fetch(`/api/dashboard/summary?days=${days}`);
      const data = await response.json();
      setSummary(data);

      // Check if budget threshold is exceeded
      if (budgetThreshold > 0 && data.summary.total_cost > budgetThreshold) {
        setShowAlert(true);
      }
    } catch (error) {
      console.error("Failed to fetch summary:", error);
    }
  }, [days, budgetThreshold]);

  const fetchLogs = useCallback(async () => {
    try {
      const response = await fetch(
        `/api/dashboard/logs?page=${logsPage}&limit=50&days=${days}`
      );
      const data = await response.json();
      setLogs(data);
    } catch (error) {
      console.error("Failed to fetch logs:", error);
    }
  }, [logsPage, days]);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchSummary(), fetchLogs()]);
      setLoading(false);
    };
    loadData();
  }, [fetchSummary, fetchLogs]);

  const handleExport = () => {
    window.open(`/api/dashboard/export?days=${days}`, "_blank");
  };

  const formatNumber = (num: number): string => {
    if (num >= 1_000_000) {
      return `${(num / 1_000_000).toFixed(2)}M`;
    } else if (num >= 1_000) {
      return `${(num / 1_000).toFixed(1)}K`;
    }
    return num.toLocaleString();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded w-1/4"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-32 bg-gray-200 dark:bg-gray-800 rounded"></div>
              ))}
            </div>
            <div className="h-96 bg-gray-200 dark:bg-gray-800 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!summary || !logs) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Failed to load dashboard
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Please refresh the page to try again.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                LLM Cost Tracker
              </h1>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                Monitor and analyze your LLM API usage across providers
              </p>
            </div>
            <div>
              <select
                value={days}
                onChange={(e) => setDays(parseInt(e.target.value))}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value={7}>Last 7 days</option>
                <option value={30}>Last 30 days</option>
                <option value={90}>Last 90 days</option>
              </select>
            </div>
          </div>
        </div>

        {/* Alert Banner */}
        {showAlert && budgetThreshold > 0 && (
          <AlertBanner
            spend={summary.summary.total_cost}
            threshold={budgetThreshold}
            onDismiss={() => setShowAlert(false)}
          />
        )}

        {/* Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Total Spend"
            value={`$${summary.summary.total_cost.toFixed(2)}`}
            subtitle={`${summary.summary.total_calls.toLocaleString()} API calls`}
          />
          <MetricCard
            title="API Calls"
            value={summary.summary.total_calls.toLocaleString()}
            subtitle={`${(summary.summary.total_calls / days).toFixed(0)}/day avg`}
          />
          <MetricCard
            title="Total Tokens"
            value={formatNumber(
              summary.summary.total_input_tokens + summary.summary.total_output_tokens
            )}
            subtitle={`${formatNumber(summary.summary.total_input_tokens)} in / ${formatNumber(
              summary.summary.total_output_tokens
            )} out`}
          />
          <MetricCard
            title="Avg Latency"
            value={`${(summary.summary.avg_latency_ms / 1000).toFixed(1)}s`}
            subtitle="Per API call"
          />
        </div>

        {/* Daily Chart */}
        <div className="mb-8">
          <DailyChart data={summary.daily} />
        </div>

        {/* Model and Feature Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <ModelBreakdown data={summary.byModel} />
          <FeatureBreakdown data={summary.byFeature} />
        </div>

        {/* Budget Settings */}
        <div className="mb-8">
          <BudgetSettings onThresholdChange={setBudgetThreshold} />
        </div>

        {/* Recent Logs Table */}
        <RecentLogsTable
          logs={logs.logs}
          total={logs.total}
          page={logs.page}
          totalPages={logs.totalPages}
          onPageChange={setLogsPage}
          onExport={handleExport}
        />
      </div>
    </div>
  );
}

// Made with Bob
