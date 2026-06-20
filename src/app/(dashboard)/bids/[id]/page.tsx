'use client';

import React, { use, useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft,
  Calendar,
  Layers,
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle,
  XCircle,
  Clipboard,
  FileText,
  Percent,
  Compass,
  Lightbulb,
  DollarSign,
  User,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Copy
} from 'lucide-react';
import styles from './BidDetail.module.css';
import { BidDetail as BidDetailType } from '../../../../lib/types';

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function BidDetail({ params }: PageProps) {
  const { id } = use(params);
  const bidId = parseInt(id, 10);

  const [bid, setBid] = useState<BidDetailType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'requirements' | 'compliance' | 'scoring' | 'proposal'>('overview');
  const [copySuccess, setCopySuccess] = useState<number | null>(null);

  useEffect(() => {
    fetch(`/api/bids/${bidId}`)
      .then(res => {
        if (!res.ok) throw new Error('Proposal not found');
        return res.json();
      })
      .then(data => {
        setBid(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching bid:', err);
        setError(err.message || 'Error loading proposal detail');
        setLoading(false);
      });
  }, [bidId]);

  const handleCopySection = (content: string, index: number) => {
    navigator.clipboard.writeText(content)
      .then(() => {
        setCopySuccess(index);
        setTimeout(() => setCopySuccess(null), 2000);
      })
      .catch(err => console.error('Failed to copy text:', err));
  };

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Retrieving proposal portfolio and compiling AI metrics...</p>
      </div>
    );
  }

  if (error || !bid) {
    return (
      <div className={styles.errorContainer}>
        <AlertTriangle className={styles.errorIcon} />
        <h2>Failed to Load Proposal</h2>
        <p>{error || 'An unexpected error occurred while parsing database references.'}</p>
        <Link href="/bids" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          Back to Proposal Portfolio
        </Link>
      </div>
    );
  }

  const { requirements = [], compliance = null, scoring = null, sections = [] } = bid;

  return (
    <div className={styles.container}>
      {/* Top Breadcrumb & Actions */}
      <div className={styles.topActions}>
        <Link href="/bids" className={styles.backLink}>
          <ArrowLeft className={styles.backIcon} /> Back to Proposals
        </Link>
        <span className={`badge badge-${bid.status}`}>Status: {bid.status.replace('_', ' ')}</span>
      </div>

      {/* Main Header Card */}
      <header className={`${styles.headerCard} glass-panel`}>
        <div className={styles.headerMain}>
          <div className={styles.headerInfo}>
            <h1>{bid.bid_name}</h1>
            <p className={styles.clientSub}>{bid.client} • {bid.sector} Sector</p>
          </div>
          
          {scoring && (
            <div className={`${styles.recommendationStamp} ${styles[scoring.go_nogo_recommendation.toLowerCase()]}`}>
              <span className={styles.stampLabel}>AI RECOMMENDATION</span>
              <span className={styles.stampValue}>{scoring.go_nogo_recommendation}</span>
            </div>
          )}
        </div>

        {/* Quick Specs Grid */}
        <div className={styles.specsGrid}>
          <div className={styles.specItem}>
            <DollarSign className={styles.specIcon} />
            <div className={styles.specText}>
              <span className={styles.specLabel}>Contract Value</span>
              <span className={styles.specValue}>{bid.budget}</span>
            </div>
          </div>

          <div className={styles.specItem}>
            <Calendar className={styles.specIcon} />
            <div className={styles.specText}>
              <span className={styles.specLabel}>Submission Deadline</span>
              <span className={styles.specValue}>{bid.deadline}</span>
            </div>
          </div>

          <div className={styles.specItem}>
            <User className={styles.specIcon} />
            <div className={styles.specText}>
              <span className={styles.specLabel}>Customer Category</span>
              <span className={styles.specValue}>{bid.customer_type}</span>
            </div>
          </div>

          <div className={styles.specItem}>
            <BookOpen className={styles.specIcon} />
            <div className={styles.specText}>
              <span className={styles.specLabel}>RFP Document Size</span>
              <span className={styles.specValue}>{bid.doc_pages} Pages</span>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className={`${styles.tabsNav} glass-panel`}>
        <button 
          onClick={() => setActiveTab('overview')} 
          className={`${styles.tabBtn} ${activeTab === 'overview' ? styles.tabActive : ''}`}
        >
          <Layers className={styles.tabIcon} /> Overview
        </button>
        <button 
          onClick={() => setActiveTab('requirements')} 
          className={`${styles.tabBtn} ${activeTab === 'requirements' ? styles.tabActive : ''}`}
        >
          <FileText className={styles.tabIcon} /> Requirements ({requirements.length})
        </button>
        <button 
          onClick={() => setActiveTab('compliance')} 
          className={`${styles.tabBtn} ${activeTab === 'compliance' ? styles.tabActive : ''}`}
        >
          <ShieldCheck className={styles.tabIcon} /> Compliance Matrix
        </button>
        <button 
          onClick={() => setActiveTab('scoring')} 
          className={`${styles.tabBtn} ${activeTab === 'scoring' ? styles.tabActive : ''}`}
        >
          <Percent className={styles.tabIcon} /> Scoring Analysis
        </button>
        <button 
          onClick={() => setActiveTab('proposal')} 
          className={`${styles.tabBtn} ${activeTab === 'proposal' ? styles.tabActive : ''}`}
        >
          <BookOpen className={styles.tabIcon} /> AI Proposal Draft
        </button>
      </nav>

      {/* Tab Panels */}
      <div className={styles.tabPanel}>
        
        {/* PANEL: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className={styles.overviewPanel}>
            {/* Quick Metrics Cards */}
            <div className={styles.metricsRow}>
              {scoring && (
                <div className="glass-card">
                  <h4>Win Probability</h4>
                  <div className={styles.metricBigWrapper}>
                    <span className={styles.metricBig}>{scoring.total_win_probability}%</span>
                    <span className={styles.metricDesc}>Weighted Chance of Win</span>
                  </div>
                  <div className={styles.progressBarBg} style={{ marginTop: '1rem' }}>
                    <div className={styles.progressBarFill} style={{ width: `${scoring.total_win_probability}%` }}></div>
                  </div>
                </div>
              )}

              {compliance && (
                <div className="glass-card">
                  <h4>Compliance Index</h4>
                  <div className={styles.metricBigWrapper}>
                    <span className={styles.metricBig}>{compliance.compliance_score}%</span>
                    <span className={styles.metricDesc}>{compliance.met_count} of {compliance.total_requirements} Met</span>
                  </div>
                  <div className={styles.progressBarBg} style={{ marginTop: '1rem' }}>
                    <div 
                      className={styles.progressBarFill} 
                      style={{ 
                        width: `${compliance.compliance_score}%`,
                        backgroundColor: 'var(--success)'
                      }}
                    ></div>
                  </div>
                </div>
              )}

              {compliance && (
                <div className="glass-card">
                  <h4>Delivery Risk Profile</h4>
                  <div className={styles.metricBigWrapper}>
                    <span 
                      className={styles.metricBig} 
                      style={{ color: compliance.risk_level === 'high' ? 'var(--danger)' : compliance.risk_level === 'medium' ? 'var(--warning)' : 'var(--success)' }}
                    >
                      {compliance.risk_level.toUpperCase()}
                    </span>
                    <span className={styles.metricDesc}>Evaluated risk rating</span>
                  </div>
                  <span className={styles.gapSubtext}>
                    {compliance.mandatory_missing > 0 
                      ? `${compliance.mandatory_missing} mandatory requirement(s) missing` 
                      : 'All mandatory prerequisites met'}
                  </span>
                </div>
              )}
            </div>

            {/* AI Reasoning & Notes */}
            <div className={styles.gridTwoCols}>
              {scoring && (
                <div className="glass-card">
                  <h3>Proposal Strategic Evaluation</h3>
                  <p className={styles.reasoningText}>{scoring.reasoning}</p>
                  
                  <div className={styles.scoresBreakdownList} style={{ marginTop: '1.5rem' }}>
                    <div className={styles.scoreRowItem}>
                      <span>Technical Capabilities</span>
                      <span>{scoring.technical_score}/100</span>
                    </div>
                    <div className={styles.scoreRowItem}>
                      <span>Financial Target Sizing</span>
                      <span>{scoring.financial_score}/100</span>
                    </div>
                    <div className={styles.scoreRowItem}>
                      <span>Historical Market Win-Rate</span>
                      <span>{scoring.market_score}/100</span>
                    </div>
                    <div className={styles.scoreRowItem}>
                      <span>Strategic Familiarity</span>
                      <span>{scoring.strategic_score}/100</span>
                    </div>
                    <div className={styles.scoreRowItem}>
                      <span>Compliance & Delivery Security</span>
                      <span>{scoring.risk_score}/100</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="glass-card">
                <h3>Bid Intelligence Notes</h3>
                <textarea 
                  className={styles.notesTextarea}
                  placeholder="Record strategic decisions, consortium partnerships, or pricing deviations here..."
                  defaultValue={bid.notes}
                  rows={8}
                ></textarea>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                  <button className="btn btn-secondary btn-sm" style={{ padding: '0.4rem 1rem' }}>
                    Save Bid Notes
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PANEL: REQUIREMENTS */}
        {activeTab === 'requirements' && (
          <div className={`${styles.cardPanel} glass-panel`}>
            <h3>Extracted Requirement Specifications</h3>
            <p style={{ marginBottom: '1.5rem', fontSize: '0.9rem' }}>
              The AI Engine extracted the following clauses and categories from the RFP text:
            </p>
            
            {requirements.length === 0 ? (
              <p className={styles.emptyText}>No requirements parsed.</p>
            ) : (
              <table className={styles.requirementsTable}>
                <thead>
                  <tr>
                    <th>Ref ID</th>
                    <th>Specification Clause</th>
                    <th>Type</th>
                    <th>Category</th>
                    <th>Weight</th>
                    <th>Match Status</th>
                  </tr>
                </thead>
                <tbody>
                  {requirements.map((req, idx) => (
                    <tr key={req.id}>
                      <td className={styles.reqRef}>REQ-{String(idx + 1).padStart(3, '0')}</td>
                      <td className={styles.reqText}>{req.requirement_text}</td>
                      <td>
                        <span className={`badge badge-${req.requirement_type}`}>
                          {req.requirement_type}
                        </span>
                      </td>
                      <td>
                        <span className={styles.categoryPill}>{req.category}</span>
                      </td>
                      <td>
                        <span className={styles.weightValue}>{req.evaluation_weight}%</span>
                      </td>
                      <td>
                        <div className={styles.statusCell}>
                          {req.status === 'met' && <CheckCircle2 className={styles.statusMetIcon} />}
                          {req.status === 'partial' && <AlertCircle className={styles.statusPartialIcon} />}
                          {req.status === 'missing' && <XCircle className={styles.statusMissingIcon} />}
                          <span className={styles.statusLabel}>{req.status.replace('_', ' ')}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* PANEL: COMPLIANCE */}
        {activeTab === 'compliance' && (
          <div className={styles.compliancePanel}>
            {compliance && (
              <div className={`${styles.gapAnalysisHeader} glass-card`}>
                <ShieldCheck className={styles.shieldIconBig} />
                <div className={styles.gapSummary}>
                  <h3>Portfolio Compliance & Gap Audit</h3>
                  <p>
                    Full audit of <strong>{compliance.total_requirements} requirements</strong>. 
                    We identified <strong>{compliance.met_count} fully matching</strong> credentials, 
                    <strong> {compliance.partial_count} partial matches</strong>, and 
                    <strong> {compliance.missing_count} total gaps</strong>.
                  </p>
                </div>
              </div>
            )}

            <div className={styles.gapsList}>
              {requirements.map((req, idx) => {
                if (req.status === 'met') return null;
                
                return (
                  <div key={req.id} className={`${styles.gapCard} glass-card`}>
                    <div className={styles.gapCardHeader}>
                      <div className={styles.gapTitleCol}>
                        <span className={styles.gapRef}>REQ-{String(idx + 1).padStart(3, '0')}</span>
                        <h4>{req.requirement_text}</h4>
                      </div>
                      <span className={`badge badge-${req.status}`}>
                        {req.status}
                      </span>
                    </div>

                    <div className={styles.gapCardBody}>
                      <div className={styles.gapInfoRow}>
                        <div className={styles.gapColumn}>
                          <h5><AlertCircle className={styles.gapSectionIcon} /> Current Capability Match</h5>
                          <p>{req.evidence_text || 'No matches found in internal Capability Library.'}</p>
                        </div>

                        <div className={styles.gapColumn}>
                          <h5><Lightbulb className={styles.gapSectionIcon} /> AI Remediation Recommendation</h5>
                          <p className={styles.remediationText}>{req.remediation || 'Acquire capability or establish joint venture partnership.'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              
              {compliance && compliance.partial_count + compliance.missing_count === 0 && (
                <div className={`${styles.successBanner} glass-card`}>
                  <CheckCircle className={styles.successBannerIcon} />
                  <h3>100% Core Compliance Verified</h3>
                  <p>No capability gaps or compliance omissions were detected. Our current Capability Library supports every mandatory and optional clause requested in this RFP.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* PANEL: SCORING */}
        {activeTab === 'scoring' && (
          <div className={`${styles.cardPanel} glass-panel`}>
            <h3>Weighted Win Probability Scoring</h3>
            <p style={{ marginBottom: '2rem', fontSize: '0.9rem' }}>
              The Win Probability Algorithm evaluates bids across five primary success vectors as mandated in corporate guidelines:
            </p>

            {scoring && (
              <div className={styles.scoringRow}>
                {/* Visual Indicators */}
                <div className={styles.scoreVectorsCard}>
                  <div className={styles.progressGaugeWrapper}>
                    <div className={styles.progressGauge}>
                      <span className={styles.gaugeNumber}>{scoring.total_win_probability}%</span>
                      <span className={styles.gaugeSub}>Win Chance</span>
                    </div>
                  </div>

                  <div className={styles.vectorList}>
                    <div className={styles.vectorItem}>
                      <div className={styles.vectorLabelRow}>
                        <span>Technical Capability Match (30% weight)</span>
                        <strong>{scoring.technical_score}/100</strong>
                      </div>
                      <div className={styles.progressBarBg}><div className={styles.progressBarFill} style={{ width: `${scoring.technical_score}%` }}></div></div>
                    </div>

                    <div className={styles.vectorItem}>
                      <div className={styles.vectorLabelRow}>
                        <span>Financial Target Sizing (25% weight)</span>
                        <strong>{scoring.financial_score}/100</strong>
                      </div>
                      <div className={styles.progressBarBg}><div className={styles.progressBarFill} style={{ width: `${scoring.financial_score}%` }}></div></div>
                    </div>

                    <div className={styles.vectorItem}>
                      <div className={styles.vectorLabelRow}>
                        <span>Historical Market Win-Rate (20% weight)</span>
                        <strong>{scoring.market_score}/100</strong>
                      </div>
                      <div className={styles.progressBarBg}><div className={styles.progressBarFill} style={{ width: `${scoring.market_score}%` }}></div></div>
                    </div>

                    <div className={styles.vectorItem}>
                      <div className={styles.vectorLabelRow}>
                        <span>Strategic Familiarity (15% weight)</span>
                        <strong>{scoring.strategic_score}/100</strong>
                      </div>
                      <div className={styles.progressBarBg}><div className={styles.progressBarFill} style={{ width: `${scoring.strategic_score}%` }}></div></div>
                    </div>

                    <div className={styles.vectorItem}>
                      <div className={styles.vectorLabelRow}>
                        <span>Compliance & Delivery Security (10% weight)</span>
                        <strong>{scoring.risk_score}/100</strong>
                      </div>
                      <div className={styles.progressBarBg}><div className={styles.progressBarFill} style={{ width: `${scoring.risk_score}%` }}></div></div>
                    </div>
                  </div>
                </div>

                {/* Recommendation explanation */}
                <div className={styles.recommendationExplained}>
                  <div className={`${styles.recommendationBadge} ${styles[scoring.go_nogo_recommendation.toLowerCase()]}`}>
                    {scoring.go_nogo_recommendation}
                  </div>
                  <h4 style={{ marginTop: '1rem', marginBottom: '0.5rem' }}>Strategic Decision Reasoning</h4>
                  <p className={styles.reasoningLong}>{scoring.reasoning}</p>

                  <div className={styles.decisionChecks} style={{ marginTop: '1.5rem' }}>
                    <div className={styles.checkItem}>
                      <CheckCircle className={styles.checkIconGreen} />
                      <span>Financial limits within sector average PKR metrics.</span>
                    </div>
                    <div className={styles.checkItem}>
                      {compliance && compliance.mandatory_missing === 0 ? (
                        <CheckCircle className={styles.checkIconGreen} />
                      ) : (
                        <XCircle className={styles.checkIconRed} />
                      )}
                      <span>Mandatory bidder eligibility prerequisites.</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* PANEL: PROPOSAL DRAFT */}
        {activeTab === 'proposal' && (
          <div className={styles.proposalPanel}>
            <div className={`${styles.proposalIntro} glass-card`}>
              <div className={styles.proposalIntroText}>
                <h3>AI Generated Proposal Scaffold</h3>
                <p>Below are drafted proposal sections customized using matched capabilities and client parameters. Review, customize, or export to markdown.</p>
              </div>
              <button 
                className="btn btn-primary"
                onClick={() => handleCopySection(sections.map(s => s.content).join('\n\n'), 99)}
              >
                <Copy className={styles.copyIcon} /> 
                {copySuccess === 99 ? 'Copied Full Proposal!' : 'Copy Full Proposal'}
              </button>
            </div>

            <div className={styles.sectionsList}>
              {sections.length === 0 ? (
                <p className={styles.emptyText}>No proposal sections compiled yet.</p>
              ) : (
                sections.map((sec, index) => (
                  <div key={sec.id} className={`${styles.proposalSectionCard} glass-card`}>
                    <div className={styles.sectionHeader}>
                      <h4>Section {index + 1}: {sec.section_name}</h4>
                      <button 
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleCopySection(sec.content, index)}
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                      >
                        <Copy className={styles.copyIconMini} /> 
                        {copySuccess === index ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                    <div className={styles.sectionBody}>
                      <pre className={styles.markdownPre}>{sec.content}</pre>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
