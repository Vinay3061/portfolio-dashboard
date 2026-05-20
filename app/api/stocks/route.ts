import { NextResponse } from 'next/server';
import { fetchAllCMPs } from '@/lib/scrapers/yahooFinance';
import { fetchAllFundamentals } from '@/lib/scrapers/googleFinance';
import { buildPortfolio, getAllTickers, getAllStocksMeta } from '@/lib/portfolioUtils';

export async function GET() {
  try {
    const tickers = getAllTickers();
    const stocksMeta = getAllStocksMeta();

    // Fetch CMP and fundamentals in parallel
    const [cmpMap, fundamentalsMap] = await Promise.all([
      fetchAllCMPs(tickers),
      fetchAllFundamentals(stocksMeta),
    ]);

    const portfolio = buildPortfolio(cmpMap, fundamentalsMap);

    return NextResponse.json({ success: true, data: portfolio });
  } catch (err) {
    console.error('[API /stocks] Error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to load portfolio data' },
      { status: 500 }
    );
  }
}
