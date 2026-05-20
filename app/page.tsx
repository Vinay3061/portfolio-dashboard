'use client';

import React from 'react';
import { usePortfolio } from '@/hooks/usePortfolio';
import { PortfolioTable } from '@/components/PortfolioTable';
import { SummaryCards } from '@/components/SummaryCards';
import { RefreshIndicator } from '@/components/RefreshIndicator';
import { ErrorBanner } from '@/components/ErrorBanner'; // kept for API error state
import { BarChart3, Loader2 } from 'lucide-react';

export default function DashboardPage() {
  const { portfolio, loading, error, countdown, lastUpdated, isRefreshing, refresh } =
    usePortfolio();

  return (
    <div className="min-h-screen bg-gray-950 text-white">

      <div className="h-1 w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600" />


      <header className="border-b border-gray-800/60 bg-gray-900/60 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-[1600px] mx-auto px-6 py-4 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600/20 border border-indigo-500/30 rounded-xl">
              <BarChart3 className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight">
                Portfolio Dashboard
              </h1>
              <p className="text-xs text-gray-500">Live NSE/BSE Tracker</p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {!loading && (
              <RefreshIndicator
                countdown={countdown}
                isRefreshing={isRefreshing}
                lastUpdated={lastUpdated}
                onManualRefresh={refresh}
              />
            )}
          </div>
        </div>
      </header>


      <main className="max-w-[1600px] mx-auto px-6 py-6">


        {error && (
          <div className="mb-4">
            <ErrorBanner message={`Failed to load portfolio: ${error}. Click Refresh to retry.`} />
          </div>
        )}


        {loading && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
            <div className="p-4 bg-indigo-600/10 border border-indigo-500/20 rounded-2xl">
              <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
            </div>
            <p className="text-gray-400 text-sm">Fetching live market data...</p>
            <p className="text-gray-600 text-xs">This may take a moment while we fetch NSE prices</p>
          </div>
        )}


        {!loading && portfolio && (
          <>
            <SummaryCards
              totalInvestment={portfolio.totalInvestment}
              totalPresentValue={portfolio.totalPresentValue}
              totalGainLoss={portfolio.totalGainLoss}
              gainLossPercent={portfolio.gainLossPercent}
              sectors={portfolio.sectors}
            />

            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
                Holdings by Sector
              </h2>
              <span className="text-xs text-gray-600">
                CMP auto-refreshes every 15 seconds · P/E & EPS cached for 1 hour
              </span>
            </div>

            <PortfolioTable sectors={portfolio.sectors} />
          </>
        )}
      </main>


      <footer className="border-t border-gray-800/60 mt-12">
        <div className="max-w-[1600px] mx-auto px-6 py-4 flex items-center justify-between text-xs text-gray-600">
          <span>Portfolio Dashboard — Case Study</span>
          <span>Data: Yahoo Finance (unofficial) · Google Finance (scraped)</span>
        </div>
      </footer>
    </div>
  );
}
