import axios from 'axios';
import { getCMPCached, setCMPCache } from '../cache';

const HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  Accept: 'application/json, text/plain, */*',
  'Accept-Language': 'en-US,en;q=0.9',
  'Accept-Encoding': 'gzip, deflate, br',
  Referer: 'https://finance.yahoo.com',
  Origin: 'https://finance.yahoo.com',
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Fetch CMP for a single ticker via Yahoo Finance v8 chart API.
 * Returns null if the ticker is not found or the request fails.
 */
export async function fetchCMP(ticker: string): Promise<number | null> {
  const cacheKey = `cmp:${ticker}`;
  const cached = getCMPCached<number>(cacheKey);
  if (cached !== undefined) return cached;


  const urls = [
    `https://query1.finance.yahoo.com/v8/finance/chart/${ticker}?range=1d&interval=1d`,
    `https://query2.finance.yahoo.com/v8/finance/chart/${ticker}?range=1d&interval=1d`,
  ];

  for (const url of urls) {
    try {
      const { data } = await axios.get(url, {
        headers: HEADERS,
        timeout: 8000,
      });

      const price: number | null =
        data?.chart?.result?.[0]?.meta?.regularMarketPrice ?? null;

      if (price !== null && price > 0) {
        setCMPCache(cacheKey, price);
        return price;
      }
    } catch (err) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 404) {

        console.warn(`[Yahoo] Ticker not found: ${ticker}`);
        return null;
      }

      console.warn(`[Yahoo] ${ticker} via ${url}: ${(err as Error).message}`);
    }
  }

  console.error(`[Yahoo] All mirrors exhausted for ${ticker}`);
  return null;
}

/**
 * Fetch CMP for all tickers sequentially with a small delay to avoid
 * burst rate-limiting (Yahoo blocks rapid parallel requests).
 */
export async function fetchAllCMPs(
  tickers: string[]
): Promise<Record<string, number | null>> {
  const output: Record<string, number | null> = {};

  for (const ticker of tickers) {
    output[ticker] = await fetchCMP(ticker);

    await sleep(300);
  }

  return output;
}
