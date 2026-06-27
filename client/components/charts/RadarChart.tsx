import React from "react";

interface RadarChartProps {
  axes: string[];
  values: number[];
  maxValue?: number;
  overlayValues?: number[];
  size?: number;
  className?: string;
}

const RadarChart: React.FC<RadarChartProps> = ({
  axes,
  values,
  maxValue = 100,
  overlayValues,
  size = 300,
  className = "",
}) => {
  const center = size / 2;
  const radius = size / 2 - 50;
  const angleStep = (2 * Math.PI) / axes.length;

  const getPoint = (index: number, value: number) => {
    const angle = angleStep * index - Math.PI / 2;
    const r = (value / maxValue) * radius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  const pointsToString = (vals: number[]) =>
    vals.map((v, i) => {
      const p = getPoint(i, v);
      return `${p.x},${p.y}`;
    }).join(" ");

  const gridLevels = [0.25, 0.5, 0.75, 1.0];

  return (
    <svg width={size} height={size} className={className} viewBox={`0 0 ${size} ${size}`}>
      {/* Grid rings */}
      {gridLevels.map((level, li) => (
        <polygon
          key={li}
          points={axes.map((_, i) => {
            const p = getPoint(i, maxValue * level);
            return `${p.x},${p.y}`;
          }).join(" ")}
          fill="none"
          stroke={li === 3 ? "#94a3b8" : "#e2e8f0"}
          strokeWidth={li === 3 ? 1.5 : 0.5}
          strokeDasharray={li === 3 ? "none" : "4,4"}
          className="dark:stroke-slate-700"
        />
      ))}

      {/* Axis lines */}
      {axes.map((_, i) => {
        const p = getPoint(i, maxValue);
        return (
          <line
            key={i}
            x1={center}
            y1={center}
            x2={p.x}
            y2={p.y}
            stroke="#e2e8f0"
            strokeWidth={0.5}
            className="dark:stroke-slate-700"
          />
        );
      })}

      {/* Overlay polygon (required skills) */}
      {overlayValues && (
        <polygon
          points={pointsToString(overlayValues)}
          fill="rgba(245, 158, 11, 0.15)"
          stroke="#f59e0b"
          strokeWidth={2}
          strokeDasharray="6,3"
        />
      )}

      {/* User polygon */}
      <polygon
        points={pointsToString(values)}
        fill="rgba(20, 184, 166, 0.2)"
        stroke="#14b8a6"
        strokeWidth={2}
      />

      {/* Data points */}
      {values.map((v, i) => {
        const p = getPoint(i, v);
        return (
          <circle key={i} cx={p.x} cy={p.y} r={4} fill="#14b8a6" stroke="white" strokeWidth={1.5} />
        );
      })}

      {/* Labels */}
      {axes.map((label, i) => {
        const angle = angleStep * i - Math.PI / 2;
        const labelR = radius + 30;
        const x = center + labelR * Math.cos(angle);
        const y = center + labelR * Math.sin(angle);
        const textAnchor = Math.abs(Math.cos(angle)) < 0.1 ? "middle" : Math.cos(angle) > 0 ? "start" : "end";
        return (
          <text
            key={i}
            x={x}
            y={y}
            textAnchor={textAnchor}
            dominantBaseline="middle"
            className="text-xs fill-slate-600 dark:fill-slate-400"
            style={{ fontSize: "11px", fontFamily: "Inter, sans-serif" }}
          >
            {label}
          </text>
        );
      })}
    </svg>
  );
};

export default RadarChart;
