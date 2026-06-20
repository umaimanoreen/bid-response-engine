import Database from 'better-sqlite3';
import * as xlsx from 'xlsx';
import * as path from 'path';
import * as fs from 'fs';
import { 
  Bid, BidStatus, BidRequirement, BidCompliance, BidScoring, BidSection, 
  Capability, BidHistory, DashboardData, AnalyticsData, BidSummary, BidDetail 
} from './types';

const DB_PATH = path.join(process.cwd(), 'bre.db');

let dbInstance: Database.Database | null = null;

export function getDb(): Database.Database {
  if (dbInstance) return dbInstance;

  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  
  // Create tables if they do not exist
  db.exec(`
    CREATE TABLE IF NOT EXISTS bids (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bid_name TEXT NOT NULL,
      client TEXT NOT NULL,
      sector TEXT NOT NULL,
      budget TEXT NOT NULL,
      status TEXT NOT NULL,
      deadline TEXT NOT NULL,
      issued_by TEXT NOT NULL,
      customer_type TEXT NOT NULL,
      doc_pages INTEGER NOT NULL,
      rfp_filename TEXT NOT NULL,
      rfp_text TEXT NOT NULL,
      notes TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS bid_requirements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bid_id INTEGER NOT NULL,
      requirement_text TEXT NOT NULL,
      requirement_type TEXT NOT NULL,
      category TEXT NOT NULL,
      evaluation_weight REAL NOT NULL,
      status TEXT NOT NULL,
      evidence_text TEXT NOT NULL,
      relevance_score REAL NOT NULL,
      remediation TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (bid_id) REFERENCES bids(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS bid_compliance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bid_id INTEGER UNIQUE NOT NULL,
      total_requirements INTEGER NOT NULL,
      met_count INTEGER NOT NULL,
      partial_count INTEGER NOT NULL,
      missing_count INTEGER NOT NULL,
      compliance_score REAL NOT NULL,
      mandatory_total INTEGER NOT NULL,
      mandatory_met INTEGER NOT NULL,
      mandatory_missing INTEGER NOT NULL,
      risk_level TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (bid_id) REFERENCES bids(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS bid_scoring (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bid_id INTEGER UNIQUE NOT NULL,
      technical_score REAL NOT NULL,
      financial_score REAL NOT NULL,
      market_score REAL NOT NULL,
      strategic_score REAL NOT NULL,
      risk_score REAL NOT NULL,
      total_win_probability REAL NOT NULL,
      go_nogo_recommendation TEXT NOT NULL,
      reasoning TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (bid_id) REFERENCES bids(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS bid_sections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bid_id INTEGER NOT NULL,
      section_name TEXT NOT NULL,
      section_order INTEGER NOT NULL,
      content TEXT NOT NULL,
      ai_generated INTEGER NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (bid_id) REFERENCES bids(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS capabilities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cap_id TEXT NOT NULL,
      domain TEXT NOT NULL,
      project_summary TEXT NOT NULL,
      certification TEXT NOT NULL,
      year_completed INTEGER NOT NULL,
      contract_value TEXT NOT NULL,
      duration_months INTEGER NOT NULL,
      client_type TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS bid_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bid_id_ref TEXT NOT NULL,
      client TEXT NOT NULL,
      sector TEXT NOT NULL,
      budget TEXT NOT NULL,
      score REAL NOT NULL,
      outcome TEXT NOT NULL,
      response_time_hrs REAL NOT NULL,
      compliance_pct REAL NOT NULL,
      doc_pages INTEGER NOT NULL,
      gaps_found INTEGER NOT NULL,
      bid_manager TEXT NOT NULL,
      submission_date TEXT NOT NULL
    );
  `);

  dbInstance = db;
  return db;
}



// --- DB Helper Functions ---

export function getAllBids(): BidSummary[] {
  const db = getDb();
  const stmt = db.prepare(`
    SELECT 
      b.id, b.bid_name, b.client, b.sector, b.budget, b.status, b.deadline,
      s.total_win_probability as win_probability,
      c.compliance_score
    FROM bids b
    LEFT JOIN bid_scoring s ON b.id = s.bid_id
    LEFT JOIN bid_compliance c ON b.id = c.bid_id
    ORDER BY b.created_at DESC
  `);
  return stmt.all() as any[];
}

