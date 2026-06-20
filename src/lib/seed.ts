import * as XLSX from 'xlsx';
import path from 'path';
import fs from 'fs';
import { getDb } from './db';

export function seedDatabase() {
  const db = getDb();

  // Check if already seeded
  const capCount = db.prepare('SELECT COUNT(*) as count FROM capabilities').get() as { count: number };
  if (capCount.count > 0) {
    console.log('Database already seeded.');
    return;
  }

  console.log('Seeding database from Excel file...');

  let excelPath = path.join(process.cwd(), 'data', 'Problem#1_Sample_Datasets_Copy.xlsx');
  if (!fs.existsSync(excelPath)) {
    excelPath = path.join(process.cwd(), '..', 'Problem#1_Sample_Datasets (TEKROWE).xlsx');
  }
  if (!fs.existsSync(excelPath)) {
    excelPath = path.join(process.cwd(), '..', 'Problem#1_Sample_Datasets_Copy.xlsx');
  }
  if (!fs.existsSync(excelPath)) {
    // Try absolute path directly
    excelPath = 'C:\\Users\\lenovo\\HACKHATHON PROBELM\\Problem#1_Sample_Datasets (TEKROWE).xlsx';
  }
  if (!fs.existsSync(excelPath)) {
    excelPath = 'C:\\Users\\lenovo\\HACKHATHON PROBELM\\Problem#1_Sample_Datasets_Copy.xlsx';
  }
  if (!fs.existsSync(excelPath)) {
    console.error(`Excel file not found. Skipping Excel seeding, using built-in sample data.`);
    return;
  }

  const fileBuffer = fs.readFileSync(excelPath);
  const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
  const sheetNames = workbook.SheetNames;
  
  // Sheet 1 is Bid History
  // Sheet 2 is Capability Library
  // We match by index or loose name check due to special dash characters
  const bidHistorySheetName = sheetNames.find(name => name.includes('Bid History')) || sheetNames[0];
  const capLibrarySheetName = sheetNames.find(name => name.includes('Capability Library')) || sheetNames[1];

  const bidHistorySheet = workbook.Sheets[bidHistorySheetName];
  const capLibrarySheet = workbook.Sheets[capLibrarySheetName];

  // Load sheets to JSON arrays
  // Note: Data starts from row 4 (Excel row 4, which is 0-indexed index 3 of sheet rows)
  // Headers are in row 3 (index 2)
  const bidHistoryData = XLSX.utils.sheet_to_json(bidHistorySheet, { header: 1, range: 2 }) as any[][];
  const capLibraryData = XLSX.utils.sheet_to_json(capLibrarySheet, { header: 1, range: 2 }) as any[][];

  // Insert Capabilities
  // Headers: Cap ID, Domain, Project Summary, Certification, Year Completed, Contract Value, Duration (months), Client Type
  const insertCap = db.prepare(`
    INSERT INTO capabilities (cap_id, domain, project_summary, certification, year_completed, contract_value, duration_months, client_type, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const now = new Date().toISOString();
  let capabilitiesCount = 0;
  // Row 0 is headers (row 3 in Excel), Row 1 is first data row
  for (let i = 1; i < capLibraryData.length; i++) {
    const row = capLibraryData[i];
    if (!row || !row[0]) continue; // Skip empty rows

    const capId = String(row[0]).trim();
    const domain = String(row[1] || '').trim();
    const projectSummary = String(row[2] || '').trim();
    const certification = String(row[3] || 'N/A').trim();
    const yearCompleted = parseInt(row[4]) || 2022;
    const contractValue = String(row[5] || '').trim();
    const durationMonths = parseInt(row[6]) || 12;
    const clientType = String(row[7] || '').trim();

    try {
      insertCap.run(capId, domain, projectSummary, certification, yearCompleted, contractValue, durationMonths, clientType, now);
      capabilitiesCount++;
    } catch (err) {
      console.error(`Error inserting capability ${capId}:`, err);
    }
  }
  console.log(`Successfully seeded ${capabilitiesCount} capabilities.`);

  // Insert Bid History
  // Headers: Bid ID, Client, Sector, Budget, Score (%), Outcome, Response Time (hrs), Compliance %, Doc Pages, Gaps Found, Bid Manager, Submission Date
  const insertHistory = db.prepare(`
    INSERT INTO bid_history (bid_id_ref, client, sector, budget, score, outcome, response_time_hrs, compliance_pct, doc_pages, gaps_found, bid_manager, submission_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  let historyCount = 0;
  for (let i = 1; i < bidHistoryData.length; i++) {
    const row = bidHistoryData[i];
    if (!row || !row[0]) continue;

    const bidIdRef = String(row[0]).trim();
    const client = String(row[1] || '').trim();
    const sector = String(row[2] || '').trim();
    const budget = String(row[3] || '').trim();
    const score = parseInt(row[4]) || 0;
    const outcome = String(row[5] || 'Loss').trim();
    const responseTimeHrs = parseInt(row[6]) || 0;
    const compliancePct = parseInt(row[7]) || 0;
    const docPages = parseInt(row[8]) || 0;
    const gapsFound = parseInt(row[9]) || 0;
    const bidManager = String(row[10] || '').trim();
    const submissionDate = String(row[11] || '').trim();

    try {
      insertHistory.run(bidIdRef, client, sector, budget, score, outcome, responseTimeHrs, compliancePct, docPages, gapsFound, bidManager, submissionDate);
      historyCount++;
    } catch (err) {
      console.error(`Error inserting bid history ${bidIdRef}:`, err);
    }
  }
  console.log(`Successfully seeded ${historyCount} historical bids.`);

  // Create mock active bids for Kanban Board
  console.log('Generating sample active bids for Kanban board...');
  const activeBids = [
    {
      bid_name: 'WAPDA Grid Station Upgradation',
      client: 'WAPDA',
      sector: 'Energy',
      budget: 'PKR 140M',
      status: 'in_progress',
      deadline: '2026-06-25',
      issued_by: 'Water & Power Development Authority',
      customer_type: 'Federal Govt',
      doc_pages: 94,
      rfp_filename: 'wapda_grid_station.pdf',
      rfp_text: 'sample',
      notes: 'High-priority energy grid station proposal. Focus on solar integration.'
    },
    {
      bid_name: 'FBR National Data Center Migration',
      client: 'FBR',
      sector: 'IT Services',
      budget: 'PKR 450M',
      status: 'in_progress',
      deadline: '2026-07-02',
      issued_by: 'Federal Board of Revenue',
      customer_type: 'Federal Govt',
      doc_pages: 180,
      rfp_filename: 'fbr_datacenter_migration.docx',
      rfp_text: 'sample',
      notes: 'Requires ISO 27001 certification. Security is critical.'
    },
    {
      bid_name: 'HEC LMS Cloud Deployment',
      client: 'HEC',
      sector: 'Education',
      budget: 'PKR 85M',
      status: 'in_progress',
      deadline: '2026-06-30',
      issued_by: 'Higher Education Commission',
      customer_type: 'Federal Govt',
      doc_pages: 64,
      rfp_filename: 'hec_lms_cloud.pdf',
      rfp_text: 'sample',
      notes: 'Deploy customized LMS for national universities.'
    },
    {
      bid_name: 'NHA Highway Safety Systems',
      client: 'NHA',
      sector: 'Construction',
      budget: 'PKR 290M',
      status: 'in_review',
      deadline: '2026-06-18',
      issued_by: 'National Highway Authority',
      customer_type: 'Federal Govt',
      doc_pages: 112,
      rfp_filename: 'nha_highway_safety.pdf',
      rfp_text: 'sample',
      notes: 'Proposal is currently undergoing final SME review.'
    },
    {
      bid_name: 'PIMS Hospital IT Infrastructure',
      client: 'PIMS',
      sector: 'Healthcare',
      budget: 'PKR 180M',
      status: 'in_review',
      deadline: '2026-06-21',
      issued_by: 'Pakistan Institute of Medical Sciences',
      customer_type: 'Federal Govt',
      doc_pages: 145,
      rfp_filename: 'pims_hospital_it.pdf',
      rfp_text: 'sample',
      notes: 'Requires CMMI L3 and integration with legacy health systems.'
    },
    {
      bid_name: 'SBP Mobile Banking Security Audit',
      client: 'SBP',
      sector: 'Telecom', // Mapped to Telecom/Finance
      budget: 'PKR 45M',
      status: 'ready',
      deadline: '2026-06-15',
      issued_by: 'State Bank of Pakistan',
      customer_type: 'Federal Govt',
      doc_pages: 52,
      rfp_filename: 'sbp_security_audit.pdf',
      rfp_text: 'sample',
      notes: 'Fully drafted and approved by executive leadership. Ready for submission.'
    },
    {
      bid_name: 'FWO Rawalpindi Ring Road Phase 2',
      client: 'FWO',
      sector: 'Construction',
      budget: 'PKR 1200M',
      status: 'submitted',
      deadline: '2026-05-10',
      issued_by: 'Frontier Works Organisation',
      customer_type: 'Provincial Govt',
      doc_pages: 310,
      rfp_filename: 'fwo_ring_road.pdf',
      rfp_text: 'sample',
      notes: 'Submitted on 2026-05-09. Awaiting results.'
    },
    {
      bid_name: 'Jazz ERP Consolidation',
      client: 'Jazz',
      sector: 'Telecom',
      budget: 'PKR 120M',
      status: 'won',
      deadline: '2026-04-12',
      issued_by: 'Mobilink Jazz Pakistan',
      customer_type: 'Private Sector',
      doc_pages: 95,
      rfp_filename: 'jazz_erp_consolidation.pdf',
      rfp_text: 'sample',
      notes: 'Successfully won. Kickoff meeting scheduled.'
    }
  ];

  const insertBid = db.prepare(`
    INSERT INTO bids (bid_name, client, sector, budget, status, deadline, issued_by, customer_type, doc_pages, rfp_filename, rfp_text, notes, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const bid of activeBids) {
    const info = insertBid.run(
      bid.bid_name,
      bid.client,
      bid.sector,
      bid.budget,
      bid.status,
      bid.deadline,
      bid.issued_by,
      bid.customer_type,
      bid.doc_pages,
      bid.rfp_filename,
      bid.rfp_text,
      bid.notes,
      now,
      now
    );

    const newBidId = info.lastInsertRowid;

    // Seed mock compliance for in_review, ready, submitted, won bids
    if (['in_review', 'ready', 'submitted', 'won'].includes(bid.status)) {
      const isWon = bid.status === 'won';
      const complianceScore = isWon ? 92 : 88;
      const metCount = isWon ? 12 : 10;
      const partialCount = isWon ? 1 : 2;
      const missingCount = isWon ? 0 : 1;
      const totalReqs = metCount + partialCount + missingCount;

      db.prepare(`
        INSERT INTO bid_compliance (bid_id, total_requirements, met_count, partial_count, missing_count, compliance_score, mandatory_total, mandatory_met, mandatory_missing, risk_level, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        newBidId,
        totalReqs,
        metCount,
        partialCount,
        missingCount,
        complianceScore,
        6, // mandatory total
        isWon ? 6 : 5, // mandatory met
        isWon ? 0 : 1, // mandatory missing
        isWon ? 'low' : 'medium',
        now
      );

      // Seed mock scoring
      const prob = isWon ? 85 : (bid.status === 'ready' ? 76 : 64);
      const rec = prob > 60 ? 'GO' : 'REVIEW';
      db.prepare(`
        INSERT INTO bid_scoring (bid_id, technical_score, financial_score, market_score, strategic_score, risk_score, total_win_probability, go_nogo_recommendation, reasoning, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        newBidId,
        isWon ? 88 : 80, // technical
        isWon ? 82 : 75, // financial
        isWon ? 90 : 82, // market
        isWon ? 85 : 78, // strategic
        isWon ? 80 : 70, // risk
        prob,
        rec,
        `Strong capability alignment for domain '${bid.sector}'. Technical score is excellent. Proven history with client '${bid.client}'. Suggest proceeding with high-quality submission.`,
        now
      );

      // Seed mock requirements
      const requirements = [
        { text: 'Must deploy secure database clustering', type: 'mandatory', cat: 'technical' },
        { text: 'ISO 27001 Certification required', type: 'mandatory', cat: 'compliance' },
        { text: 'Previous government experience is preferred', type: 'optional', cat: 'technical' },
        { text: 'Quote must include 12 months support warranty', type: 'mandatory', cat: 'commercial' }
      ];

      const insertReq = db.prepare(`
        INSERT INTO bid_requirements (bid_id, requirement_text, requirement_type, category, evaluation_weight, status, evidence_text, relevance_score, remediation, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      for (const req of requirements) {
        insertReq.run(
          newBidId,
          req.text,
          req.type,
          req.cat,
          10, // default evaluation weight
          'met',
          'Successfully matched with past project CAP-001 (Cybersecurity) which highlights high availability database configurations and active ISO 27001 compliance.',
          85,
          'No remediation required.',
          now
        );
      }

      // Seed mock sections
      const sections = [
        { name: 'Executive Summary', order: 1, content: 'This proposal details the deployment approach...' },
        { name: 'Technical Solution Design', order: 2, content: 'Our design implements modern microservices architecture...' },
        { name: 'Compliance Checklist Matrix', order: 3, content: 'We comply with 100% of all specifications...' }
      ];

      const insertSec = db.prepare(`
        INSERT INTO bid_sections (bid_id, section_name, section_order, content, ai_generated, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);

      for (const sec of sections) {
        insertSec.run(newBidId, sec.name, sec.order, sec.content, 1, 'approved', now, now);
      }
    }
  }
}

export function ensureSeeded() {
  try {
    seedDatabase();
  } catch (err) {
    console.error('Error during automatic database seeding:', err);
  }
}
