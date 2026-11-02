import React, { useState } from 'react';
import Dashboard from './pages/Dashboard';
import Feeders from './pages/Feeders';
import Optimization from './pages/Optimization';
import History from './pages/History';
import { Zap, LayoutDashboard, Sliders, Cpu, History as HistoryIcon, ShieldCheck } from 'lucide-react';

export default function App() {
  const [currentPage, setCurrentPage] = useState('DASHBOARD');

  return (
    <div className="app-container">
      {/* Top Glassmorphic Navigation Bar */}
      <header className="top-navbar">
        <div className="brand-section">
          <div className="brand-logo-glow">
            <Zap size={24} fill="currentColor" />
          </div>
          <div>
            <div className="brand-title">UrjaSetu</div>
            <div className="brand-subtitle">AI Fair Rural Power Optimizer</div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="nav-links">
          <button
            className={`nav-item ${currentPage === 'DASHBOARD' ? 'active' : ''}`}
            onClick={() => setCurrentPage('DASHBOARD')}
          >
            <LayoutDashboard size={16} />
            <span>Dashboard</span>
          </button>
          <button
            className={`nav-item ${currentPage === 'FEEDERS' ? 'active' : ''}`}
            onClick={() => setCurrentPage('FEEDERS')}
          >
            <Sliders size={16} />
            <span>Feeder Grid</span>
          </button>
          <button
            className={`nav-item ${currentPage === 'OPTIMIZATION' ? 'active' : ''}`}
            onClick={() => setCurrentPage('OPTIMIZATION')}
          >
            <Cpu size={16} />
            <span>Optimization Lab</span>
          </button>
          <button
            className={`nav-item ${currentPage === 'HISTORY' ? 'active' : ''}`}
            onClick={() => setCurrentPage('HISTORY')}
          >
            <HistoryIcon size={16} />
            <span>Audit History</span>
          </button>
        </nav>

        {/* Live Grid Health Status Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
          <div className="header-status-badge">
            <span className="status-dot"></span>
            <span>OPTIMIZER ACTIVE</span>
          </div>
        </div>
      </header>

      {/* Main Page Area */}
      <main className="main-content">
        {currentPage === 'DASHBOARD' && <Dashboard />}
        {currentPage === 'FEEDERS' && <Feeders />}
        {currentPage === 'OPTIMIZATION' && <Optimization />}
        {currentPage === 'HISTORY' && <History />}
      </main>

      {/* Footer */}
      <footer style={{
        textAlign: 'center',
        padding: '1.5rem',
        borderTop: '1px solid var(--border-subtle)',
        fontSize: '0.8rem',
        color: 'var(--text-muted)',
      }}>
        <div>
          UrjaSetu: AI-Based Fair Power Allocation and Intelligent Load Shedding Decision Support System
        </div>
        <div style={{ marginTop: '0.3rem', fontSize: '0.74rem' }}>
          Engine: SciPy HiGHS Constrained Linear Programming • Multi-Objective Anti-Starvation & Critical Protection
        </div>
      </footer>
    </div>
  );
}
