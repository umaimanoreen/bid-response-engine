'use client';

import React, { useEffect, useState } from 'react';
import { 
  Search, 
  Filter, 
  Award, 
  Calendar, 
  DollarSign, 
  Clock, 
  Database,
  SlidersHorizontal,
  Bookmark
} from 'lucide-react';
import styles from './Capabilities.module.css';
import { Capability } from '../../../lib/types';

export default function Capabilities() {
  const [capabilities, setCapabilities] = useState<Capability[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('All');

  useEffect(() => {
    fetch('/api/capabilities')
      .then(res => res.json())
      .then(data => {
        setCapabilities(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching capabilities:', err);
        setLoading(false);
      });
  }, []);

  const domains = ['All', ...Array.from(new Set(capabilities.map(c => c.domain)))];

  const filteredCapabilities = capabilities.filter(cap => {
    const matchesSearch = 
      cap.project_summary.toLowerCase().includes(search.toLowerCase()) ||
      cap.certification.toLowerCase().includes(search.toLowerCase()) ||
      cap.cap_id.toLowerCase().includes(search.toLowerCase());
      
    const matchesDomain = selectedDomain === 'All' || cap.domain === selectedDomain;
    
    return matchesSearch && matchesDomain;
  });

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Loading corporate capability library...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerTitle}>
          <h1>Capability Library</h1>
          <p>Explore corporate past projects, certifications, contract references, and domain credentials.</p>
        </div>
      </header>

      {/* Filter controls */}
      <section className={`${styles.filterBar} glass-panel`}>
        <div className={styles.searchWrapper}>
          <Search className={styles.searchIcon} />
          <input 
            type="text" 
            placeholder="Search capabilities by keywords, project ID, or certifications..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={styles.searchInput}
          />
        </div>

        <div className={styles.filtersGroup}>
          <div className={styles.filterItem}>
            <Filter className={styles.filterIcon} />
            <select 
              value={selectedDomain}
              onChange={(e) => setSelectedDomain(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="All">All Domains</option>
              {domains.filter(d => d !== 'All').map(dom => (
                <option key={dom} value={dom}>{dom}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Capabilities Grid */}
      <section className={styles.grid}>
        {filteredCapabilities.length === 0 ? (
          <div className={styles.emptyState}>
            <Database className={styles.emptyIcon} />
            <h3>No Capabilities Found</h3>
            <p>No corporate credentials matched your current search parameters. Try clearing your filters.</p>
          </div>
        ) : (
          filteredCapabilities.map(cap => (
            <div key={cap.id} className="glass-card">
              <div className={styles.cardHeader}>
                <div className={styles.domainWrapper}>
                  <Bookmark className={styles.domainIcon} />
                  <span className={styles.domainName}>{cap.domain}</span>
                </div>
                <span className={styles.capId}>{cap.cap_id}</span>
              </div>

              <div className={styles.cardBody}>
                <p className={styles.summary}>{cap.project_summary}</p>
                
                {cap.certification && cap.certification !== 'N/A' && (
                  <div className={styles.certWrapper}>
                    <Award className={styles.certIcon} />
                    <span className={styles.certText}>Certified: {cap.certification}</span>
                  </div>
                )}
              </div>

              <div className={styles.cardFooter}>
                <div className={styles.metaItem}>
                  <DollarSign className={styles.metaIcon} />
                  <span>{cap.contract_value}</span>
                </div>

                <div className={styles.metaItem}>
                  <Calendar className={styles.metaIcon} />
                  <span>{cap.year_completed}</span>
                </div>

                <div className={styles.metaItem}>
                  <Clock className={styles.metaIcon} />
                  <span>{cap.duration_months}m</span>
                </div>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
