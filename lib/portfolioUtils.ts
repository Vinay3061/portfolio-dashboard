import portfolioData from '../data/portfolio.json';
import { Stock, SectorSummary, Portfolio } from './types';

interface RawStock {
  id: number;
  particulars: string;
  purchasePrice: number;
  qty: number;
  investment: number;
  portfolioPercent: number;
  exchange: string;
  yahooTicker: string;
  googleExchange: string;
  marketCap: number | null;
  peRatioStatic: number | null;
  latestEarningsStatic: number | null;
  revenueTTM: number | null;
  ebitdaTTM: number | null;
  ebitdaPercent: number | null;
  pat: number | null;
  patPercent: number | null;
  cfoMarch24: number | null;
  cfo5Years: number | null;
  freeCashFlow5Years: number | null;
  debtToEquity: number | null;
  bookValue: number | null;
  revenueGrowth: number | null;
  ebitdaGrowth: number | null;
  profitGrowth: number | null;
  marketCapGrowth: number | null;
  priceToSales: number | null;
  cfoToEbitda: number | null;
  cfoPat: number | null;
  priceToBook: number | null;
  stage2: string | null;
  saleAction: string | null;
}

interface RawSector {
  sector: string;
  sectorInvestment: number;
  sectorPortfolioPercent: number;
  stocks: RawStock[];
}

export function getTotalInvestment(): number {
  return (portfolioData as RawSector[]).reduce(
    (sum, sector) =>
      sum + sector.stocks.reduce((s, stock) => s + stock.investment, 0),
    0
  );
}

export function buildPortfolio(
  cmpMap: Record<string, number | null>,
  fundamentalsMap: Record<string, { peRatio: number | null; latestEarnings: number | null }>
): Portfolio {
  const totalInvestment = getTotalInvestment();
  let totalPresentValue = 0;

  const sectors: SectorSummary[] = (portfolioData as RawSector[]).map((rawSector) => {
    const stocks: Stock[] = rawSector.stocks.map((raw) => {
      const cmp = cmpMap[raw.yahooTicker] ?? null;
      const presentValue = cmp !== null ? cmp * raw.qty : null;
      const gainLoss = presentValue !== null ? presentValue - raw.investment : null;
      const gainLossPercent =
        gainLoss !== null ? (gainLoss / raw.investment) * 100 : null;
      const portfolioPercent = (raw.investment / totalInvestment) * 100;

      const fundamentals = fundamentalsMap[raw.yahooTicker] ?? {
        peRatio: null,
        latestEarnings: null,
      };

      if (presentValue !== null) totalPresentValue += presentValue;

      return {
        ...raw,
        sector: rawSector.sector,
        portfolioPercent,
        cmp,
        presentValue,
        gainLoss,
        gainLossPercent,
        peRatio: fundamentals.peRatio ?? raw.peRatioStatic,
        latestEarnings: fundamentals.latestEarnings ?? raw.latestEarningsStatic,
        isLoading: false,
        hasError: cmp === null,
        lastUpdated: new Date().toISOString(),
      };
    });

    const sectorInvestment = stocks.reduce((s, st) => s + st.investment, 0);
    const sectorPV = stocks.reduce((s, st) => s + (st.presentValue ?? 0), 0);
    const sectorGL = sectorPV - sectorInvestment;

    return {
      name: rawSector.sector,
      stocks,
      totalInvestment: sectorInvestment,
      totalPresentValue: sectorPV,
      totalGainLoss: sectorGL,
      gainLossPercent: sectorInvestment > 0 ? (sectorGL / sectorInvestment) * 100 : 0,
      portfolioPercent: (sectorInvestment / totalInvestment) * 100,
    };
  });

  const totalGainLoss = totalPresentValue - totalInvestment;

  return {
    sectors,
    totalInvestment,
    totalPresentValue,
    totalGainLoss,
    gainLossPercent: totalInvestment > 0 ? (totalGainLoss / totalInvestment) * 100 : 0,
    lastUpdated: new Date().toISOString(),
  };
}

export function formatINR(value: number | null): string {
  if (value === null) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatNumber(value: number | null, decimals = 2): string {
  if (value === null) return '—';
  return value.toFixed(decimals);
}

export function formatPercent(value: number | null): string {
  if (value === null) return '—';
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
}

export function getAllTickers(): string[] {
  return (portfolioData as RawSector[]).flatMap((s) =>
    s.stocks.map((st) => st.yahooTicker)
  );
}

export function getAllStocksMeta(): { ticker: string; exchange: string }[] {
  return (portfolioData as RawSector[]).flatMap((s) =>
    s.stocks.map((st) => ({
      ticker: st.yahooTicker,
      exchange: st.googleExchange,
    }))
  );
}
