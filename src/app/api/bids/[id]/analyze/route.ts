import { NextRequest, NextResponse } from 'next/server';
import { getBidById } from '../../../../../lib/db';
import { analyzeRFP } from '../../../../../lib/ai';

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const bidId = parseInt(id, 10);
    if (isNaN(bidId)) {
      return NextResponse.json({ error: 'Invalid Bid ID' }, { status: 400 });
    }

    const bid = getBidById(bidId);
    if (!bid) {
      return NextResponse.json({ error: 'Bid not found' }, { status: 404 });
    }

    // Trigger analysis
    const analysis = analyzeRFP(bid.rfp_text, bidId);

    return NextResponse.json({
      message: 'Analysis completed and saved successfully',
      analysis
    });
  } catch (error: any) {
    console.error('API Error in analyze bid:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
