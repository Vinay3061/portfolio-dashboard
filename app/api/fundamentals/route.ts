import { NextRequest, NextResponse } from 'next/server';
import { fetchAllFundamentals } from '@/lib/scrapers/googleFinance';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const stocksParam = searchParams.get('stocks');

    if (!stocksParam) {
      return NextResponse.json(
        { success: false, error: 'stocks query param required (format: TICKER:EXCHANGE)' },
        { status: 400 }
      );
    }

    const stocks = stocksParam.split(',').map((s) => {
      const [ticker, exchange] = s.trim().split(':');
      return { ticker, exchange: exchange ?? 'NSE' };
    });

    const fundamentalsMap = await fetchAllFundamentals(stocks);

    return NextResponse.json({
      success: true,
      data: fundamentalsMap,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[API /fundamentals] Error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch fundamentals data' },
      { status: 500 }
    );
  }
}
