// ============================================================
// BRE - Bid Response Engine: Core Type Definitions
// ============================================================

// --- Enums ---
export type BidStatus = 'draft' | 'analyzing' | 'in_progress' | 'in_review' | 'ready' | 'submitted' | 'won' | 'lost';
export type RequirementType = 'mandatory' | 'optional';
export type RequirementCategory = 'technical' | 'commercial' | 'legal' | 'compliance';
export type RequirementStatus = 'met' | 'partial' | 'missing';
export type RiskLevel = 'high' | 'medium' | 'low';
export type GoNoGo = 'GO' | 'NO-GO' | 'REVIEW';
export type ProposalTone = 'formal' | 'collaborative' | 'technical';

// --- Database Entities ---
export interface Bid {
  id: number;
  bid_name: string;
  client: string;
  sector: string;
  budget: string;
  status: BidStatus;
  deadline: string;
  issued_by: string;
  customer_type: string;
  doc_pages: number;
  rfp_filename: string;
  rfp_text: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface BidRequirement {
  id: number;
  bid_id: number;
  requirement_text: string;
  requirement_type: RequirementType;
  category: RequirementCategory;
  evaluation_weight: number;
  status: RequirementStatus;
  evidence_text: string;
  relevance_score: number;
  remediation: string;
  created_at: string;
}

export interface BidCompliance {
  id: number;
  bid_id: number;
  total_requirements: number;
  met_count: number;
  partial_count: number;
  missing_count: number;
  compliance_score: number;
  mandatory_total: number;
  mandatory_met: number;
  mandatory_missing: number;
  risk_level: RiskLevel;
  created_at: string;
}

export interface BidScoring {
  id: number;
  bid_id: number;
  technical_score: number;
  financial_score: number;
  market_score: number;
  strategic_score: number;
  risk_score: number;
  total_win_probability: number;
  go_nogo_recommendation: GoNoGo;
  reasoning: string;
  created_at: string;
}

export interface BidSection {
  id: number;
  bid_id: number;
  section_name: string;
  section_order: number;
  content: string;
  ai_generated: boolean;
  status: 'draft' | 'reviewed' | 'approved';
  created_at: string;
  updated_at: string;
}

export interface Capability {
  id: number;
  cap_id: string;
  domain: string;
  project_summary: string;
  certification: string;
  year_completed: number;
  contract_value: string;
  duration_months: number;
  client_type: string;
  created_at: string;
}

export interface BidHistory {
  id: number;
  bid_id_ref: string;
  client: string;
  sector: string;
  budget: string;
  score: number;
  outcome: 'Win' | 'Loss';
  response_time_hrs: number;
  compliance_pct: number;
  doc_pages: number;
  gaps_found: number;
  bid_manager: string;
  submission_date: string;
}

// --- API Response Types ---
export interface BidSummary {
  id: number;
  bid_name: string;
  client: string;
  sector: string;
  budget: string;
  status: BidStatus;
  deadline: string;
  win_probability: number | null;
  compliance_score: number | null;
  created_at: string;
}

export interface BidDetail extends Bid {
  requirements: BidRequirement[];
  compliance: BidCompliance | null;
  scoring: BidScoring | null;
  sections: BidSection[];
}

export interface AnalyticsData {
  totalBids: number;
  activeBids: number;
  wonBids: number;
  lostBids: number;
  avgWinProbability: number;
  avgComplianceScore: number;
  totalPipelineValue: string;
  winRate: number;
  sectorBreakdown: { sector: string; wins: number; losses: number; total: number; winRate: number }[];
  managerPerformance: { manager: string; wins: number; losses: number; total: number; winRate: number }[];
  monthlyTrend: { month: string; bids: number; wins: number }[];
  complianceDistribution: { range: string; count: number }[];
  avgResponseTime: number;
  avgGapsFound: number;
}

export interface DashboardData {
  summary: {
    total: number;
    inProgress: number;
    ready: number;
    submitted: number;
    won: number;
    lost: number;
    pipelineValue: string;
    avgWinProb: number;
  };
  upcomingDeadlines: BidSummary[];
  recentBids: BidSummary[];
  kanban: {
    in_progress: BidSummary[];
    in_review: BidSummary[];
    ready: BidSummary[];
    submitted: BidSummary[];
  };
}

// --- AI Engine Types ---
export interface ExtractedMetadata {
  title: string;
  issuer: string;
  deadline: string;
  budget_min: string;
  budget_max: string;
  pages: number;
  sector: string;
  customer_type: string;
}

export interface ExtractedRequirement {
  text: string;
  type: RequirementType;
  category: RequirementCategory;
  weight: number;
}

export interface CapabilityMatch {
  capability_id: number;
  cap_id: string;
  domain: string;
  project_summary: string;
  relevance_score: number;
  matched_keywords: string[];
}

export interface ComplianceResult {
  requirement_id: number;
  status: RequirementStatus;
  evidence: string;
  relevance_score: number;
  remediation: string;
}

export interface ProposalSection {
  name: string;
  order: number;
  content: string;
}

export interface ScoringResult {
  technical_score: number;
  financial_score: number;
  market_score: number;
  strategic_score: number;
  risk_score: number;
  total_win_probability: number;
  go_nogo: GoNoGo;
  reasoning: string;
}

export interface AnalysisProgress {
  step: string;
  progress: number;
  message: string;
  completed_steps: string[];
}
