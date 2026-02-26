import type { ReactNode } from "react";

interface MetricCardProps {
  label: string;
  value: number;
  icon: ReactNode;
  colorClass?: string;
}

export function MetricCard({
  label,
  value,
  icon,
  colorClass = "text-indigo-600",
}: MetricCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4 shadow-sm">
      <div className={`p-3 rounded-lg bg-gray-50 ${colorClass}`}>{icon}</div>
      <div>
        <p className="text-sm text-gray-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  );
}
