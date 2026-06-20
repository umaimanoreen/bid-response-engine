import { NextResponse } from 'next/server';
import { getAnalyticsData } from '../../../lib/db';

export async function GET() {
  try {
    const data = getAnalyticsData();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('API Error in analytics:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
