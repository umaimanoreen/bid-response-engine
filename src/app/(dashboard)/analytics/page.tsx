'use client';

import React, { useEffect, useState } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  PieChart, 
  Pie, 
  Cell, 
  Legend 
} from 'recharts';
import { 
  TrendingUp, 
  CheckSquare, 
  Clock, 
  Sliders,
  Award,
  Zap,
  BarChart3,
  ListCollapse,
  Activity
} from 'lucide-react';
import styles from './Analytics.module.css';
import { AnalyticsData } from '../../../lib/types';

export default function Analytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/analytics')
      .then(res => res.json())
      .then(d => {
        setData(d);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching analytics:', err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Analyzing company history and sector performances...</p>
      </div>
    );
  }

  if (!data) return null;

  const colors = {
    gold: '#C9A84C',
    navyLight: '#1A233D',
    navyDeep: '#0D1425',
    success: '#4ADE80',
    warning: '#FBBF24',
    danger: '#EF4444'
  };

  const pieColors = [colors.gold, '#60A5FA', colors.success, colors.warning];

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerTitle}>
          <h1>Portfolio Analytics</h1>
          <p>Historical trends, manager performance, and sector win rate distributions.</p>
        </div>
      </header>

      {/* KPI Cards */}
      <section className={styles.kpiRow}>
        <div className="glass-card">
          <div className={styles.kpiHeader}>
            <span>Overall Win Rate</span>
            <TrendingUp className={styles.kpiIcon} style={{ color: colors.gold }} />
          </div>
          <h2>{data.winRate}%</h2>
          <span className={styles.kpiSub}>{data.wonBids} Wins out of {data.totalBids} Bids</span>
        </div>

        <div className="glass-card">
          <div className={styles.kpiHeader}>
            <span>Average Compliance</span>
            <Award className={styles.kpiIcon} style={{ color: colors.success }} />
          </div>
          <h2>{data.avgComplianceScore}%</h2>
          <span className={styles.kpiSub}>Compliance benchmark avg</span>
        </div>

        <div className="glass-card">
          <div className={styles.kpiHeader}>
            <span>Avg Response Speed</span>
            <Clock className={styles.kpiIcon} style={{ color: '#60A5FA' }} />
          </div>
          <h2>{data.avgResponseTime}h</h2>
          <span className={styles.kpiSub}>Average preparation hours</span>
        </div>

        <div className="glass-card">
          <div className={styles.kpiHeader}>
            <span>Avg Gaps Found</span>
            <Activity className={styles.kpiIcon} style={{ color: colors.warning }} />
          </div>
          <h2>{data.avgGapsFound}</h2>
          <span className={styles.kpiSub}>Requirements missing / bid</span>
        </div>
      </section>

      {/* Charts Grid */}
      <section className={styles.chartsGrid}>
        
        {/* CHART 1: Monthly Bid Trend */}
        <div className={`${styles.chartCard} glass-card`}>
          <h3>Monthly Bid & Success Trends</h3>
          <div className={styles.chartWrapper}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.monthlyTrend}>
                <defs>
                  <linearGradient id="colorBids" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={colors.gold} stopOpacity={0.2}/>
                    <stop offset="95%" stopColor={colors.gold} stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorWins" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={colors.success} stopOpacity={0.2}/>
                    <stop offset="95%" stopColor={colors.success} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="var(--cream-muted)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--cream-muted)" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ background: '#0D1425', border: '1px solid var(--gold-border)', borderRadius: '8px' }} 
                  labelStyle={{ color: 'var(--cream-light)', fontFamily: 'var(--font-serif)' }}
                />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Area type="monotone" name="Total Bids" dataKey="bids" stroke={colors.gold} fillOpacity={1} fill="url(#colorBids)" />
                <Area type="monotone" name="Wins" dataKey="wins" stroke={colors.success} fillOpacity={1} fill="url(#colorWins)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 2: Win Rate by Sector */}
        <div className={`${styles.chartCard} glass-card`}>
          <h3>Sector Win Rate Distribution</h3>
          <div className={styles.chartWrapper}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.sectorBreakdown}>
                <XAxis dataKey="sector" stroke="var(--cream-muted)" fontSize={11} tickLine={false} />
                <YAxis unit="%" stroke="var(--cream-muted)" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ background: '#0D1425', border: '1px solid var(--gold-border)', borderRadius: '8px' }} 
                  labelStyle={{ color: 'var(--cream-light)' }}
                />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Bar name="Win Rate" dataKey="winRate" fill={colors.gold} radius={[4, 4, 0, 0]}>
                  {data.sectorBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.winRate >= 60 ? colors.success : entry.winRate >= 45 ? colors.gold : colors.warning} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 3: Manager Performance */}
        <div className={`${styles.chartCard} glass-card`}>
          <h3>Bid Manager Performance</h3>
          <div className={styles.chartWrapper}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.managerPerformance} layout="vertical">
                <XAxis type="number" stroke="var(--cream-muted)" fontSize={11} tickLine={false} />
                <YAxis type="category" dataKey="manager" stroke="var(--cream-muted)" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ background: '#0D1425', border: '1px solid var(--gold-border)', borderRadius: '8px' }} 
                />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Bar name="Total Bids Managed" dataKey="total" fill={colors.navyLight} radius={[0, 4, 4, 0]} />
                <Bar name="Bids Won" dataKey="wins" fill={colors.success} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 4: Compliance Distribution */}
        <div className={`${styles.chartCard} glass-card`}>
          <h3>Compliance Range Spans</h3>
          <div className={styles.chartWrapper}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.complianceDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="count"
                  nameKey="range"
                  label
                >
                  {data.complianceDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#0D1425', border: '1px solid var(--gold-border)', borderRadius: '8px' }} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </section>
    </div>
  );
}
