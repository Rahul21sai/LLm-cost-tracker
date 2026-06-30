"use client";

import { useState, useEffect } from "react";

interface BudgetSettingsProps {
  onThresholdChange: (threshold: number) => void;
}

const STORAGE_KEY = "llm_tracker_daily_budget";

export default function BudgetSettings({ onThresholdChange }: BudgetSettingsProps) {
  const [threshold, setThreshold] = useState<string>("");
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setThreshold(saved);
        onThresholdChange(parseFloat(saved));
      }
    } catch {
      // localStorage not available in SSR
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = () => {
    const value = parseFloat(threshold);
    if (!isNaN(value) && value > 0) {
      localStorage.setItem(STORAGE_KEY, String(value));
      onThresholdChange(value);
      setIsEditing(false);
    }
  };

  const handleClear = () => {
    localStorage.removeItem(STORAGE_KEY);
    setThreshold("");
    onThresholdChange(0);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSave();
    if (e.key === "Escape") setIsEditing(false);
  };

  return (
    <div className="apple-card p-6">
      <h3 className="text-[15px] font-semibold tracking-tight text-[#1d1d1f] mb-1">
        Daily Budget Alert
      </h3>
      <p className="text-[13px] text-[#86868b] mb-4">
        A warning banner will appear when your period's total spend exceeds this threshold.
      </p>

      {isEditing ? (
        <div className="flex gap-2">
          <input
            type="number"
            step="0.01"
            min="0"
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g. 10.00"
            autoFocus
            className="flex-1 px-3 py-2 border border-gray-200 rounded-lg bg-white text-[14px] text-[#1d1d1f] focus:outline-none focus:ring-2 focus:ring-[#0066cc]/30 focus:border-[#0066cc] transition-colors"
          />
          <button
            onClick={handleSave}
            className="px-4 py-2 text-[13px] font-medium text-white bg-[#1d1d1f] hover:bg-black rounded-lg transition-colors"
          >
            Save
          </button>
          <button
            onClick={() => setIsEditing(false)}
            className="px-4 py-2 text-[13px] font-medium text-[#1d1d1f] bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            Cancel
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <span className="text-[22px] font-semibold tracking-tight text-[#1d1d1f]">
            {threshold ? `$${parseFloat(threshold).toFixed(2)}` : "Not set"}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setIsEditing(true)}
              className="px-3 py-1.5 text-[13px] font-medium text-[#0066cc] hover:text-[#004499] transition-colors"
            >
              {threshold ? "Edit" : "Set threshold"}
            </button>
            {threshold && (
              <button
                onClick={handleClear}
                className="px-3 py-1.5 text-[13px] font-medium text-red-500 hover:text-red-700 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Made with Bob