export function getBidById(id: number): BidDetail | null {
  const db = getDb();
  const bid = db.prepare('SELECT * FROM bids WHERE id = ?').get(id) as Bid | undefined;
  if (!bid) return null;

  const requirements = db.prepare('SELECT * FROM bid_requirements WHERE bid_id = ?').all(id) as BidRequirement[];
  const compliance = db.prepare('SELECT * FROM bid_compliance WHERE bid_id = ?').get(id) as BidCompliance | undefined;
  const scoring = db.prepare('SELECT * FROM bid_scoring WHERE bid_id = ?').get(id) as BidScoring | undefined;
  const sections = db.prepare('SELECT * FROM bid_sections WHERE bid_id = ? ORDER BY section_order ASC').all(id) as BidSection[];

  return {
    ...bid,
    requirements,
    compliance: compliance || null,
    scoring: scoring || null,
    sections
  };
}

export function createBid(bid: Omit<Bid, 'id' | 'created_at' | 'updated_at'>): number {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO bids (
      bid_name, client, sector, budget, status, deadline, 
      issued_by, customer_type, doc_pages, rfp_filename, rfp_text, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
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
    bid.notes
  );
  return result.lastInsertRowid as number;
}

export function updateBid(id: number, fields: Partial<Bid>): boolean {
  const db = getDb();
  const keys = Object.keys(fields).filter(k => k !== 'id' && k !== 'created_at' && k !== 'updated_at');
  if (keys.length === 0) return false;

  const setClause = keys.map(k => `${k} = ?`).join(', ');
  const values = keys.map(k => (fields as any)[k]);
  
  const stmt = db.prepare(`
    UPDATE bids 
    SET ${setClause}, updated_at = CURRENT_TIMESTAMP 
    WHERE id = ?
  `);
  const result = stmt.run(...values, id);
  return result.changes > 0;
}

export function deleteBid(id: number): boolean {
  const db = getDb();
  // ON DELETE CASCADE takes care of other tables
  const result = db.prepare('DELETE FROM bids WHERE id = ?').run(id);
  return result.changes > 0;
}

export function getAllCapabilities(): Capability[] {
  const db = getDb();
  return db.prepare('SELECT * FROM capabilities ORDER BY cap_id ASC').all() as Capability[];
}

export function getBidHistory(): BidHistory[] {
  const db = getDb();
  return db.prepare('SELECT * FROM bid_history ORDER BY id DESC').all() as BidHistory[];
}

