import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { ensureSeeded } from '@/lib/seed';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    ensureSeeded();
    const db = getDb();
    const { id } = await params;
    const bidId = parseInt(id);

    // Fetch bid
    const bid = db.prepare(`SELECT * FROM bids WHERE id = ?`).get(bidId) as any;
    if (!bid) {
      return NextResponse.json({ success: false, error: 'Bid not found' }, { status: 404 });
    }

    // Fetch proposal sections
    const sections = db.prepare(`SELECT * FROM bid_sections WHERE bid_id = ? ORDER BY section_order ASC`).all(bidId) as any[];

    if (sections.length === 0) {
      return NextResponse.json({ success: false, error: 'No proposal sections found for this bid.' }, { status: 400 });
    }

    // Compile document
    let documentContent = `# PROPOSAL RESPONSE DOSSIER\n\n`;
    documentContent += `**Project Name:** ${bid.bid_name}\n`;
    documentContent += `**Client Agency:** ${bid.client}\n`;
    documentContent += `**Industry Sector:** ${bid.sector}\n`;
    documentContent += `**Client Type:** ${bid.customer_type}\n`;
    documentContent += `**Estimated Budget:** ${bid.budget}\n`;
    documentContent += `**Submission Deadline:** ${bid.deadline}\n`;
    documentContent += `**Compiled By:** TEKROWE Bid Response Engine (BRE)\n`;
    documentContent += `**Date Generated:** ${new Date().toISOString().split('T')[0]}\n\n`;
    documentContent += `---\n\n`;

    sections.forEach((section) => {
      documentContent += `${section.content}\n\n`;
      documentContent += `---\n\n`;
    });

    documentContent += `*End of Document. Generated automatically by TEKROWE BRE Command Center.*\n`;

    const filename = `${bid.bid_name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_proposal.md`;

    return new Response(documentContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`
      }
    });

  } catch (error: any) {
    console.error('Error exporting bid proposal:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
