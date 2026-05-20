'use client';

import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { formatINR, formatPercent } from '@/lib/portfolioUtils';

interface GainLossBadgeProps {
  value: number | null;
  percent: number | null;
  compact?: boolean;
}

export const GainLossBadge = React.memo(function GainLossBadge({
  value,
  percent,
  compact = false,
}: GainLossBadgeProps) {
  if (value === null) {
    return (
      <span className="inline-flex items-center gap-1 text-gray-500 text-sm font-medium">
        <Minus className="w-3 h-3" />
        <span>—</span>
      </span>
    );
  }

  const isPositive = value >= 0;
  const isZero = value === 0;

  const colorClass = isZero
    ? 'text-gray-400'
    : isPositive
    ? 'text-emerald-400'
    : 'text-red-400';

  const bgClass = isZero
    ? 'bg-gray-800'
    : isPositive
    ? 'bg-emerald-950/60 border border-emerald-800/40'
    : 'bg-red-950/60 border border-red-800/40';

  const Icon = isPositive ? TrendingUp : TrendingDown;

  if (compact) {
    return (
      <span className={`inline-flex items-center gap-1 ${colorClass} text-sm font-semibold`}>
        <Icon className="w-3 h-3" />
        {formatPercent(percent)}
      </span>
    );
  }

  return (
    <div className={`inline-flex flex-col items-end rounded-lg px-2 py-1 ${bgClass}`}>
      <div className={`flex items-center gap-1 ${colorClass} text-sm font-semibold`}>
        <Icon className="w-3 h-3" />
        <span>{formatINR(value)}</span>
      </div>
      <span className={`text-xs ${colorClass} opacity-80`}>{formatPercent(percent)}</span>
    </div>
  );
});
