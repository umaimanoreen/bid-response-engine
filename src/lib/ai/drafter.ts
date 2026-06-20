import { Bid, ExtractedRequirement, CapabilityMatch, ProposalSection } from '../types';

export function draftProposal(
  bid: { bid_name: string; client: string; sector: string; budget: string; issued_by: string },
  requirements: ExtractedRequirement[],
  matches: { [reqIndex: number]: CapabilityMatch[] }
): ProposalSection[] {
  const sections: ProposalSection[] = [];

  // 1. Executive Summary
  let execSummary = `## EXECUTIVE SUMMARY\n\n`;
  execSummary += `### 1.1 Project Overview\n`;
  execSummary += `This proposal is submitted by TEKROWE in response to the request for proposal issued by ${bid.issued_by} for the project titled "${bid.bid_name}". `;
  execSummary += `TEKROWE is pleased to submit this comprehensive bid proposal, designed to deliver high-availability systems, compliance assurance, and exceptional service quality. `;
  execSummary += `With an estimated project budget of ${bid.budget}, we have configured our solution to offer optimal value, scalability, and long-term sustainability.\n\n`;
  
  execSummary += `### 1.2 Our Core Approach\n`;
  execSummary += `Our approach is centered on deploying state-of-the-art standards aligned with the client's operational goals in the ${bid.sector} domain. `;
  execSummary += `We leverage our deep domain expertise, proven engineering methodologies, and an established library of successful deployments. `;
  execSummary += `Throughout this project, TEKROWE will apply strict quality controls, ISO-aligned information security practices, and a dedicated project management framework to ensure on-time and within-budget delivery.\n\n`;

  execSummary += `### 1.3 Key Strengths & Value Proposition\n`;
  execSummary += `- **Demonstrated Domain Excellence:** Proven record of success with similar requirements.\n`;
  execSummary += `- **Rapid Deployment Model:** Pre-engineered templates and framework modules reduce transition and implementation times by up to 40%.\n`;
  execSummary += `- **Robust Security & Quality Posture:** Built-in ISO 27001 standard practices and comprehensive risk management protocols.\n`;
  
  sections.push({ name: 'Executive Summary', order: 1, content: execSummary });

  // 2. Technical Approach
  let techApproach = `## TECHNICAL SOLUTION & METHODOLOGY\n\n`;
  techApproach += `### 2.1 Implementation Philosophy\n`;
  techApproach += `Our technical methodology is built on cloud-native patterns, robust container orchestration, and multi-region database failover configurations. `;
  techApproach += `We prioritize scalability, modular design, and loose coupling of components to ensure that future expansions can be executed without disrupting production workloads.\n\n`;

  techApproach += `### 2.2 Addressing Key Requirements\n`;
  
  // Highlight top 5 technical requirements and their matching evidence
  const techReqs = requirements.filter(r => r.category === 'technical').slice(0, 5);
  techReqs.forEach((req, idx) => {
    const reqIndex = requirements.indexOf(req);
    const reqMatches = matches[reqIndex] || [];
    const topMatch = reqMatches[0];

    techApproach += `#### 2.2.${idx + 1} System Requirement: "${req.text}"\n`;
    techApproach += `**Proposed Implementation:** We will implement this feature using standard production-grade frameworks. `;
    if (topMatch) {
      techApproach += `This approach is modeled after our successful deployment in project ${topMatch.cap_id} (${topMatch.domain}), where we achieved similar objectives. `;
      techApproach += `Specifically, we will deploy the following technical elements: ${topMatch.matched_keywords.join(', ') || 'modular service layers'}. `;
    } else {
      techApproach += `We will assign senior tech leads to configure and audit this system block using industry best practices.`;
    }
    techApproach += `\n\n`;
  });

  sections.push({ name: 'Technical Approach', order: 2, content: techApproach });

  // 3. Past Performance & Case Studies
  let pastPerf = `## PAST PERFORMANCE & CASE STUDIES\n\n`;
  pastPerf += `### 3.1 Overview of Credentials\n`;
  pastPerf += `TEKROWE has successfully completed multiple contracts of comparable scale and complexity. Below, we highlight key reference projects from our capability library that demonstrate our capacity to deliver the requirements specified in this RFP.\n\n`;

  // Grab unique capability matches from the first few requirements
  const uniqueCaps = new Map<number, CapabilityMatch>();
  requirements.forEach((_, index) => {
    const reqMatches = matches[index] || [];
    if (reqMatches[0] && uniqueCaps.size < 3) {
      uniqueCaps.set(reqMatches[0].capability_id, reqMatches[0]);
    }
  });

  let capIdx = 1;
  uniqueCaps.forEach((cap) => {
    pastPerf += `### 3.2.${capIdx} Project Reference: ${cap.cap_id} - ${cap.domain}\n`;
    pastPerf += `**Summary of Works:** ${cap.project_summary}\n`;
    pastPerf += `- **Domain Area:** ${cap.domain}\n`;
    pastPerf += `- **Key Technologies & Standards:** ${cap.matched_keywords.join(', ') || 'General engineering standards'}\n`;
    pastPerf += `- **Delivery Framework:** Delivered on schedule, satisfying all service level agreements (SLAs).\n\n`;
    capIdx++;
  });

  sections.push({ name: 'Past Performance', order: 3, content: pastPerf });

  // 4. Compliance & SLA Statement
  let complianceSla = `## COMPLIANCE MATRIX & SLA STANDARDS\n\n`;
  complianceSla += `### 4.1 Compliance Statement\n`;
  complianceSla += `TEKROWE stands fully committed to complying with all mandatory technical, legal, and operational specifications outlined in this RFP. `;
  complianceSla += `We have performed a complete internal compliance review, mapping each specified requirement to our credentials and past deployment references.\n\n`;

  complianceSla += `### 4.2 Standard SLA Commitments\n`;
  complianceSla += `We commit to the following Service Level Agreements (SLAs) for post-implementation support:\n\n`;
  complianceSla += `| Severity | Description | Response Time | Resolution SLA |\n`;
  complianceSla += `| --- | --- | --- | --- |\n`;
  complianceSla += `| **S1 (Critical)** | Core system outage or data vulnerability | < 15 minutes | < 2 hours |\n`;
  complianceSla += `| **S2 (High)** | Degradation of critical feature | < 1 hour | < 8 hours |\n`;
  complianceSla += `| **S3 (Medium)** | Minor feature malfunction | < 4 hours | < 24 hours |\n`;
  complianceSla += `| **S4 (Low)** | General queries or enhancements | < 12 hours | Next release cycle |\n`;

  sections.push({ name: 'Compliance & SLA', order: 4, content: complianceSla });

  return sections;
}
