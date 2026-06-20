export const SAMPLE_RFP_METADATA = {
  title: 'Government IT Infrastructure Modernization RFP',
  issuer: 'Ministry of Information Technology (MoIT)',
  deadline: '2026-07-15',
  budget_min: 'PKR 150M',
  budget_max: 'PKR 250M',
  pages: 12,
  sector: 'IT Services',
  customer_type: 'Federal Govt'
};

export const SAMPLE_RFP_TEXT = `
================================================================================
REQUEST FOR PROPOSALS (RFP)
MINISTRY OF INFORMATION TECHNOLOGY (MoIT), GOVERNMENT OF PAKISTAN
DOCUMENT ID: MoIT-IT-2026-09
SUBJECT: NATIONAL ENTERPRISE IT INFRASTRUCTURE MODERNIZATION
================================================================================

1. OVERVIEW AND OBJECTIVES
The Ministry of Information Technology (MoIT) is soliciting proposals from qualified technology services providers to design, migrate, and modernize the current legacy mainframe and virtualization infrastructure of the Federal Data Center into a highly resilient, modern, cloud-native hybrid architecture.

Objectives:
- Enhance infrastructure performance and reliability.
- Ensure 99.99% system availability.
- Strengthen overall security posture and achieve industry-standard compliance.
- Support up to 5,000 concurrent internal ministry users.

2. PROJECT SCOPE & TECHNICAL REQUIREMENTS
The selected bidder must satisfy the following technical requirements:
- [REQ-1-TECH-MANDATORY] The system must deploy secure database clustering with multi-region failover capability.
- [REQ-2-TECH-MANDATORY] The solution must support automated container orchestration using Kubernetes or an equivalent cloud platform.
- [REQ-3-TECH-OPTIONAL] The solution should incorporate artificial intelligence (AI) and machine learning (ML) models for automated threat analysis and log parsing.
- [REQ-4-TECH-MANDATORY] Integration with existing Active Directory (AD) and Single Sign-On (SSO) systems is required.
- [REQ-5-TECH-MANDATORY] The architecture must handle a minimum of 20,000 active transactions per second (TPS) with under 100ms response times.
- [REQ-6-TECH-OPTIONAL] Mobile applications should be developed for iOS and Android platforms to monitor system health dashboards in real-time.

3. COMPLIANCE & CERTIFICATIONS
Bidders must meet all mandatory regulatory and standard compliance requirements to prevent automatic disqualification:
- [REQ-7-COMP-MANDATORY] The bidder must hold a valid ISO 27001 Information Security Management System certification at the time of bid submission.
- [REQ-8-COMP-MANDATORY] The solution architecture must comply with GDPR and local data protection regulations, keeping citizen data residency strictly within Pakistan.
- [REQ-9-COMP-MANDATORY] The service provider must implement quarterly security audits conducted by an independent third-party auditor.
- [REQ-10-COMP-OPTIONAL] The bidder should possess CMMI Level 3 software development certification or higher.

4. COMMERCIAL & FINANCIAL CRITERIA
Commercial terms are strictly defined as follows:
- [REQ-11-COMM-MANDATORY] The pricing proposal must include a fixed fee implementation model, inclusive of all licensing and delivery costs.
- [REQ-12-COMM-MANDATORY] A support warranty of at least 12 months with 24/7 technical support SLAs is required post-deployment.
- [REQ-13-COMM-OPTIONAL] Bidders should provide a cost estimation framework outlining potential licensing cost optimization over 3 years.
- [REQ-14-COMM-MANDATORY] Payment schedules will be strictly milestone-based: 10% mobilization, 40% deployment, 30% user testing, 20% final sign-off.

5. LEGAL & CONTRACTUAL CONDITIONS
- [REQ-15-LEGAL-MANDATORY] The bidder shall indemnify MoIT against any third-party intellectual property infringement claims resulting from the solution.
- [REQ-16-LEGAL-MANDATORY] All source code developed specifically for this project must be transferred to the government with exclusive IP rights upon project completion.
- [REQ-17-LEGAL-OPTIONAL] The contract should include provisions for dispute resolution through arbitration under the Arbitration Act of Pakistan.

6. PROPOSAL SUBMISSION & EVALUATION
Proposals will be evaluated using a Quality and Cost-Based Selection (QCBS) method:
- Technical Proposal: 70% weight
- Financial Proposal: 30% weight

Deadlines:
- Proposal Submission Deadline: July 15, 2026.
- Implementation timeframe: Under 18 months from contract sign-off.
- Estimated Budget Range: PKR 150 Million to PKR 250 Million.

Please ensure all bids are structured, detail the bidder's past experience in IT infrastructure migration, and include reference contacts for validation.
================================================================================
`;
