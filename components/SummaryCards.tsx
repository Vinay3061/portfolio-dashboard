'use client';

import React from 'react';
import { formatINR } from '@/lib/portfolioUtils';
import { GainLossBadge } from './GainLossBadge';
import { TrendingUp, TrendingDown, Wallet, BarChart3, ChevronDown, ChevronUp } from 'lucide-react';
import { SectorSummary } from '@/lib/types';

interface MetricsCardProps {
  label: string;
  value: string;
  sub?: string;
  icon: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  highlight?: boolean;
}

function MetricsCard({ label, value, sub, icon, trend, highlight }: MetricsCardProps) {
  const trendColor = trend === 'up' ? 'text-emerald-400' : trend === 'down' ? 'text-red-400' : 'text-gray-400';
  return (
    <div className={`relative overflow-hidden rounded-2xl border p-5 transition-all duration-300 hover:scale-[1.01] ${highlight ? 'bg-indigo-950/40 border-indigo-700/40' : 'bg-gray-900/60 border-gray-700/40'}`}>
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2 rounded-xl ${highlight ? 'bg-indigo-600/20' : 'bg-gray-800/60'}`}>
          {icon}
        </div>
        {trend && (
          trend === 'up'
            ? <TrendingUp className="w-4 h-4 text-emerald-400" />
            : trend === 'down'
            ? <TrendingDown className="w-4 h-4 text-red-400" />
            : null
        )}
      </div>
      <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-xl font-bold ${highlight ? 'text-indigo-300' : 'text-white'}`}>{value}</p>
      {sub && <p className={`text-sm mt-1 font-medium ${trendColor}`}>{sub}</p>}
    </div>
  );
}

interface SummaryCardsProps {
  totalInvestment: number;
  totalPresentValue: number;
  totalGainLoss: number;
  gainLossPercent: number;
  sectors: SectorSummary[];
}

export function SummaryCards({
  totalInvestment,
  totalPresentValue,
  totalGainLoss,
  gainLossPercent,
  sectors,
}: SummaryCardsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <MetricsCard
        label="Total Investment"
        value={formatINR(totalInvestment)}
        icon={<Wallet className="w-4 h-4 text-gray-400" />}
        highlight
      />
      <MetricsCard
        label="Present Value"
        value={formatINR(totalPresentValue)}
        icon={<BarChart3 className="w-4 h-4 text-gray-400" />}
      />
      <MetricsCard
        label="Total Gain / Loss"
        value={formatINR(totalGainLoss)}
        sub={`${gainLossPercent >= 0 ? '+' : ''}${gainLossPercent.toFixed(2)}%`}
        icon={totalGainLoss >= 0
          ? <TrendingUp className="w-4 h-4 text-emerald-400" />
          : <TrendingDown className="w-4 h-4 text-red-400" />
        }
        trend={totalGainLoss >= 0 ? 'up' : 'down'}
      />
      <MetricsCard
        label="Sectors"
        value={`${sectors.length} Groups`}
        sub={`${sectors.reduce((s, sec) => s + sec.stocks.length, 0)} stocks`}
        icon={<BarChart3 className="w-4 h-4 text-gray-400" />}
      />
    </div>
  );
}
