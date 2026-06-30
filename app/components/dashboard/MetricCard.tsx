"use client";

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: string; // emoji or single character
  trend?: {
    value: number;
    isPositive: boolean;
    label?: string;
  };
}

export default function MetricCard({ title, value, subtitle, icon, trend }: MetricCardProps) {
  return (
    <div className="apple-card p-6 group cursor-default select-none">
      <div className="flex items-start justify-between mb-3">
        <p className="text-[13px] font-medium text-[#86868b] tracking-tight">{title}</p>
        {icon && (
          <span className="text-[18px] opacity-40 group-hover:opacity-80 transition-opacity">
            {icon}
          </span>
        )}
      </div>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="text-[28px] font-semibold tracking-tight text-[#1d1d1f] leading-none">
          {value}
        </span>
      </div>
      {trend && (
        <p
          className={`mt-2 text-[12px] font-medium flex items-center gap-1 ${
            trend.isPositive ? "text-emerald-600" : "text-red-500"
          }`}
        >
          <span>{trend.isPositive ? "↑" : "↓"}</span>
          <span>{Math.abs(trend.value).toFixed(1)}%</span>
          {trend.label && <span className="text-[#86868b] font-normal">{trend.label}</span>}
        </p>
      )}
      {subtitle && !trend && (
        <p className="mt-2 text-[12px] text-[#86868b]">{subtitle}</p>
      )}
    </div>
  );
}

// Made with Bob
