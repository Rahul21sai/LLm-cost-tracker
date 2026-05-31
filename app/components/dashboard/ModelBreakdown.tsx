"use client";

interface ModelBreakdownProps {
  data: Array<{
    model: string;
    provider: string;
    cost: number;
    calls: number;
  }>;
}

const providerColors: Record<string, string> = {
  anthropic: "bg-purple-500",
  openai: "bg-teal-500",
  gemini: "bg-amber-500",
};

const providerTextColors: Record<string, string> = {
  anthropic: "text-purple-700 bg-purple-100 dark:text-purple-300 dark:bg-purple-900",
  openai: "text-teal-700 bg-teal-100 dark:text-teal-300 dark:bg-teal-900",
  gemini: "text-amber-700 bg-amber-100 dark:text-amber-300 dark:bg-amber-900",
};

export default function ModelBreakdown({ data }: ModelBreakdownProps) {
  const maxCost = Math.max(...data.map((item) => item.cost), 0.01);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Cost by Model
      </h3>
      <div className="space-y-4">
        {data.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            No data available
          </p>
        ) : (
          data.map((item, index) => (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {item.model}
                  </span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      providerTextColors[item.provider] || "text-gray-700 bg-gray-100"
                    }`}
                  >
                    {item.provider}
                  </span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold text-gray-900 dark:text-white">
                    ${item.cost.toFixed(4)}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {item.calls.toLocaleString()} calls
                  </div>
                </div>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    providerColors[item.provider] || "bg-gray-500"
                  }`}
                  style={{ width: `${(item.cost / maxCost) * 100}%` }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// Made with Bob
