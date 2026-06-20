'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  TrendingUp, 
  Clock, 
  AlertCircle, 
  ArrowUpRight, 
  Calendar,
  Layers,
  ChevronRight,
  FileCheck,
  CheckCircle2,
  DollarSign
} from 'lucide-react';
import styles from './Dashboard.module.css';
import { DashboardData, BidSummary } from '../../lib/types';

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard')
      .then(res => res.json())
      .then(d => {
        setData(d);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load dashboard data:', err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Loading BRE Intelligence Dashboard...</p>
      </div>
    );
  }

  const summary = data?.summary || {
    total: 0,
    inProgress: 0,
    ready: 0,
    submitted: 0,
    won: 0,
    lost: 0,
    pipelineValue: 'PKR 0M',
    avgWinProb: 0
  };

  const upcomingDeadlines = data?.upcomingDeadlines || [];
  const recentBids = data?.recentBids || [];
  const kanban = data?.kanban || { in_progress: [], in_review: [], ready: [], submitted: [] };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerTitle}>
          <h1>Intelligence Dashboard</h1>
          <p>Welcome back, Adeel. Here is your proposal pipeline analysis.</p>
        </div>
        <Link href="/bids/new" className="btn btn-primary">
          <PlusIcon /> New RFP Analysis
        </Link>
      </header>

      {/* KPI Cards Row */}
      <section className={styles.kpiRow}>
        <div className="glass-card">
          <div className={styles.kpiHeader}>
            <span className={styles.kpiLabel}>Pipeline Value</span>
            <div className={`${styles.kpiIconWrapper} ${styles.blue}`}>
              <DollarSign className={styles.kpiIcon} />
            </div>
          </div>
          <h2 className={styles.kpiValue}>{summary.pipelineValue}</h2>
          <span className={styles.kpiSubtext}>Active Proposal Value</span>
        </div>

        <div className="glass-card">
          <div className={styles.kpiHeader}>
            <span className={styles.kpiLabel}>Avg Win Probability</span>
            <div className={`${styles.kpiIconWrapper} ${styles.gold}`}>
              <TrendingUp className={styles.kpiIcon} />
            </div>
          </div>
          <h2 className={styles.kpiValue}>{summary.avgWinProb}%</h2>
          <div className={styles.progressBarBg}>
            <div className={styles.progressBarFill} style={{ width: `${summary.avgWinProb}%` }}></div>
          </div>
        </div>

        <div className="glass-card">
          <div className={styles.kpiHeader}>
            <span className={styles.kpiLabel}>Active Proposals</span>
            <div className={`${styles.kpiIconWrapper} ${styles.orange}`}>
              <Layers className={styles.kpiIcon} />
            </div>
          </div>
          <h2 className={styles.kpiValue}>{summary.inProgress + summary.ready}</h2>
          <span className={styles.kpiSubtext}>{summary.inProgress} Drafts | {summary.ready} Ready</span>
        </div>

        <div className="glass-card">
          <div className={styles.kpiHeader}>
            <span className={styles.kpiLabel}>Win/Loss Ratio</span>
            <div className={`${styles.kpiIconWrapper} ${styles.green}`}>
              <FileCheck className={styles.kpiIcon} />
            </div>
          </div>
          <h2 className={styles.kpiValue}>
            {summary.won}<span className={styles.slash}>/</span>{summary.lost}
          </h2>
          <span className={styles.kpiSubtext}>Won / Lost Bids</span>
        </div>
      </section>

      {/* Middle Section: Deadlines & Recent Bids */}
      <div className={styles.gridTwoCols}>
        {/* Upcoming Deadlines */}
        <div className="glass-card">
          <div className={styles.cardHeader}>
            <h3>Upcoming Deadlines</h3>
            <Clock className={styles.cardHeaderIcon} />
          </div>
          <div className={styles.deadlineList}>
            {upcomingDeadlines.length === 0 ? (
              <p className={styles.emptyText}>No upcoming deadlines.</p>
            ) : (
              upcomingDeadlines.map(bid => (
                <div key={bid.id} className={styles.deadlineItem}>
                  <div className={styles.deadlineInfo}>
                    <span className={styles.deadlineTitle}>{bid.bid_name}</span>
                    <span className={styles.deadlineClient}>{bid.client} • {bid.budget}</span>
                  </div>
                  <div className={styles.deadlineDateWrapper}>
                    <Calendar className={styles.dateIcon} />
                    <span className={styles.dateText}>{bid.deadline}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Bids */}
        <div className="glass-card">
          <div className={styles.cardHeader}>
            <h3>Recent Bids</h3>
            <Link href="/bids" className={styles.viewAll}>
              View All <ChevronRight className={styles.viewAllIcon} />
            </Link>
          </div>
          <div className={styles.recentList}>
            {recentBids.length === 0 ? (
              <p className={styles.emptyText}>No bids analyzed yet.</p>
            ) : (
              recentBids.map(bid => (
                <Link href={`/bids/${bid.id}`} key={bid.id} className={styles.recentItem}>
                  <div className={styles.recentInfo}>
                    <span className={styles.recentTitle}>{bid.bid_name}</span>
                    <span className={styles.recentMeta}>{bid.client} • {bid.sector}</span>
                  </div>
                  <div className={styles.recentStatusWrapper}>
                    <span className={`badge badge-${bid.status}`}>{bid.status.replace('_', ' ')}</span>
                    <span className={styles.recentProb}>
                      {bid.win_probability ? `${bid.win_probability}% Win` : 'N/A'}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Kanban Board Section */}
      <section className={styles.kanbanSection}>
        <div className={styles.kanbanHeader}>
          <h3>Proposal Pipeline Board</h3>
          <p>Workflow stage visualization for active responses</p>
        </div>
        
        <div className={styles.kanbanBoard}>
          {/* Column: In Progress */}
          <div className={styles.kanbanCol}>
            <div className={styles.colHeader}>
              <span className={styles.colIndicator} style={{ backgroundColor: 'var(--warning)' }}></span>
              <h4>Draft / In Progress ({kanban.in_progress.length})</h4>
            </div>
            <div className={styles.colCards}>
              {kanban.in_progress.map(bid => <KanbanCard key={bid.id} bid={bid} />)}
              {kanban.in_progress.length === 0 && <div className={styles.emptyCard}>No bids</div>}
            </div>
          </div>

          {/* Column: In Review */}
          <div className={styles.kanbanCol}>
            <div className={styles.colHeader}>
              <span className={styles.colIndicator} style={{ backgroundColor: '#60A5FA' }}></span>
              <h4>In Review ({kanban.in_review.length})</h4>
            </div>
            <div className={styles.colCards}>
              {kanban.in_review.map(bid => <KanbanCard key={bid.id} bid={bid} />)}
              {kanban.in_review.length === 0 && <div className={styles.emptyCard}>No bids</div>}
            </div>
          </div>

          {/* Column: Ready */}
          <div className={styles.kanbanCol}>
            <div className={styles.colHeader}>
              <span className={styles.colIndicator} style={{ backgroundColor: 'var(--success)' }}></span>
              <h4>Ready for Submission ({kanban.ready.length})</h4>
            </div>
            <div className={styles.colCards}>
              {kanban.ready.map(bid => <KanbanCard key={bid.id} bid={bid} />)}
              {kanban.ready.length === 0 && <div className={styles.emptyCard}>No bids</div>}
            </div>
          </div>

          {/* Column: Submitted */}
          <div className={styles.kanbanCol}>
            <div className={styles.colHeader}>
              <span className={styles.colIndicator} style={{ backgroundColor: 'var(--gold-accent)' }}></span>
              <h4>Submitted ({kanban.submitted.length})</h4>
            </div>
            <div className={styles.colCards}>
              {kanban.submitted.map(bid => <KanbanCard key={bid.id} bid={bid} />)}
              {kanban.submitted.length === 0 && <div className={styles.emptyCard}>No bids</div>}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function KanbanCard({ bid }: { bid: BidSummary }) {
  return (
    <Link href={`/bids/${bid.id}`} className={styles.kanbanCard}>
      <span className={styles.cardTitle}>{bid.bid_name}</span>
      <span className={styles.cardClient}>{bid.client}</span>
      <div className={styles.cardFooter}>
        <span className={styles.cardBudget}>{bid.budget}</span>
        {bid.win_probability && (
          <span className={styles.cardProb}>{bid.win_probability}% Win</span>
        )}
      </div>
    </Link>
  );
}

function PlusIcon() {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="20" 
      height="20" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  );
}
