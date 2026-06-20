import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { ensureSeeded } from '@/lib/seed';

export async function GET() {
  try {
    ensureSeeded();

    const db = getDb();
    const capCount = db.prepare('SELECT COUNT(*) as count FROM capabilities').get() as { count: number };
    const historyCount = db.prepare('SELECT COUNT(*) as count FROM bid_history').get() as { count: number };
    const activeBidsCount = db.prepare('SELECT COUNT(*) as count FROM bids').get() as { count: number };

    return NextResponse.json({
      success: true,
      seeded: true,
      counts: {
        capabilities: capCount.count,
        historical_bids: historyCount.count,
        active_bids: activeBidsCount.count
      }
    });
  } catch (error: any) {
    console.error('API seed error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
