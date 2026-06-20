import { Bid, BidRequirement, BidCompliance, BidHistory, ScoringResult, GoNoGo } from '../types';

export function calculateScore(
  compliance: BidCompliance,
  bid: Partial<Bid>,
  requirements: BidRequirement[],
  history: BidHistory[]
): ScoringResult {
  // 1. Technical Score (30%) - weighted based on requirement status
  // met = 100%, partial = 50%, missing = 0%
  const techReqs = requirements.filter(r => r.category === 'technical');
  let technicalScore = 70; // default
  if (techReqs.length > 0) {
    let totalWeight = 0;
    let earnedScore = 0;
    techReqs.forEach(r => {
      totalWeight += r.evaluation_weight;
      let multiplier = 0;
      if (r.status === 'met') multiplier = 1.0;
      else if (r.status === 'partial') multiplier = 0.5;
      earnedScore += r.evaluation_weight * multiplier;
    });
    technicalScore = totalWeight > 0 ? (earnedScore / totalWeight) * 100 : 70;
  }

  // 2. Financial Score (25%) - compare budget to historic winning budgets in this sector
  const sectorHistory = history.filter(h => h.sector.toLowerCase() === bid.sector?.toLowerCase());
  const winningSectorHistory = sectorHistory.filter(h => h.outcome === 'Win');
  
  let financialScore = 65; // default
  const bidBudgetVal = parseBudgetValue(bid.budget || '');
  
  if (winningSectorHistory.length > 0) {
    const avgWinningBudget = winningSectorHistory.reduce((acc, h) => acc + parseBudgetValue(h.budget), 0) / winningSectorHistory.length;
    // If budget is within 50% of the average winning budget, score highly
    const ratio = bidBudgetVal / (avgWinningBudget || 1);
    if (ratio >= 0.6 && ratio <= 1.5) {
      financialScore = 90;
    } else if (ratio < 0.6) {
      financialScore = 75; // small budget, easy to deliver
    } else {
      financialScore = 55; // very large budget, higher delivery risk / harder to win
    }
  } else if (bidBudgetVal > 0) {
    // If no sector history, rate based on sizing
    if (bidBudgetVal < 20) financialScore = 80;
    else if (bidBudgetVal < 100) financialScore = 70;
    else financialScore = 55;
  }

  // 3. Market Score (20%) - Win rate in this sector
  let marketScore = 50; // default
  if (sectorHistory.length > 0) {
    const wins = sectorHistory.filter(h => h.outcome === 'Win').length;
    marketScore = (wins / sectorHistory.length) * 100;
  } else {
    // Overall win rate
    const wins = history.filter(h => h.outcome === 'Win').length;
    marketScore = history.length > 0 ? (wins / history.length) * 100 : 50;
  }

  // 4. Strategic Score (15%) - familiarity with client
  let strategicScore = 60; // default
  const clientHistory = history.filter(h => h.client.toLowerCase() === bid.client?.toLowerCase());
  
  let clientWins = 0;
  if (clientHistory.length > 0) {
    const clientWinRate = (clientHistory.filter(h => h.outcome === 'Win').length / clientHistory.length) * 100;
    clientWins = clientHistory.filter(h => h.outcome === 'Win').length;
    strategicScore = 40 + (clientWinRate * 0.6); // heavily weight client win history
  }

  // 5. Risk Score (10%) - based on missing compliance/legal requirements, overall gaps, and mandatory misses
  let riskScore = 100;
  // Deduct for missing mandatory requirements
  const missingMandatory = compliance.mandatory_missing;
  riskScore -= missingMandatory * 25; // 25% deduction per missing mandatory requirement
  
  // Deduct for partial compliance/missing compliance in general
  const complianceGaps = compliance.partial_count + compliance.missing_count;
  riskScore -= complianceGaps * 5;
  
  // Ensure risk score is between 0 and 100
  riskScore = Math.max(0, Math.min(100, riskScore));

  // --- Calculate Weighted Win Probability ---
  const total_win_probability = Math.round(
    (technicalScore * 0.30) +
    (financialScore * 0.25) +
    (marketScore * 0.20) +
    (strategicScore * 0.15) +
    (riskScore * 0.10)
  );

  // Determine Go/No-Go Recommendation
  let go_nogo: GoNoGo = 'REVIEW';
  let reasoning = '';

  if (compliance.mandatory_missing > 0) {
    go_nogo = 'NO-GO';
    reasoning = `NO-GO Recommendation due to ${compliance.mandatory_missing} missing mandatory requirement(s), including compliance criteria. Standard policy forbids bidding on contracts with unfulfilled mandatory prerequisites.`;
  } else if (total_win_probability >= 75) {
    go_nogo = 'GO';
    reasoning = `GO Recommendation. High win probability of ${total_win_probability}% driven by strong capability alignment (${Math.round(technicalScore)}% technical score), solid historical performance in the ${bid.sector} sector (${Math.round(marketScore)}% win rate), and acceptable delivery risk profile.`;
  } else if (total_win_probability < 55) {
    go_nogo = 'NO-GO';
    reasoning = `NO-GO Recommendation. Low overall win probability (${total_win_probability}%). Key risks include high compliance gaps (${complianceGaps} gaps total), low historic success with client ${bid.client}, and lack of competitive past projects matching this scope.`;
  } else {
    go_nogo = 'REVIEW';
    reasoning = `REVIEW Recommendation. The project has potential but carries moderate risk (Win Probability: ${total_win_probability}%). We have strong technical capabilities but require remediation for ${complianceGaps} requirements. Suggest reviewing resource availability and pricing margins before finalizing bid decision.`;
  }

  return {
    technical_score: Math.round(technicalScore),
    financial_score: Math.round(financialScore),
    market_score: Math.round(marketScore),
    strategic_score: Math.round(strategicScore),
    risk_score: Math.round(riskScore),
    total_win_probability,
    go_nogo: go_nogo,
    reasoning
  };
}

// Local helper to parse budget strings (duplicate of db.ts helper for decoupling)
function parseBudgetValue(budgetStr: string): number {
  if (!budgetStr) return 0;
  const numMatch = budgetStr.match(/[\d\.]+/);
  if (!numMatch) return 0;
  const num = parseFloat(numMatch[0]);
  if (budgetStr.toUpperCase().includes('B')) {
    return num * 1000;
  }
  return num;
}
