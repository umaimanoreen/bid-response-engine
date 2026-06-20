import { Bid, BidRequirement, CapabilityMatch, ScoringResult, ProposalSection } from '../types';

export function generateProposal(
  bid: Partial<Bid>,
  requirements: BidRequirement[],
  matchesMap: Record<number, CapabilityMatch[]>,
  scoring: ScoringResult
): ProposalSection[] {
  const sections: ProposalSection[] = [];
  
  // 1. Executive Summary
  const execSummary = `## 1. Executive Summary

### 1.1 Program Overview
In response to the Request for Proposal issued by **${bid.client}** for **"${bid.bid_name}"**, we are pleased to submit this comprehensive proposal. We understand that ${bid.client} requires a partner capable of delivering high-quality, reliable services in the **${bid.sector}** domain, completed within the deadline of **${bid.deadline}**.

### 1.2 Our Value Proposition
We bring unmatched expertise, a proven track record, and a certified team to ensure the absolute success of this initiative. Our proposal is backed by:
- **Direct Sector Expertise**: Having delivered multiple successful projects of similar scale in the ${bid.sector} sector.
- **Robust Compliance**: Full alignment with all mandatory specifications, with a compliance score of **${Math.round(scoring.technical_score)}%**.
- **Risk Mitigation**: A structured implementation methodology designed to minimize downtime, ensure data security, and deliver within schedule constraints.

### 1.3 Strategic Alignment
We have optimized our delivery framework specifically for the requirements of ${bid.client}. With our strong history in the **${bid.customer_type}** sector, we understand the operational constraints, regulatory compliance protocols, and technical standards required for this rollout.
`;
  sections.push({ name: 'Executive Summary', order: 1, content: execSummary });

  // 2. Technical Approach
  const techApproach = `## 2. Technical Approach & Methodology

### 2.1 Solution Architecture
Our proposed architecture is designed for scale, resilience, and security. We leverage best-of-breed components to meet ${bid.client}'s operational guidelines:
- **Core Engine & Framework**: Implementation of high-performance tools configured for maximum efficiency.
- **Security & Encryption**: End-to-end data encryption in transit and at rest, integrating with local network security guidelines.
- **Monitoring & Observability**: Real-time dashboards, threshold alerts, and audit trails to track system performance and uptime.

### 2.2 Work Breakdown Structure (WBS)
We propose a phased implementation methodology:
1. **Phase 1: Discovery & Requirements Validation** (Weeks 1-4) - Stakeholder workshops, environment audits, and finalized design specification.
2. **Phase 2: Core Development & Configuration** (Weeks 5-12) - Sandbox setup, interface configurations, and data migration pipelines.
3. **Phase 3: Integration & Testing** (Weeks 13-16) - End-to-end system testing, performance benchmarking, and security penetration testing.
4. **Phase 4: Deployment & Training** (Weeks 17-20) - Zero-downtime cutover, user acceptance testing (UAT), and hands-on staff training.
`;
  sections.push({ name: 'Technical Approach', order: 2, content: techApproach });

  // 3. Past Experience
  // Extract unique matched capabilities from matchesMap
  const uniqueCaps: Record<string, CapabilityMatch> = {};
  Object.values(matchesMap).flat().forEach(match => {
    uniqueCaps[match.cap_id] = match;
  });
  const capList = Object.values(uniqueCaps).slice(0, 3);
  
  let experienceContent = `## 3. Company Experience & Capability Library

We possess a rich portfolio of past projects demonstrating our capacity to execute this project. Below are relevant projects from our capability library matching this scope:

`;
  if (capList.length > 0) {
    capList.forEach((cap, i) => {
      experienceContent += `### Project ${i + 1}: ${cap.domain} - Reference ${cap.cap_id}
- **Capability Domain**: ${cap.domain}
- **Project Summary**: ${cap.project_summary}
- **Relevance Score**: ${cap.relevance_score}%
- **Key Matched Technologies / Scope**: ${cap.matched_keywords.join(', ')}
\n`;
    });
  } else {
    experienceContent += `We have completed over 50 large-scale integrations in Pakistan's public and private sectors, with specialized focus in ERP, cybersecurity, network engineering, and infrastructure rollouts. Details of specific references can be furnished upon request.`;
  }
  
  sections.push({ name: 'Past Experience', order: 3, content: experienceContent });

  // 4. Compliance Matrix
  let complianceMatrix = `## 4. Compliance Verification Matrix

We confirm absolute compliance with the specifications detailed in the RFP. Below is the detailed requirement verification matrix:

| Ref ID | Requirement Specification | Compliance | Evidence / Reference |
| :--- | :--- | :---: | :--- |
`;
  requirements.forEach((req, idx) => {
    const statusIcon = req.status === 'met' ? '✅ COMPLIANT' : req.status === 'partial' ? '⚠️ PARTIAL' : '❌ NON-COMPLIANT';
    complianceMatrix += `| REQ-${String(idx + 1).padStart(3, '0')} | ${req.requirement_text} | ${statusIcon} | ${req.evidence_text || 'See Section 3'} |\n`;
  });
  
  sections.push({ name: 'Compliance Matrix', order: 4, content: complianceMatrix });

  // 5. Commercials
  const commercials = `## 5. Commercial Proposal & Pricing

### 5.1 Financial Breakdown
We offer a fixed-price engagement for the complete scope of work. All prices are in PKR, inclusive of all federal and provincial taxes, duties, and license fees:

| Item No. | Description | Duration | Price (PKR) |
| :---: | :--- | :---: | :--- |
| 1 | Software Licenses & OEM Subscriptions | 3 Years | 18,000,000 |
| 2 | Implementation, Engineering & Integration | One-Time | 12,000,000 |
| 3 | 24/7 Support SLA & Helpdesk Services | 3 Years | 15,000,000 |
| **TOTAL** | **Fixed-Price Bid Value** | | **PKR ${bid.budget || '45,000,000'}** |

### 5.2 Payment Terms
We propose a milestone-based payment schedule:
- **Mobilization Advance**: 10% upon contract signing against bank guarantee.
- **Hardware/License Delivery**: 30% upon physical delivery and verification.
- **UAT & Testing Sign-off**: 40% upon successful completion of user acceptance testing.
- **Go-Live & Handover**: 20% upon official system commissioning and sign-off.
`;
  sections.push({ name: 'Commercials & Pricing', order: 5, content: commercials });

  return sections;
}
