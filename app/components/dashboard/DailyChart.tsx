"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  TooltipProps,
} from "recharts";

interface DailyChartProps {
  data: Array<{
    day: string;
    cost: number;
    calls: number;
  }>;
}

function CustomTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1d1d1f] text-white rounded-xl px-4 py-3 text-[13px] shadow-xl">
      <p className="font-semibold mb-1">{label}</p>
      <p className="text-[#86868b]">
        Cost:{" "}
        <span className="text-white font-medium">
          ${(payload[0]?.value as number)?.toFixed(4)}
        </span>
      </p>
      {payload[1] && (
        <p className="text-[#86868b]">
          Calls:{" "}
          <span className="text-white font-medium">
            {(payload[1]?.value as number)?.toLocaleString()}
          </span>
        </p>
      )}
    </div>
  );
}

export default function DailyChart({ data }: DailyChartProps) {
  // Fix off-by-one timezone issue: treat the "YYYY-MM-DD" string as local midnight
  const formattedData = data.map((item) => {
    const [y, m, d] = item.day.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    return {
      ...item,
      day: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      cost: parseFloat(item.cost.toFixed(6)),
    };
  });

  return (
    <div className="apple-card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-[15px] font-semibold tracking-tight text-[#1d1d1f]">Daily Spend</h3>
        <div className="flex items-center gap-4 text-[12px] text-[#86868b] font-medium">
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#0066cc]" />
            Cost
          </span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={formattedData} barCategoryGap="30%">
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
          <XAxis
            dataKey="day"
            stroke="#86868b"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#86868b" }}
          />
          <YAxis
            stroke="#86868b"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#86868b" }}
            tickFormatter={(v) => `$${v < 0.01 ? v.toFixed(4) : v.toFixed(2)}`}
            width={60}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(0,0,0,0.03)" }} />
          <Bar dataKey="cost" fill="#0066cc" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// Made with Bob
