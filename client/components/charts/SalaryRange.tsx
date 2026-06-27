import React from "react";

interface SalaryRangeProps {
  min: number;
  max: number;
  label: string;
  marketMin?: number;
  marketMax?: number;
}

const SalaryRange: React.FC<SalaryRangeProps> = ({ min, max, label, marketMin = 30000, marketMax = 250000 }) => {
  const formatSalary = (n: number) => `$${(n / 1000).toFixed(0)}K`;

  const leftPct = ((min - marketMin) / (marketMax - marketMin)) * 100;
  const widthPct = ((max - min) / (marketMax - marketMin)) * 100;

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-1">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>
        <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
          {formatSalary(min)} - {formatSalary(max)}
        </span>
      </div>
      <div className="w-full h-3 bg-slate-200 dark:bg-slate-800 rounded-full relative overflow-hidden">
        <div
          className="absolute h-full bg-gradient-to-r from-teal-400 to-emerald-500 rounded-full"
          style={{ left: `${leftPct}%`, width: `${Math.max(widthPct, 3)}%` }}
        />
      </div>
      <div className="flex justify-between mt-1">
        <span className="text-xs text-slate-400">{formatSalary(marketMin)}</span>
        <span className="text-xs text-slate-400">{formatSalary(marketMax)}</span>
      </div>
    </div>
  );
};

export default SalaryRange;
