import React from "react";

interface MatchBarProps {
  percentage: number;
  label: string;
  color?: string;
  showLabel?: boolean;
}

const MatchBar: React.FC<MatchBarProps> = ({
  percentage,
  label,
  color,
  showLabel = true,
}) => {
  const getColor = () => {
    if (color) return color;
    if (percentage >= 80) return "from-emerald-400 to-emerald-600";
    if (percentage >= 60) return "from-teal-400 to-teal-600";
    if (percentage >= 40) return "from-amber-400 to-amber-600";
    return "from-slate-400 to-slate-500";
  };

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>
          <span className="text-sm font-bold text-slate-900 dark:text-white">{percentage}%</span>
        </div>
      )}
      <div className="w-full h-3 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
        <div
          className={`h-full bg-gradient-to-r ${getColor()} rounded-full transition-all duration-1000 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

export default MatchBar;
