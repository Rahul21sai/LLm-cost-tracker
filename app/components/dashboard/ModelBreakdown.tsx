"use client";

interface ModelBreakdownProps {
  data: Array<{
    model: string;
    provider: string;
    cost: number;
    calls: number;
  }>;
}

const providerDot: Record<string, string> = {
  anthropic: "bg-purple-500",
  openai:    "bg-teal-500",
  gemini:    "bg-amber-500",
};

const providerBadge: Record<string, string> = {
  anthropic: "text-purple-700 bg-purple-100",
  openai:    "text-teal-700 bg-teal-100",
  gemini:    "text-amber-700 bg-amber-100",
};

const providerBar: Record<string, string> = {
  anthropic: "bg-purple-500",
  openai:    "bg-teal-500",
  gemini:    "bg-amber-500",
};

export default function ModelBreakdown({ data }: ModelBreakdownProps) {
  const maxCost = Math.max(...data.map((i) => i.cost), 0.0001);

  return (
    <div className="apple-card p-6">
      <h3 className="text-[15px] font-semibold tracking-tight text-[#1d1d1f] mb-6">Cost by Model</h3>
      <div className="space-y-5">
        {data.length === 0 ? (
          <p className="text-[13px] text-[#86868b]">No data yet.</p>
        ) : (
          data.map((item, i) => (
            <div key={i} className="space-y-1.5">
              <div className="flex items-center justify-between text-[13px]">
                <span className="flex items-center gap-2 font-medium text-[#1d1d1f]">
                  <span
                    className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      providerDot[item.provider] ?? "bg-gray-400"
                    }`}
                  />
                  {item.model}
                  <span
                    className={`text-[11px] px-1.5 py-0.5 rounded font-medium ${
                      providerBadge[item.provider] ?? "text-gray-600 bg-gray-100"
                    }`}
                  >
                    {item.provider}
                  </span>
                </span>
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
                  className={`h-full rounded-full ${providerBar[item.provider] ?? "bg-gray-400"}`}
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
