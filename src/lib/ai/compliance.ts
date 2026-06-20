import { ExtractedRequirement, CapabilityMatch, RequirementStatus, ComplianceResult } from '../types';

export function analyzeCompliance(
  requirements: ExtractedRequirement[],
  matchesMap: Record<number, CapabilityMatch[]>
): ComplianceResult[] {
  return requirements.map((req, index) => {
    const matches = matchesMap[index] || [];
    const bestMatch = matches[0];
    
    let status: RequirementStatus = 'missing';
    let evidence = '';
    let relevance_score = 0;
    let remediation = '';
    
    if (bestMatch) {
      relevance_score = bestMatch.relevance_score;
      if (relevance_score >= 70) {
        status = 'met';
        evidence = `Met via project "${bestMatch.project_summary}" (ID: ${bestMatch.cap_id}) under domain ${bestMatch.domain} with relevance score of ${relevance_score}%.`;
      } else if (relevance_score >= 40) {
        status = 'partial';
        evidence = `Partially met via project "${bestMatch.project_summary}" (ID: ${bestMatch.cap_id}) with partial match on keywords: ${bestMatch.matched_keywords.join(', ')}.`;
        
        // Generate remediation
        if (req.category === 'compliance') {
          remediation = `Acquire necessary credentials/certifications or partner with a subcontractor who holds active ${req.text.match(/iso\s*\d+|cmmi|pmp/i)?.[0] || 'certifications'}.`;
        } else if (req.category === 'technical') {
          remediation = `Strengthen technical scope by hiring specialized contract developers or leveraging vendor support contracts to cover the technical gap.`;
        } else {
          remediation = `Review SLA terms and secure commitments from upstream providers to guarantee compliance.`;
        }
      }
    }
    
    if (status === 'missing') {
      evidence = `No direct match found in capability library for the specified requirement.`;
      
      // Generate remediation
      if (req.category === 'compliance') {
        remediation = `Establish joint venture (JV) or consortium with an entity possessing the required certifications, or fast-track certification process.`;
      } else if (req.category === 'legal') {
        remediation = `Consult legal counsel to negotiate the clause, or arrange for the necessary bank guarantees / security bonds immediately.`;
      } else if (req.category === 'commercial') {
        remediation = `Structure pricing to include a risk buffer, or request modification of the SLA requirements from the issuer.`;
      } else {
        remediation = `Acquire capability by partnering with an OEM / specialized vendor, or recruit technical experts in the domain.`;
      }
    }
    
    return {
      requirement_id: index,
      status,
      evidence,
      relevance_score,
      remediation
    };
  });
}
