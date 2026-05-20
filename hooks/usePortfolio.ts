'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Portfolio } from '@/lib/types';
import { getAllTickers } from '@/lib/portfolioUtils';

const REFRESH_INTERVAL = 15000; // 15 seconds

export function usePortfolio() {
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(REFRESH_INTERVAL / 1000);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);


  const loadPortfolio = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/stocks');
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      setPortfolio(json.data);
      setLastUpdated(new Date().toLocaleTimeString('en-IN'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load portfolio');
    } finally {
      setLoading(false);
    }
  }, []);


  const refreshCMPs = useCallback(async () => {
    if (!portfolio) return;
    try {
      setIsRefreshing(true);
      const tickers = getAllTickers().join(',');
      const res = await fetch(`/api/cmp?tickers=${tickers}`);
      const json = await res.json();
      if (!json.success) return;

      const cmpMap: Record<string, number | null> = json.data;

      setPortfolio((prev) => {
        if (!prev) return prev;
        const updatedSectors = prev.sectors.map((sector) => {
          const updatedStocks = sector.stocks.map((stock) => {
            const newCMP = cmpMap[stock.yahooTicker] ?? stock.cmp;
            const newPV = newCMP !== null ? newCMP * stock.qty : stock.presentValue;
            const newGL = newPV !== null ? newPV - stock.investment : stock.gainLoss;
            const newGLPct = newGL !== null ? (newGL / stock.investment) * 100 : stock.gainLossPercent;
            return {
              ...stock,
              cmp: newCMP,
              presentValue: newPV,
              gainLoss: newGL,
              gainLossPercent: newGLPct,
              lastUpdated: new Date().toISOString(),
            };
          });

          const sectorPV = updatedStocks.reduce((s, st) => s + (st.presentValue ?? 0), 0);
          const sectorGL = sectorPV - sector.totalInvestment;

          return {
            ...sector,
            stocks: updatedStocks,
            totalPresentValue: sectorPV,
            totalGainLoss: sectorGL,
            gainLossPercent: (sectorGL / sector.totalInvestment) * 100,
          };
        });

        const totalPV = updatedSectors.reduce((s, sec) => s + sec.totalPresentValue, 0);
        const totalGL = totalPV - prev.totalInvestment;

        return {
          ...prev,
          sectors: updatedSectors,
          totalPresentValue: totalPV,
          totalGainLoss: totalGL,
          gainLossPercent: (totalGL / prev.totalInvestment) * 100,
          lastUpdated: new Date().toISOString(),
        };
      });
      setLastUpdated(new Date().toLocaleTimeString('en-IN'));
    } catch (err) {
      console.error('[usePortfolio] CMP refresh failed:', err);
    } finally {
      setIsRefreshing(false);
    }
  }, [portfolio]);


  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  useEffect(() => {
    if (loading) return;

    setCountdown(REFRESH_INTERVAL / 1000);

    intervalRef.current = setInterval(() => {
      refreshCMPs();
      setCountdown(REFRESH_INTERVAL / 1000);
    }, REFRESH_INTERVAL);

    countdownRef.current = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, [loading, refreshCMPs]);

  return {
    portfolio,
    loading,
    error,
    countdown,
    lastUpdated,
    isRefreshing,
    refresh: loadPortfolio,
  };
}
