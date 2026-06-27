import React from "react";

interface DemandGaugeProps {
  score: number;
  label?: string;
  size?: number;
}

const DemandGauge: React.FC<DemandGaugeProps> = ({ score, label, size = 120 }) => {
  const center = size / 2;
  const radius = size / 2 - 15;
  const strokeWidth = 8;

  const circumference = Math.PI * radius;
  const filled = (score / 100) * circumference;

  const getColor = () => {
    if (score >= 70) return "#10b981";
    if (score >= 40) return "#f59e0b";
    return "#ef4444";
  };

  const getLabel = () => {
    if (score >= 70) return "High";
    if (score >= 40) return "Medium";
    return "Low";
  };

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size / 2 + 10} viewBox={`0 0 ${size} ${size / 2 + 10}`}>
        {/* Background arc */}
        <path
          d={`M ${center - radius} ${size / 2} A ${radius} ${radius} 0 0 1 ${center + radius} ${size / 2}`}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          className="dark:stroke-slate-800"
        />
        {/* Filled arc */}
        <path
          d={`M ${center - radius} ${size / 2} A ${radius} ${radius} 0 0 1 ${center + radius} ${size / 2}`}
          fill="none"
          stroke={getColor()}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${filled} ${circumference}`}
          className="transition-all duration-1000 ease-out"
        />
        {/* Score text */}
        <text
          x={center}
          y={size / 2 - 5}
          textAnchor="middle"
          className="fill-slate-900 dark:fill-white font-bold"
          style={{ fontSize: "20px", fontFamily: "Inter, sans-serif" }}
        >
          {score}
        </text>
        <text
          x={center}
          y={size / 2 + 10}
          textAnchor="middle"
          style={{ fontSize: "10px", fontFamily: "Inter, sans-serif" }}
          className="fill-slate-500 dark:fill-slate-400"
        >
          {getLabel()} Demand
        </text>
      </svg>
      {label && <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">{label}</span>}
    </div>
  );
};

export default DemandGauge;
