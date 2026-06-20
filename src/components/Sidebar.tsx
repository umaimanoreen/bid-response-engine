'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  FileText, 
  PlusCircle, 
  BarChart3, 
  Database,
  Award,
  LogOut,
  ChevronRight
} from 'lucide-react';
import styles from './Sidebar.module.css';

export default function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Bids & Proposals', path: '/bids', icon: FileText },
    { name: 'New RFP Analysis', path: '/bids/new', icon: PlusCircle },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 },
    { name: 'Capability Library', path: '/capabilities', icon: Database },
  ];

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <div className={styles.logoContainer}>
          <Award className={styles.logoIcon} />
        </div>
        <div className={styles.brandText}>
          <span className={styles.brandTitle}>TEKROWE</span>
          <span className={styles.brandSubtitle}>Bid Engine</span>
        </div>
      </div>

      <nav className={styles.nav}>
        <div className={styles.navGroupTitle}>Navigation</div>
        <ul className={styles.navList}>
          {navItems.map((item) => {
            const Icon = item.icon;
            // Matches path exactly or is a subpath of it (except for home)
            const isActive = item.path === '/' 
              ? pathname === '/' 
              : pathname.startsWith(item.path);

            return (
              <li key={item.path} className={styles.navItem}>
                <Link 
                  href={item.path} 
                  className={`${styles.navLink} ${isActive ? styles.active : ''}`}
                >
                  <Icon className={styles.navIcon} />
                  <span className={styles.navLabel}>{item.name}</span>
                  {isActive && <ChevronRight className={styles.activeIndicator} />}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className={styles.footer}>
        <div className={styles.userProfile}>
          <div className={styles.avatar}>AM</div>
          <div className={styles.userInfo}>
            <span className={styles.userName}>Adeel Malik</span>
            <span className={styles.userRole}>Bid Manager</span>
          </div>
        </div>
        <div className={styles.logoutBtn}>
          <LogOut className={styles.logoutIcon} />
          <span>Exit Engine</span>
        </div>
      </div>
    </aside>
  );
}
