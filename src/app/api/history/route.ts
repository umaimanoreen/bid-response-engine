import { NextResponse } from 'next/server';
import { getBidHistory } from '../../../lib/db';

export async function GET() {
  try {
    const data = getBidHistory();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('API Error in history:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
