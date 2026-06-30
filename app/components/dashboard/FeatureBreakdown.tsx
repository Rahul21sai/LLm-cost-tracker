"use client";

interface FeatureBreakdownProps {
  data: Array<{
    feature: string;
    cost: number;
    calls: number;
  }>;
}

export default function FeatureBreakdown({ data }: FeatureBreakdownProps) {
  const maxCost = Math.max(...data.map((i) => i.cost), 0.0001);

  return (
    <div className="apple-card p-6">
      <h3 className="text-[15px] font-semibold tracking-tight text-[#1d1d1f] mb-6">
        Cost by Feature
      </h3>
      <div className="space-y-5">
        {data.length === 0 ? (
          <p className="text-[13px] text-[#86868b]">
            No feature data yet. Pass{" "}
            <code className="font-mono text-[11px] bg-gray-100 px-1 py-0.5 rounded">
              feature:
            </code>{" "}
            in your{" "}
            <code className="font-mono text-[11px] bg-gray-100 px-1 py-0.5 rounded">
              trackedChat()
            </code>{" "}
            calls.
          </p>
        ) : (
          data.map((item, i) => (
            <div key={i} className="space-y-1.5">
              <div className="flex items-center justify-between text-[13px]">
                <span className="font-medium text-[#1d1d1f]">{item.feature}</span>
                <div className="text-right">
                  <span className="font-semibold text-[#1d1d1f]">
                    ${item.cost.toFixed(4)}
                  </span>
                  <span className="ml-2 text-[11px] text-[#86868b]">
                    {item.calls.toLocaleString()} calls
                  </span>
                </div>
              </div>
              <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#0066cc]"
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
