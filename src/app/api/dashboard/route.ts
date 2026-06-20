import { NextResponse } from 'next/server';
import { getDashboardData } from '../../../lib/db';

export async function GET() {
  try {
    const data = getDashboardData();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('API Error in dashboard:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
