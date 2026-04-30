import React from 'react';
import { cn } from '@/lib/utils';

export default function ScoreRing({ score, size = 56, strokeWidth = 4 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const getColor = () => {
    if (score >= 80) return { stroke: 'hsl(160, 60%, 45%)', text: 'text-green-600', bg: 'bg-green-50' };
    if (score >= 60) return { stroke: 'hsl(234, 85%, 56%)', text: 'text-primary', bg: 'bg-primary/5' };
    if (score >= 40) return { stroke: 'hsl(40, 90%, 55%)', text: 'text-amber-600', bg: 'bg-amber-50' };
    return { stroke: 'hsl(0, 84%, 60%)', text: 'text-destructive', bg: 'bg-red-50' };
  };

  const color = getColor();

  return (
    <div className={cn("relative inline-flex items-center justify-center rounded-full", color.bg)} style={{ width: size + 8, height: size + 8 }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="hsl(var(--border))"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color.stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <span className={cn("absolute text-sm font-bold", color.text)}>{score}</span>
    </div>
  );
}