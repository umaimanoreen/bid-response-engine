export const SAMPLE_RFP_TEXT = `REQUEST FOR PROPOSAL (RFP)
ISSUED BY: STATE BANK OF PAKISTAN (SBP)
PROJECT TITLE: ENTERPRISE CYBERSECURITY MONITORING & SOC STRENGTHENING PROJECT
DOCUMENT REF: SBP-IT-2026-CS-09
ISSUED DATE: JUNE 15, 2026
SUBMISSION DEADLINE: AUGUST 15, 2026
ESTIMATED BUDGET: PKR 45,000,000 (PKR 45M)

1. INTRODUCTION & SCOPE
The State Bank of Pakistan (SBP) is seeking proposals from qualified cybersecurity firms to design, implement, and maintain an Enterprise Cybersecurity Monitoring System and support the strengthening of our Security Operations Center (SOC). 
The objective is to establish real-time threat detection, advanced incident response, and continuous compliance monitoring across SBP's nationwide IT infrastructure.

2. REQUIREMENTS FOR BIDDER ELIGIBILITY (MANDATORY)
Bidders must meet all of the following requirements. Failure to meet any of these will result in immediate disqualification:
- [REQ-001] The bidder MUST possess ISO 27001 Certification. Evidence must be attached.
- [REQ-002] The bidder MUST have completed at least 3 cybersecurity implementation projects in the financial or government sector within the last 5 years.
- [REQ-003] The bidder MUST provide 24/7/365 dedicated on-site support by Certified Information Systems Security Professionals (CISSP) or equivalent certified engineers.
- [REQ-004] Proposed SIEM solution MUST support log ingestion from at least 15,000 endpoints including network firewalls, active directory, database servers, and virtualization environments.
- [REQ-005] The bidder MUST be a registered entity with the Federal Board of Revenue (FBR) of Pakistan, in active taxpayer status (Active Taxpayer List - ATL).

3. TECHNICAL REQUIREMENTS (MANDATORY & OPTIONAL)
- [REQ-006] (Mandatory, Weight 20%) The solution MUST implement automated playbooks (SOAR) for containment of malware and network isolation of compromised hosts.
- [REQ-007] (Mandatory, Weight 15%) The system MUST support real-time user behavior analytics (UBA) using machine learning algorithms to detect anomalies.
- [REQ-008] (Mandatory, Weight 15%) Database Activity Monitoring (DAM) MUST be implemented for core Oracle and MSSQL banking databases.
- [REQ-009] (Optional, Weight 10%) The bidder should provide integration with threat intelligence feeds from at least 3 global security vendors.
- [REQ-010] (Optional, Weight 10%) The solution should include a centralized management dashboard with mobile application notifications for high-priority alerts.

4. COMMERCIAL & COMPLIANCE REQUIREMENTS
- [REQ-011] (Mandatory) The total contract pricing must be fixed-price and inclusive of all taxes, license costs for 3 years, installation, and support fees.
- [REQ-012] (Mandatory) The bidder must provide a bid security bond equivalent to 2% of the total bid value.
- [REQ-013] (Mandatory) SLA commitment of 99.9% uptime for the log collection and correlation engine. Response time for critical incidents (Priority 1) must be under 15 minutes.
`;

export const SAMPLE_RFPS = [
  {
    id: 'sample-cybersecurity',
    title: 'Enterprise Cybersecurity Monitoring & SOC Strengthening',
    issuer: 'State Bank of Pakistan (SBP)',
    budget: 'PKR 45M',
    sector: 'IT Services',
    deadline: '2026-08-15',
    customerType: 'Federal Govt',
    text: SAMPLE_RFP_TEXT
  },
  {
    id: 'sample-erp',
    title: 'ERP Implementation & Cloud Migration Project',
    issuer: 'Pakistan International Airlines (PIA)',
    budget: 'PKR 120M',
    sector: 'IT Services',
    deadline: '2026-09-30',
    customerType: 'Provincial Govt',
    text: `REQUEST FOR PROPOSAL (RFP)
ISSUED BY: PAKISTAN INTERNATIONAL AIRLINES (PIA)
PROJECT TITLE: INTEGRATED ERP PLATFORM & CLOUD MIGRATION
DOCUMENT REF: PIA-ERP-2026-04
SUBMISSION DEADLINE: SEPTEMBER 30, 2026
ESTIMATED BUDGET: PKR 120M

1. SCOPE OF WORK
PIA intends to migrate its legacy finance, HR, and inventory management systems to an integrated Cloud-based ERP System. The project entails designing the architecture, migrating databases, custom workflow configurations, and training over 2,000 staff members.

2. REQUIREMENTS (MANDATORY & OPTIONAL)
- [REQ-001] (Mandatory) The bidder MUST be a Gold partner of SAP or Oracle, with certified cloud implementation credentials.
- [REQ-002] (Mandatory) The bidder MUST have successfully completed at least 2 ERP deployments of 1000+ users in Pakistan or internationally.
- [REQ-003] (Mandatory) The platform MUST include a comprehensive general ledger, payroll, supply chain, and procurement module.
- [REQ-004] (Optional) The vendor should offer a mobile application for employee self-service approvals.
- [REQ-005] (Optional) Threat monitoring and integrated compliance auditing tools should be built-in.
- [REQ-006] (Mandatory) On-site post-implementation support must be provided for 12 months.
`
  }
];