export function saveAnalysisResults(
  bidId: number, 
  requirements: Omit<BidRequirement, 'id' | 'bid_id' | 'created_at'>[], 
  compliance: Omit<BidCompliance, 'id' | 'bid_id' | 'created_at'>, 
  scoring: Omit<BidScoring, 'id' | 'bid_id' | 'created_at'>, 
  sections: Omit<BidSection, 'id' | 'bid_id' | 'created_at' | 'updated_at'>[]
) {
  const db = getDb();
  
  const transaction = db.transaction(() => {
    // Delete existing
    db.prepare('DELETE FROM bid_requirements WHERE bid_id = ?').run(bidId);
    db.prepare('DELETE FROM bid_compliance WHERE bid_id = ?').run(bidId);
    db.prepare('DELETE FROM bid_scoring WHERE bid_id = ?').run(bidId);
    db.prepare('DELETE FROM bid_sections WHERE bid_id = ?').run(bidId);

    // Insert requirements
    const reqInsert = db.prepare(`
      INSERT INTO bid_requirements (
        bid_id, requirement_text, requirement_type, category, 
        evaluation_weight, status, evidence_text, relevance_score, remediation
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const req of requirements) {
      reqInsert.run(
        bidId, req.requirement_text, req.requirement_type, req.category,
        req.evaluation_weight, req.status, req.evidence_text, req.relevance_score, req.remediation || ''
      );
    }

    // Insert compliance
    db.prepare(`
      INSERT INTO bid_compliance (
        bid_id, total_requirements, met_count, partial_count, missing_count,
        compliance_score, mandatory_total, mandatory_met, mandatory_missing, risk_level
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      bidId, compliance.total_requirements, compliance.met_count, compliance.partial_count, compliance.missing_count,
      compliance.compliance_score, compliance.mandatory_total, compliance.mandatory_met, compliance.mandatory_missing,
      compliance.risk_level
    );

    // Insert scoring
    db.prepare(`
      INSERT INTO bid_scoring (
        bid_id, technical_score, financial_score, market_score, strategic_score,
        risk_score, total_win_probability, go_nogo_recommendation, reasoning
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      bidId, scoring.technical_score, scoring.financial_score, scoring.market_score, scoring.strategic_score,
      scoring.risk_score, scoring.total_win_probability, scoring.go_nogo_recommendation, scoring.reasoning
    );

    // Insert sections
    const sectionInsert = db.prepare(`
      INSERT INTO bid_sections (
        bid_id, section_name, section_order, content, ai_generated, status
      ) VALUES (?, ?, ?, ?, ?, ?)
    `);
    for (const sec of sections) {
      sectionInsert.run(
        bidId, sec.section_name, sec.section_order, sec.content,
        sec.ai_generated ? 1 : 0, sec.status
      );
    }
  });

  transaction();
}

export function getDashboardData(): DashboardData {
  const db = getDb();
  
  // Active means anything that's draft, analyzing, in_progress, in_review, ready
  const summaryStmt = db.prepare(`
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN status IN ('draft', 'analyzing', 'in_progress', 'in_review') THEN 1 ELSE 0 END) as inProgress,
      SUM(CASE WHEN status = 'ready' THEN 1 ELSE 0 END) as ready,
      SUM(CASE WHEN status = 'submitted' THEN 1 ELSE 0 END) as submitted,
      SUM(CASE WHEN status = 'won' THEN 1 ELSE 0 END) as won,
      SUM(CASE WHEN status = 'lost' THEN 1 ELSE 0 END) as lost
    FROM bids
  `);
  
  const summary = (summaryStmt.get() as any) || { total: 0, inProgress: 0, ready: 0, submitted: 0, won: 0, lost: 0 };
  
  // Calculate average win probability for active bids
  const avgWinStmt = db.prepare(`
    SELECT AVG(s.total_win_probability) as avgWinProb
    FROM bids b
    JOIN bid_scoring s ON b.id = s.bid_id
    WHERE b.status NOT IN ('won', 'lost')
  `);
  const avgWinResult = avgWinStmt.get() as any;
  const avgWinProb = avgWinResult?.avgWinProb || 65; // fallback default
  
  // Total pipeline value - sum of budgets for active bids. We need to parse the budget text (e.g. "PKR 50M", "100M")
  const activeBudgetsStmt = db.prepare(`
    SELECT budget FROM bids WHERE status NOT IN ('won', 'lost')
  `);
  const budgets = activeBudgetsStmt.all() as { budget: string }[];
  let totalPipelineVal = 0;
  for (const b of budgets) {
    const val = parseBudgetValue(b.budget);
    totalPipelineVal += val;
  }
  
  const pipelineValue = `PKR ${totalPipelineVal.toFixed(1)}M`;

  const allBidsList = getAllBids();
  
  // Deadlines
  const upcomingDeadlines = allBidsList
    .filter(b => b.status !== 'won' && b.status !== 'lost')
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 5);

  const recentBids = allBidsList.slice(0, 5);

  // Kanban
  const kanban = {
    in_progress: allBidsList.filter(b => b.status === 'in_progress' || b.status === 'draft' || b.status === 'analyzing'),
    in_review: allBidsList.filter(b => b.status === 'in_review'),
    ready: allBidsList.filter(b => b.status === 'ready'),
    submitted: allBidsList.filter(b => b.status === 'submitted')
  };

  return {
    summary: {
      total: summary.total || 0,
      inProgress: summary.inProgress || 0,
      ready: summary.ready || 0,
      submitted: summary.submitted || 0,
      won: summary.won || 0,
      lost: summary.lost || 0,
      pipelineValue,
      avgWinProb: Math.round(avgWinProb)
    },
    upcomingDeadlines,
    recentBids,
    kanban
  };
}

export function getAnalyticsData(): AnalyticsData {
  const db = getDb();
  
  const history = getBidHistory();
  const totalBids = history.length;
  const wonBids = history.filter(h => h.outcome === 'Win').length;
  const lostBids = history.filter(h => h.outcome === 'Loss').length;
  const winRate = totalBids > 0 ? (wonBids / totalBids) * 100 : 0;
  
  // Averages
  const avgWinProbability = history.reduce((acc, h) => acc + h.score, 0) / (totalBids || 1);
  const avgComplianceScore = history.reduce((acc, h) => acc + h.compliance_pct, 0) / (totalBids || 1);
  const avgResponseTime = history.reduce((acc, h) => acc + h.response_time_hrs, 0) / (totalBids || 1);
  const avgGapsFound = history.reduce((acc, h) => acc + h.gaps_found, 0) / (totalBids || 1);

  // Total Pipeline Value from history
  let totalPipelineVal = 0;
  for (const h of history) {
    totalPipelineVal += parseBudgetValue(h.budget);
  }
  const totalPipelineValue = `PKR ${totalPipelineVal.toFixed(1)}M`;

  // Sector breakdown
  const sectorsMap: Record<string, { wins: number; losses: number; total: number }> = {};
  for (const h of history) {
    if (!sectorsMap[h.sector]) {
      sectorsMap[h.sector] = { wins: 0, losses: 0, total: 0 };
    }
    sectorsMap[h.sector].total++;
    if (h.outcome === 'Win') {
      sectorsMap[h.sector].wins++;
    } else {
      sectorsMap[h.sector].losses++;
    }
  }
  const sectorBreakdown = Object.entries(sectorsMap).map(([sector, stats]) => ({
    sector,
    wins: stats.wins,
    losses: stats.losses,
    total: stats.total,
    winRate: Math.round((stats.wins / stats.total) * 100)
  }));

  // Manager performance
  const managerMap: Record<string, { wins: number; losses: number; total: number }> = {};
  for (const h of history) {
    if (!managerMap[h.bid_manager]) {
      managerMap[h.bid_manager] = { wins: 0, losses: 0, total: 0 };
    }
    managerMap[h.bid_manager].total++;
    if (h.outcome === 'Win') {
      managerMap[h.bid_manager].wins++;
    } else {
      managerMap[h.bid_manager].losses++;
    }
  }
  const managerPerformance = Object.entries(managerMap).map(([manager, stats]) => ({
    manager,
    wins: stats.wins,
    losses: stats.losses,
    total: stats.total,
    winRate: Math.round((stats.wins / stats.total) * 100)
  }));

  // Monthly trends (mocked / sorted by date from history)
  const monthlyMap: Record<string, { bids: number; wins: number }> = {};
  for (const h of history) {
    // Format date string to YYYY-MM
    if (h.submission_date) {
      const month = h.submission_date.substring(0, 7); // "2025-02"
      if (!monthlyMap[month]) {
        monthlyMap[month] = { bids: 0, wins: 0 };
      }
      monthlyMap[month].bids++;
      if (h.outcome === 'Win') monthlyMap[month].wins++;
    }
  }
  
  const monthlyTrend = Object.entries(monthlyMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, stats]) => ({
      month: formatMonthName(month),
      bids: stats.bids,
      wins: stats.wins
    }))
    .slice(-8); // last 8 months

  // Compliance Distribution
  const complianceRanges = [
    { range: '90-100%', min: 90, max: 100, count: 0 },
    { range: '75-89%', min: 75, max: 89, count: 0 },
    { range: '60-74%', min: 60, max: 74, count: 0 },
    { range: 'Under 60%', min: 0, max: 59, count: 0 }
  ];
  for (const h of history) {
    const comp = h.compliance_pct;
    for (const range of complianceRanges) {
      if (comp >= range.min && comp <= range.max) {
        range.count++;
        break;
      }
    }
  }
  const complianceDistribution = complianceRanges.map(r => ({
    range: r.range,
    count: r.count
  }));

  return {
    totalBids,
    activeBids: db.prepare("SELECT COUNT(*) as count FROM bids WHERE status NOT IN ('won', 'lost')").get() as any ? (db.prepare("SELECT COUNT(*) as count FROM bids WHERE status NOT IN ('won', 'lost')").get() as any).count : 0,
    wonBids,
    lostBids,
    avgWinProbability: Math.round(avgWinProbability),
    avgComplianceScore: Math.round(avgComplianceScore),
    totalPipelineValue,
    winRate: Math.round(winRate),
    sectorBreakdown,
    managerPerformance,
    monthlyTrend,
    complianceDistribution,
    avgResponseTime: Math.round(avgResponseTime * 10) / 10,
    avgGapsFound: Math.round(avgGapsFound * 10) / 10
  };
}

// Helpers
function parseBudgetValue(budgetStr: string): number {
  if (!budgetStr) return 0;
  // Match PKR 22M or PKR 1.5B or just digits
  const numMatch = budgetStr.match(/[\d\.]+/);
  if (!numMatch) return 0;
  const num = parseFloat(numMatch[0]);
  if (budgetStr.toUpperCase().includes('B')) {
    return num * 1000; // convert B to M
  }
  return num;
}

function formatMonthName(yearMonthStr: string): string {
  const [year, month] = yearMonthStr.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthIdx = parseInt(month, 10) - 1;
  return `${months[monthIdx]} ${year.substring(2)}`;
}
