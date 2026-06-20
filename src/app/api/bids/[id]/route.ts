import { NextRequest, NextResponse } from 'next/server';
import { getBidById, updateBid, deleteBid } from '../../../../lib/db';

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(req: NextRequest, { params }: RouteParams) {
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

    return NextResponse.json(bid);
  } catch (error: any) {
    console.error('API Error in GET bid detail:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const bidId = parseInt(id, 10);
    if (isNaN(bidId)) {
      return NextResponse.json({ error: 'Invalid Bid ID' }, { status: 400 });
    }

    const body = await req.json();
    const success = updateBid(bidId, body);
    
    if (!success) {
      return NextResponse.json({ error: 'Bid not found or no changes made' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Bid updated successfully' });
  } catch (error: any) {
    console.error('API Error in PUT bid:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const bidId = parseInt(id, 10);
    if (isNaN(bidId)) {
      return NextResponse.json({ error: 'Invalid Bid ID' }, { status: 400 });
    }

    const success = deleteBid(bidId);
    if (!success) {
      return NextResponse.json({ error: 'Bid not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Bid deleted successfully' });
  } catch (error: any) {
    console.error('API Error in DELETE bid:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
