import { parseDocument } from './parser';
import { extractRequirements } from './extractor';
import { matchCapabilities } from './matcher';
import { analyzeCompliance } from './compliance';
import { calculateScore } from './scorer';
import { generateProposal } from './proposal';
import { 
  getAllCapabilities, 
  getBidHistory, 
  saveAnalysisResults, 
  getBidById, 
  updateBid 
} from '../db';
import { 
  BidRequirement, 
  BidCompliance, 
  BidScoring, 
  BidSection, 
  BidDetail,
  Bid
} from '../types';

export interface AnalysisOutput {
  metadata: ReturnType<typeof parseDocument>;
  requirements: Omit<BidRequirement, 'id' | 'bid_id' | 'created_at'>[];
  compliance: Omit<BidCompliance, 'id' | 'bid_id' | 'created_at'>;
  scoring: Omit<BidScoring, 'id' | 'bid_id' | 'created_at'>;
  sections: Omit<BidSection, 'id' | 'bid_id' | 'created_at' | 'updated_at'>[];
}

export function analyzeRFP(rfpText: string, bidId?: number): AnalysisOutput {
  console.log(`Starting RFP Analysis (BidID: ${bidId || 'unsaved'})...`);
  
  // 1. Extract Metadata
  const metadata = parseDocument(rfpText);
  
  // 2. Extract Requirements
  const extractedReqs = extractRequirements(rfpText);
  console.log(`Extracted ${extractedReqs.length} requirements.`);

  // 3. Load Capabilities from Database
  const capabilities = getAllCapabilities();
  
  // 4. Match Capabilities
  const matchesMap = matchCapabilities(extractedReqs, capabilities);

  // 5. Analyze Compliance
  const complianceResults = analyzeCompliance(extractedReqs, matchesMap);
  
  // Compile compliance metrics
  const total_requirements = complianceResults.length;
  const met_count = complianceResults.filter(r => r.status === 'met').length;
  const partial_count = complianceResults.filter(r => r.status === 'partial').length;
  const missing_count = complianceResults.filter(r => r.status === 'missing').length;
  
  const compliance_score = total_requirements > 0 ? (met_count / total_requirements) * 100 : 0;
  
  const mandatoryReqs = extractedReqs.map((r, i) => ({ ...r, status: complianceResults[i].status })).filter(r => r.type === 'mandatory');
  const mandatory_total = mandatoryReqs.length;
  const mandatory_met = mandatoryReqs.filter(r => r.status === 'met').length;
  const mandatory_missing = mandatoryReqs.filter(r => r.status === 'missing').length;
  
  let risk_level: 'high' | 'medium' | 'low' = 'low';
  if (mandatory_missing > 0 || missing_count > 3) {
    risk_level = 'high';
  } else if (partial_count > 2 || missing_count > 0) {
    risk_level = 'medium';
  }

  const complianceData: Omit<BidCompliance, 'id' | 'bid_id' | 'created_at'> = {
    total_requirements,
    met_count,
    partial_count,
    missing_count,
    compliance_score: Math.round(compliance_score),
    mandatory_total,
    mandatory_met,
    mandatory_missing,
    risk_level
  };

  // Format requirements for database
  const requirementsData: Omit<BidRequirement, 'id' | 'bid_id' | 'created_at'>[] = extractedReqs.map((req, i) => {
    const res = complianceResults[i];
    return {
      requirement_text: req.text,
      requirement_type: req.type,
      category: req.category,
      evaluation_weight: req.weight,
      status: res.status,
      evidence_text: res.evidence,
      relevance_score: res.relevance_score,
      remediation: res.remediation
    };
  });

  // 6. Load History & Calculate Scoring
  const history = getBidHistory();
  const simulatedBid: Partial<Bid> = {
    sector: metadata.sector,
    client: metadata.issuer,
    budget: metadata.budget_max,
    customer_type: metadata.customer_type
  };
  
  const scoringDataRaw = calculateScore(complianceData as BidCompliance, simulatedBid, requirementsData as BidRequirement[], history);
  const scoringData: Omit<BidScoring, 'id' | 'bid_id' | 'created_at'> = {
    technical_score: scoringDataRaw.technical_score,
    financial_score: scoringDataRaw.financial_score,
    market_score: scoringDataRaw.market_score,
    strategic_score: scoringDataRaw.strategic_score,
    risk_score: scoringDataRaw.risk_score,
    total_win_probability: scoringDataRaw.total_win_probability,
    go_nogo_recommendation: scoringDataRaw.go_nogo,
    reasoning: scoringDataRaw.reasoning
  };

  // 7. Generate Proposal Sections
  const generatedProposalSections = generateProposal(simulatedBid, requirementsData as BidRequirement[], matchesMap, scoringDataRaw);
  const sectionsData: Omit<BidSection, 'id' | 'bid_id' | 'created_at' | 'updated_at'>[] = generatedProposalSections.map(sec => ({
    section_name: sec.name,
    section_order: sec.order,
    content: sec.content,
    ai_generated: true,
    status: 'draft'
  }));

  // 8. If bidId provided, save to DB and update the main Bid metadata (optional)
  if (bidId) {
    saveAnalysisResults(bidId, requirementsData, complianceData, scoringData, sectionsData);
    
    // Update main bid table with extracted details
    updateBid(bidId, {
      bid_name: metadata.title,
      client: metadata.issuer,
      sector: metadata.sector,
      budget: metadata.budget_max,
      customer_type: metadata.customer_type,
      doc_pages: metadata.pages,
      status: 'ready' // Set status to ready after successful analysis
    });
  }

  return {
    metadata,
    requirements: requirementsData,
    compliance: complianceData,
    scoring: scoringData,
    sections: sectionsData
  };
}
