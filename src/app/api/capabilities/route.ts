import { NextResponse } from 'next/server';
import { getAllCapabilities } from '../../../lib/db';

export async function GET() {
  try {
    const data = getAllCapabilities();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('API Error in capabilities:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
