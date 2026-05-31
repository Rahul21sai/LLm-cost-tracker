"use client";

interface FeatureBreakdownProps {
  data: Array<{
    feature: string;
    cost: number;
    calls: number;
  }>;
}

export default function FeatureBreakdown({ data }: FeatureBreakdownProps) {
  const maxCost = Math.max(...data.map((item) => item.cost), 0.01);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Cost by Feature
      </h3>
      <div className="space-y-4">
        {data.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            No feature data available. Add feature tags to your API calls to see breakdown.
          </p>
        ) : (
          data.map((item, index) => (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {item.feature}
                </span>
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
                  className="h-2 rounded-full bg-indigo-500"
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
