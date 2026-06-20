// Polyfill DOMMatrix for Node.js environment (needed by pdfjs-dist used by pdf-parse)
if (typeof (globalThis as any).DOMMatrix === 'undefined') {
  (globalThis as any).DOMMatrix = class DOMMatrix {
    a: number; b: number; c: number; d: number; e: number; f: number;
    constructor() { this.a = 1; this.b = 0; this.c = 0; this.d = 1; this.e = 0; this.f = 0; }
    static fromMatrix() { return new DOMMatrix(); }
    static fromFloat32Array() { return new DOMMatrix(); }
    static fromFloat64Array() { return new DOMMatrix(); }
    translate() { return this; }
    scale() { return this; }
    multiply() { return this; }
    inverse() { return this; }
    transformPoint(p: any) { return p; }
  };
}
if (typeof (globalThis as any).DOMMatrixReadOnly === 'undefined') {
  (globalThis as any).DOMMatrixReadOnly = (globalThis as any).DOMMatrix;
}

import { NextRequest, NextResponse } from 'next/server';
import { createBid } from '../../../../lib/db';
import { analyzeRFP } from '../../../../lib/ai';

export const maxDuration = 60; // Allow up to 60s for processing

/**
 * POST /api/bids/upload
 * Accepts a multipart form with a file field "rfp_file"
 * Extracts text from PDF / DOCX / TXT, creates a bid and runs AI analysis
 */
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('rfp_file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded. Field name must be "rfp_file".' }, { status: 400 });
    }

    const filename = file.name;
    const ext = filename.split('.').pop()?.toLowerCase() ?? '';

    // Read file as ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    let rfpText = '';

    if (ext === 'txt' || ext === 'md') {
      // Plain text
      rfpText = buffer.toString('utf-8');
    } else if (ext === 'pdf') {
      // Use pdf-parse to extract text
      try {
        // pdf-parse is CommonJS, use require via createRequire
        const { createRequire } = await import('module');
        const require = createRequire(import.meta.url);
        const { PDFParse } = require('pdf-parse');
        const parser = new PDFParse({ data: buffer });
        const pdfData = await parser.getText();
        await parser.destroy();
        rfpText = pdfData.text;
      } catch (pdfErr: any) {
        console.error('PDF parse error:', pdfErr);
        return NextResponse.json({ error: `Could not parse PDF: ${pdfErr.message}` }, { status: 422 });
      }
    } else if (ext === 'docx' || ext === 'doc') {
      // Use mammoth to extract text from Word docs
      try {
        const mammoth = await import('mammoth');
        const result = await mammoth.extractRawText({ buffer });
        rfpText = result.value;
      } catch (docErr: any) {
        console.error('DOCX parse error:', docErr);
        return NextResponse.json({ error: `Could not parse Word document: ${docErr.message}` }, { status: 422 });
      }
    } else {
      return NextResponse.json({
        error: `Unsupported file type ".${ext}". Please upload a PDF, DOCX, or TXT file.`
      }, { status: 415 });
    }

    if (!rfpText || rfpText.trim().length < 50) {
      return NextResponse.json({
        error: 'The uploaded file appears to be empty or too short to analyze. Please upload a valid RFP document.'
      }, { status: 422 });
    }

    // Create a placeholder bid entry first so we have an ID
    const newBidId = createBid({
      bid_name: `Uploaded: ${filename}`,
      client: 'Extracting...',
      sector: 'IT Services',
      budget: 'TBD',
      status: 'analyzing',
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days default
      issued_by: 'Extracting...',
      customer_type: 'Unknown',
      doc_pages: Math.ceil(rfpText.split(/\s+/).length / 300),
      rfp_filename: filename,
      rfp_text: rfpText,
      notes: `Auto-uploaded from file: ${filename}`
    });

    // Now run the full AI analysis (this also updates the bid with extracted metadata)
    const analysis = analyzeRFP(rfpText, newBidId);

    return NextResponse.json({
      id: newBidId,
      message: 'File uploaded, parsed, and analyzed successfully',
      metadata: analysis.metadata,
      requirements_count: analysis.requirements.length,
      compliance_score: analysis.compliance.compliance_score,
      win_probability: analysis.scoring.total_win_probability,
      go_nogo: analysis.scoring.go_nogo_recommendation
    }, { status: 201 });

  } catch (error: any) {
    console.error('Upload API Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error during upload' }, { status: 500 });
  }
}
