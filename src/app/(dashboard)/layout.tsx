import React from 'react';
import Sidebar from '../../components/Sidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{ 
        flex: 1, 
        marginLeft: '280px', 
        padding: '2.5rem', 
        backgroundColor: '#0A0F1C',
        minHeight: '100vh',
        overflowX: 'hidden'
      }}>
        {children}
      </main>
    </div>
  );
}
