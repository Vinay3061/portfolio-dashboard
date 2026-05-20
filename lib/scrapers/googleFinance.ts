import axios from 'axios';
import * as cheerio from 'cheerio';
import { getFundamentalsCached, setFundamentalsCache } from '../cache';

interface Fundamentals {
  peRatio: number | null;
  latestEarnings: number | null;
}

export async function fetchFundamentals(
  ticker: string,
  exchange: string
): Promise<Fundamentals> {
  const cacheKey = `fundamentals:${ticker}:${exchange}`;
  const cached = getFundamentalsCached<Fundamentals>(cacheKey);
  if (cached) return cached;

  try {
    const url = `https://www.google.com/finance/quote/${ticker}:${exchange}`;
    const { data } = await axios.get(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      timeout: 8000,
    });

    const $ = cheerio.load(data);
    let peRatio: number | null = null;
    let latestEarnings: number | null = null;


    $('div[data-attrid]').each((_, el) => {
      const attrid = $(el).attr('data-attrid') || '';
      const val = parseFloat($(el).find('.P6K39c').first().text().replace(/,/g, ''));

      if (attrid.toLowerCase().includes('p/e') || attrid.toLowerCase().includes('pe')) {
        if (!isNaN(val)) peRatio = val;
      }
      if (attrid.toLowerCase().includes('eps') || attrid.toLowerCase().includes('earnings')) {
        if (!isNaN(val)) latestEarnings = val;
      }
    });


    if (peRatio === null) {
      $('td, th').each((_, el) => {
        const text = $(el).text().trim();
        if (text === 'P/E ratio') {
          const next = $(el).next('td');
          const val = parseFloat(next.text().replace(/,/g, ''));
          if (!isNaN(val)) peRatio = val;
        }
        if (text === 'EPS' || text === 'Earnings per share') {
          const next = $(el).next('td');
          const val = parseFloat(next.text().replace(/,/g, ''));
          if (!isNaN(val)) latestEarnings = val;
        }
      });
    }

    const result: Fundamentals = { peRatio, latestEarnings };
    setFundamentalsCache(cacheKey, result);
    return result;
  } catch (err) {
    console.error(`[Google] Failed to fetch fundamentals for ${ticker}:`, err);
    return { peRatio: null, latestEarnings: null };
  }
}

export async function fetchAllFundamentals(
  stocks: { ticker: string; exchange: string }[]
): Promise<Record<string, Fundamentals>> {
  const results = await Promise.allSettled(
    stocks.map((s) => fetchFundamentals(s.ticker, s.exchange))
  );
  const output: Record<string, Fundamentals> = {};
  stocks.forEach((s, i) => {
    const res = results[i];
    output[s.ticker] = res.status === 'fulfilled'
      ? res.value
      : { peRatio: null, latestEarnings: null };
  });
  return output;
}
