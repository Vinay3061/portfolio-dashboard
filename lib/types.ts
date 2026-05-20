export interface Stock {
  id: number;
  particulars: string;
  purchasePrice: number;
  qty: number;
  investment: number;
  portfolioPercent: number;
  exchange: string;
  yahooTicker: string;
  googleExchange: string;
  sector: string;


  marketCap: number | null;
  peRatioStatic: number | null;       // from Excel (fallback if live fetch fails)
  latestEarningsStatic: number | null;
  revenueTTM: number | null;
  ebitdaTTM: number | null;
  ebitdaPercent: number | null;
  pat: number | null;                 // Profit After Tax (TTM)
  patPercent: number | null;
  cfoMarch24: number | null;          // Cash Flow from Operations (March 24)
  cfo5Years: number | null;           // CFO cumulative 5 years
  freeCashFlow5Years: number | null;
  debtToEquity: number | null;
  bookValue: number | null;


  revenueGrowth: number | null;       // Revenue growth %
  ebitdaGrowth: number | null;
  profitGrowth: number | null;
  marketCapGrowth: number | null;
  priceToSales: number | null;
  cfoToEbitda: number | null;
  cfoPat: number | null;
  priceToBook: number | null;


  stage2: string | null;
  saleAction: string | null;


  cmp: number | null;
  presentValue: number | null;
  gainLoss: number | null;
  gainLossPercent: number | null;
  peRatio: number | null;             // live from Google Finance
  latestEarnings: number | null;      // live from Google Finance


  isLoading: boolean;
  hasError: boolean;
  lastUpdated: string | null;
}

export interface SectorSummary {
  name: string;
  stocks: Stock[];
  totalInvestment: number;
  totalPresentValue: number;
  totalGainLoss: number;
  gainLossPercent: number;
  portfolioPercent: number;
}

export interface Portfolio {
  sectors: SectorSummary[];
  totalInvestment: number;
  totalPresentValue: number;
  totalGainLoss: number;
  gainLossPercent: number;
  lastUpdated: string | null;
}

export interface CMPResponse {
  ticker: string;
  price: number | null;
  error?: string;
}

export interface FundamentalsResponse {
  ticker: string;
  peRatio: number | null;
  latestEarnings: number | null;
  error?: string;
}
