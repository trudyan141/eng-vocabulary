import React from 'react';

interface CircularProgressProps {
  value: number;
  size?: number;
  strokeWidth?: number;
}

export function CircularProgress({ value, size = 40, strokeWidth = 3 }: CircularProgressProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - ((Math.min(100, Math.max(0, value)) / 100) * circumference);

  let colorClass = 'text-red-500';
  if (value > 80) colorClass = 'text-emerald-500';
  else if (value > 50) colorClass = 'text-orange-500';

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      {/* Track */}
      <svg className="transform -rotate-90 w-full h-full">
        <circle
          className="text-gray-700"
          strokeWidth={strokeWidth}
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        {/* Progress */}
        <circle
          className={colorClass}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
      </svg>
      {/* Centered Text */}
      <span className={`absolute text-[10px] font-bold ${colorClass}`} style={{ fontSize: size * 0.35 }}>
        {Math.round(value)}
      </span>
    </div>
  );
}
