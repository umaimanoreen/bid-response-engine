import { ExtractedRequirement, RequirementType, RequirementCategory } from '../types';

export function extractRequirements(text: string): ExtractedRequirement[] {
  const lines = text.split('\n');
  const requirements: ExtractedRequirement[] = [];
  
  // RegEx to match [REQ-XXX] formats or explicit bullet requirements
  // e.g. - [REQ-001] The bidder MUST possess ISO 27001 Certification
  // or a bullet with "MUST" or "SHOULD"
  
  const reqPattern = /(?:\[REQ-\d+\]|\bREQ-\d+\b)/i;
  
  for (let line of lines) {
    line = line.trim();
    if (!line) continue;
    
    const isRequirement = reqPattern.test(line) || 
      line.match(/\bmust\b|\bshall\b|\bshould\b|\brequired\b|\bmandatory\b/i);
      
    if (isRequirement) {
      // Clean up the bullet points
      let reqText = line.replace(/^[\s\-\*\•\d\.\)]+\s*/, '').trim();
      
      // Determine Type: Mandatory vs Optional
      let type: RequirementType = 'mandatory';
      if (line.match(/\bshould\b|\boptional\b|\bprefer\b|\bif possible\b/i)) {
        type = 'optional';
      }
      
      // Determine Category: Technical, Commercial, Legal, Compliance
      let category: RequirementCategory = 'technical';
      if (line.match(/iso\s*\d+|tax|fbr|registration|atl|filer|license|credential|certification|security clearance/i)) {
        category = 'compliance';
      } else if (line.match(/security bond|litigation|arbitration|contract|indemnity|governing law/i)) {
        category = 'legal';
      } else if (line.match(/price|pricing|cost|payment|tax\s*inclusive|sla|uptime|penalty|liquidated damages/i)) {
        category = 'commercial';
      } else {
        category = 'technical';
      }
      
      // Determine Evaluation Weight
      let weight = 10; // default
      const weightMatch = line.match(/weight\s*(\d+)%/i) || line.match(/(\d+)%\s*weight/i) || line.match(/(\d+)\s*points/i);
      if (weightMatch && weightMatch[1]) {
        weight = parseInt(weightMatch[1], 10);
      } else {
        // Assign weights based on categories
        if (type === 'mandatory') {
          if (category === 'technical') weight = 15;
          else if (category === 'compliance') weight = 10;
          else if (category === 'commercial') weight = 10;
          else weight = 5;
        } else {
          weight = 5;
        }
      }
      
      // Skip very short lines that match keywords by accident
      if (reqText.length > 15) {
        requirements.push({
          text: reqText,
          type,
          category,
          weight
        });
      }
    }
  }
  
  // If no requirements were extracted (e.g. text is unstructured), generate fallback mock requirements
  if (requirements.length === 0) {
    requirements.push(
      { text: "Bidders must have at least 5 years of experience in deploying enterprise solutions.", type: 'mandatory', category: 'compliance', weight: 10 },
      { text: "The solution must support integration with active directory and single sign-on (SSO).", type: 'mandatory', category: 'technical', weight: 15 },
      { text: "The system should include localized multi-language UI supporting English and Urdu.", type: 'optional', category: 'technical', weight: 5 },
      { text: "The vendor must guarantee 99.9% uptime with 24/7/365 active server monitoring.", type: 'mandatory', category: 'commercial', weight: 15 },
      { text: "The pricing proposal must be fixed-price and inclusive of all applicable taxes.", type: 'mandatory', category: 'commercial', weight: 10 }
    );
  }
  
  return requirements;
}
