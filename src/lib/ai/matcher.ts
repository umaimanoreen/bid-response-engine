import { ExtractedRequirement, Capability, CapabilityMatch } from '../types';

// Stop words to filter out before matching
const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'in', 'on', 'at', 'to', 'for', 'with', 'by', 'about', 'against', 'between', 'into', 'through',
  'during', 'before', 'after', 'above', 'below', 'from', 'up', 'down', 'in', 'out', 'off', 'over', 'under',
  'again', 'further', 'then', 'once', 'here', 'there', 'when', 'where', 'why', 'how', 'all', 'any', 'both',
  'each', 'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same', 'so',
  'than', 'too', 'very', 's', 't', 'can', 'will', 'just', 'don', 'should', 'now', 'must', 'required', 'bidder'
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2 && !STOP_WORDS.has(word));
}

export function matchCapabilities(
  requirements: ExtractedRequirement[],
  capabilities: Capability[]
): Record<number, CapabilityMatch[]> {
  const matches: Record<number, CapabilityMatch[]> = {};

  requirements.forEach((req, index) => {
    const reqTokens = tokenize(req.text);
    const reqMatches: CapabilityMatch[] = [];

    capabilities.forEach(cap => {
      const capSummaryTokens = tokenize(cap.project_summary);
      const capDomainTokens = tokenize(cap.domain);
      
      // Calculate intersection
      const matchedKeywordsSet = new Set<string>();
      
      reqTokens.forEach(token => {
        if (capSummaryTokens.includes(token) || capDomainTokens.includes(token)) {
          matchedKeywordsSet.add(token);
        }
      });
      
      const matchedKeywords = Array.from(matchedKeywordsSet);
      
      if (matchedKeywords.length > 0) {
        // Base score = percentage of requirement words matched
        let score = (matchedKeywords.length / reqTokens.length) * 100;
        
        // Boost score if the capability domain is highly relevant
        const domainMatch = req.text.toLowerCase().includes(cap.domain.toLowerCase()) || 
                            cap.domain.toLowerCase().includes(req.category.toLowerCase());
        if (domainMatch) {
          score += 30;
        }
        
        // Boost for certification matches (e.g. ISO 27001)
        if (cap.certification && cap.certification !== 'N/A') {
          if (req.text.toLowerCase().includes(cap.certification.toLowerCase())) {
            score += 40;
          }
        }
        
        // Cap score at 100
        score = Math.min(100, Math.round(score));
        
        // Only include if score exceeds threshold
        if (score > 15) {
          reqMatches.push({
            capability_id: cap.id,
            cap_id: cap.cap_id,
            domain: cap.domain,
            project_summary: cap.project_summary,
            relevance_score: score,
            matched_keywords: matchedKeywords
          });
        }
      }
    });

    // Sort matches by relevance score descending
    reqMatches.sort((a, b) => b.relevance_score - a.relevance_score);
    
    // Store matches (up to top 3 for each requirement)
    matches[index] = reqMatches.slice(0, 3);
  });

  return matches;
}
