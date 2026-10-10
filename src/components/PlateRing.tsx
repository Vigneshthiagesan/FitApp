import React from 'react';

interface PlateRingProps {
  consumed: number;
  goal: number;
  size?: number;
}

export const PlateRing: React.FC<PlateRingProps> = ({ consumed, goal, size = 230 }) => {
  const percentage = goal > 0 ? Math.min(100, Math.round((consumed / goal) * 100)) : 0;
  const remaining = Math.max(0, goal - consumed);
  const isOver = consumed > goal;
  const overAmount = isOver ? consumed - goal : 0;

  const strokeWidth = 14;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center select-none" style={{ width: size, height: size }}>
      {/* Outer Plate Bevel & Shadow */}
      <svg className="w-full h-full -rotate-90 transform" viewBox={`0 0 ${size} ${size}`}>
        {/* Ambient plate background ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius + 4}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="2"
        />
        {/* Grip rim groove */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#F1F5F9"
          strokeWidth={strokeWidth}
        />
        {/* Inner track border */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius - strokeWidth / 2 - 2}
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="1.5"
          strokeDasharray="4 6"
        />
        {/* Active Progress Ring Arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={isOver ? '#EF4444' : '#0D9488'}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
        />
      </svg>

      {/* Center Plate Hub / Readout */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
        {/* Center plate barbell collar circle */}
        <div className="w-8 h-8 rounded-full border border-slate-300 bg-slate-100 flex items-center justify-center mb-1 shadow-inner">
          <div className="w-3.5 h-3.5 rounded-full bg-slate-200 border border-slate-300" />
        </div>

        <div className="text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums leading-none mt-0.5">
          {isOver ? `+${overAmount.toLocaleString()}` : remaining.toLocaleString()}
        </div>

        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mt-1">
          {isOver ? 'kcal over goal' : 'kcal remaining'}
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1 tabular-nums">
          <span className="text-slate-900 font-bold">{consumed.toLocaleString()}</span>
          <span>/</span>
          <span>{goal.toLocaleString()} kcal</span>
        </div>
      </div>
    </div>
  );
};
