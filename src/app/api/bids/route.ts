import { NextRequest, NextResponse } from 'next/server';
import { getAllBids, createBid } from '../../../lib/db';

export async function GET() {
  try {
    const bids = getAllBids();
    return NextResponse.json(bids);
  } catch (error: any) {
    console.error('API Error in GET bids:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // Validate required fields
    const required = ['bid_name', 'client', 'sector', 'budget', 'deadline', 'rfp_text'];
    for (const field of required) {
      if (!body[field]) {
        return NextResponse.json({ error: `Missing required field: ${field}` }, { status: 400 });
      }
    }

    const newBid = {
      bid_name: body.bid_name,
      client: body.client,
      sector: body.sector,
      budget: body.budget,
      status: body.status || 'draft',
      deadline: body.deadline,
      issued_by: body.issued_by || body.client,
      customer_type: body.customer_type || 'Private Sector',
      doc_pages: body.doc_pages || 1,
      rfp_filename: body.rfp_filename || 'manual_entry.txt',
      rfp_text: body.rfp_text,
      notes: body.notes || ''
    };

    const id = createBid(newBid);
    return NextResponse.json({ id, message: 'Bid created successfully' }, { status: 201 });
  } catch (error: any) {
    console.error('API Error in POST bids:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
