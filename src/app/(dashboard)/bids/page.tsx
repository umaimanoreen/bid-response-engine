'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Search, 
  Filter, 
  Plus, 
  ChevronRight, 
  SlidersHorizontal,
  Calendar,
  AlertCircle
} from 'lucide-react';
import styles from './BidsList.module.css';
import { BidSummary } from '../../../lib/types';

export default function BidsList() {
  const [bids, setBids] = useState<BidSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedSector, setSelectedSector] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  useEffect(() => {
    fetch('/api/bids')
      .then(res => res.json())
      .then(data => {
        setBids(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch bids:', err);
        setLoading(false);
      });
  }, []);

  const sectors = ['All', ...Array.from(new Set(bids.map(b => b.sector)))];
  const statuses = ['All', ...Array.from(new Set(bids.map(b => b.status)))];

  const filteredBids = bids.filter(bid => {
    const matchesSearch = 
      bid.bid_name.toLowerCase().includes(search.toLowerCase()) ||
      bid.client.toLowerCase().includes(search.toLowerCase());
    const matchesSector = selectedSector === 'All' || bid.sector === selectedSector;
    const matchesStatus = selectedStatus === 'All' || bid.status === selectedStatus;
    
    return matchesSearch && matchesSector && matchesStatus;
  });

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Loading proposal portfolio...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerTitle}>
          <h1>Proposal Repository</h1>
          <p>Manage, track, and analyze your active and historic bidding portfolio.</p>
        </div>
        <Link href="/bids/new" className="btn btn-primary">
          <Plus className={styles.plusIcon} /> New RFP Analysis
        </Link>
      </header>

      {/* Filters Toolbar */}
      <section className={`${styles.filterBar} glass-panel`}>
        <div className={styles.searchWrapper}>
          <Search className={styles.searchIcon} />
          <input 
            type="text" 
            placeholder="Search by proposal title or client name..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={styles.searchInput}
          />
        </div>

        <div className={styles.filtersGroup}>
          <div className={styles.filterItem}>
            <Filter className={styles.filterIcon} />
            <select 
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="All">All Sectors</option>
              {sectors.filter(s => s !== 'All').map(sec => (
                <option key={sec} value={sec}>{sec}</option>
              ))}
            </select>
          </div>

          <div className={styles.filterItem}>
            <SlidersHorizontal className={styles.filterIcon} />
            <select 
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="All">All Statuses</option>
              {statuses.filter(s => s !== 'All').map(stat => (
                <option key={stat} value={stat}>{stat.replace('_', ' ').toUpperCase()}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Bids Table / List */}
      <section className={`${styles.tableWrapper} glass-panel`}>
        {filteredBids.length === 0 ? (
          <div className={styles.emptyState}>
            <AlertCircle className={styles.emptyIcon} />
            <h3>No Proposals Found</h3>
            <p>No proposals matched your current search criteria. Try modifying your filters or create a new proposal analysis.</p>
            <Link href="/bids/new" className="btn btn-secondary" style={{ marginTop: '1rem' }}>
              Create New Bid
            </Link>
          </div>
        ) : (
          <table className={styles.bidsTable}>
            <thead>
              <tr>
                <th>Bid Proposal & Client</th>
                <th>Sector</th>
                <th>Budget</th>
                <th>Status</th>
                <th>Submission Deadline</th>
                <th>Compliance</th>
                <th>Win Probability</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredBids.map(bid => (
                <tr key={bid.id} className={styles.tableRow}>
                  <td>
                    <Link href={`/bids/${bid.id}`} className={styles.bidInfo}>
                      <span className={styles.bidName}>{bid.bid_name}</span>
                      <span className={styles.bidClient}>{bid.client}</span>
                    </Link>
                  </td>
                  <td>
                    <span className={styles.sectorText}>{bid.sector}</span>
                  </td>
                  <td>
                    <span className={styles.budgetText}>{bid.budget}</span>
                  </td>
                  <td>
                    <span className={`badge badge-${bid.status}`}>
                      {bid.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td>
                    <div className={styles.deadlineCell}>
                      <Calendar className={styles.calendarIcon} />
                      <span>{bid.deadline}</span>
                    </div>
                  </td>
                  <td>
                    <div className={styles.scoreCell}>
                      <span className={styles.scoreValue}>
                        {bid.compliance_score !== null ? `${bid.compliance_score}%` : '—'}
                      </span>
                      {bid.compliance_score !== null && (
                        <div className={styles.smallProgress}>
                          <div 
                            className={styles.smallProgressFill} 
                            style={{ 
                              width: `${bid.compliance_score}%`,
                              backgroundColor: getScoreColor(bid.compliance_score)
                            }}
                          ></div>
                        </div>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className={styles.scoreCell}>
                      <span className={styles.scoreValue} style={{ color: 'var(--gold-accent)', fontWeight: 700 }}>
                        {bid.win_probability !== null ? `${bid.win_probability}%` : '—'}
                      </span>
                      {bid.win_probability !== null && (
                        <div className={styles.smallProgress}>
                          <div 
                            className={styles.smallProgressFill} 
                            style={{ 
                              width: `${bid.win_probability}%`,
                              backgroundColor: 'var(--gold-accent)'
                            }}
                          ></div>
                        </div>
                      )}
                    </div>
                  </td>
                  <td>
                    <Link href={`/bids/${bid.id}`} className={styles.actionLink}>
                      <ChevronRight className={styles.actionIcon} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

function getScoreColor(score: number): string {
  if (score >= 80) return 'var(--success)';
  if (score >= 50) return 'var(--warning)';
  return 'var(--danger)';
}
