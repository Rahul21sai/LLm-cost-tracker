"use client";

import { useState, useEffect } from "react";

interface BudgetSettingsProps {
  onThresholdChange: (threshold: number) => void;
}

export default function BudgetSettings({ onThresholdChange }: BudgetSettingsProps) {
  const [threshold, setThreshold] = useState<string>("");
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    // Load threshold from localStorage
    const saved = localStorage.getItem("dailyBudgetThreshold");
    if (saved) {
      setThreshold(saved);
      onThresholdChange(parseFloat(saved));
    }
  }, [onThresholdChange]);

  const handleSave = () => {
    const value = parseFloat(threshold);
    if (!isNaN(value) && value > 0) {
      localStorage.setItem("dailyBudgetThreshold", threshold);
      onThresholdChange(value);
      setIsEditing(false);
    }
  };

  const handleClear = () => {
    localStorage.removeItem("dailyBudgetThreshold");
    setThreshold("");
    onThresholdChange(0);
    setIsEditing(false);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Budget Alert Settings
      </h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Daily Budget Threshold (USD)
          </label>
          {isEditing ? (
            <div className="flex gap-2">
              <input
                type="number"
                step="0.01"
                min="0"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                placeholder="e.g., 10.00"
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              <button
                onClick={handleSave}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
              >
                Save
              </button>
              <button
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold text-gray-900 dark:text-white">
                {threshold ? `$${parseFloat(threshold).toFixed(2)}` : "Not set"}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300"
                >
                  {threshold ? "Edit" : "Set Threshold"}
                </button>
                {threshold && (
                  <button
                    onClick={handleClear}
                    className="px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          You'll see a warning banner when today's spend exceeds this threshold.
        </p>
      </div>
    </div>
  );
}

// Made with Bob
