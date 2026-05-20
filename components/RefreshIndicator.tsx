'use client';

import React from 'react';
import { RefreshCw, Clock } from 'lucide-react';

interface RefreshIndicatorProps {
  countdown: number;
  isRefreshing: boolean;
  lastUpdated: string | null;
  onManualRefresh: () => void;
}

export const RefreshIndicator = React.memo(function RefreshIndicator({
  countdown,
  isRefreshing,
  lastUpdated,
  onManualRefresh,
}: RefreshIndicatorProps) {
  return (
    <div className="flex items-center gap-3">
      {lastUpdated && (
        <div className="flex items-center gap-1.5 text-gray-500 text-xs">
          <Clock className="w-3 h-3" />
          <span>Updated {lastUpdated}</span>
        </div>
      )}

      <div className="flex items-center gap-2 bg-gray-800/60 border border-gray-700/50 rounded-lg px-3 py-1.5">
        <div
          className={`w-2 h-2 rounded-full ${
            isRefreshing ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400 animate-pulse'
          }`}
        />
        <span className="text-xs text-gray-400">
          {isRefreshing ? 'Refreshing...' : `Refresh in ${countdown}s`}
        </span>
      </div>

      <button
        onClick={onManualRefresh}
        className="flex items-center gap-1.5 bg-indigo-600/20 hover:bg-indigo-600/40 border border-indigo-500/30 text-indigo-400 hover:text-indigo-300 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200 group"
        title="Manually refresh data"
      >
        <RefreshCw
          className={`w-3 h-3 transition-transform duration-500 ${isRefreshing ? 'animate-spin' : 'group-hover:rotate-180'}`}
        />
        Refresh
      </button>
    </div>
  );
});
