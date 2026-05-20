import { NextRequest, NextResponse } from 'next/server';
import { fetchAllCMPs } from '@/lib/scrapers/yahooFinance';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tickersParam = searchParams.get('tickers');

    if (!tickersParam) {
      return NextResponse.json(
        { success: false, error: 'tickers query param required' },
        { status: 400 }
      );
    }

    const tickers = tickersParam.split(',').map((t) => t.trim()).filter(Boolean);
    const cmpMap = await fetchAllCMPs(tickers);

    return NextResponse.json({ success: true, data: cmpMap, timestamp: new Date().toISOString() });
  } catch (err) {
    console.error('[API /cmp] Error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch CMP data' },
      { status: 500 }
    );
  }
}
