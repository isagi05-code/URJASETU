import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { History as HistoryIcon, ShieldAlert, CheckCircle, FileText, Clock, AlertTriangle } from 'lucide-react';

export default function History() {
  const [activeTab, setActiveTab] = useState('ALLOCATIONS');
  const [allocations, setAllocations] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [outages, setOutages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, [activeTab]);

  const loadHistory = async () => {
    try {
      setLoading(true);
      if (activeTab === 'ALLOCATIONS') {
        const data = await api.getAllocationsHistory(30);
        setAllocations(data);
      } else if (activeTab === 'AUDIT') {
        const data = await api.getAuditTrail(50);
        setAuditLogs(data);
      } else if (activeTab === 'OUTAGES') {
        const data = await api.getOutages(50);
        setOutages(data);
      }
    } catch (err) {
      console.error('Failed to load history:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <div>
            <h1 className="card-title" style={{ fontSize: '1.35rem' }}>
              <HistoryIcon size={24} color="var(--cyan)" />
              Audit Trail & Historical Load Shedding Ledger
            </h1>
            <p className="card-subtitle">
              Immutable audit logs tracking optimization recommendations, operator approvals, manual overrides, and historical feeder interruptions.
            </p>
          </div>

          {/* Tab Selector */}
          <div style={{ display: 'flex', gap: '0.4rem', background: 'rgba(0,0,0,0.3)', padding: '0.3rem', borderRadius: 'var(--radius-md)' }}>
            <button
              className={`btn btn-sm ${activeTab === 'ALLOCATIONS' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setActiveTab('ALLOCATIONS')}
            >
              Optimization Runs
            </button>
            <button
              className={`btn btn-sm ${activeTab === 'AUDIT' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setActiveTab('AUDIT')}
            >
              Operator Audit Trail
            </button>
            <button
              className={`btn btn-sm ${activeTab === 'OUTAGES' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setActiveTab('OUTAGES')}
            >
              Outage Events
            </button>
          </div>
        </div>

        {/* Tab 1: Allocations History */}
        {activeTab === 'ALLOCATIONS' && (
          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Result ID</th>
                  <th>Timestamp</th>
                  <th>Supply / Demand</th>
                  <th>Deficit</th>
                  <th>Protected Critical</th>
                  <th>Fairness Index</th>
                  <th>Status</th>
                  <th>Algorithm</th>
                </tr>
              </thead>
              <tbody>
                {allocations.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No past optimization runs recorded.
                    </td>
                  </tr>
                ) : (
                  allocations.map((a) => (
                    <tr key={a.result_id}>
                      <td className="mono" style={{ color: 'var(--cyan)', fontWeight: 600 }}>
                        {a.result_id.substring(0, 12)}...
                      </td>
                      <td style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        {new Date(a.timestamp).toLocaleString()}
                      </td>
                      <td>
                        <span className="mono">{a.available_supply_mw?.toFixed(1)}</span> /{' '}
                        <span className="mono">{a.total_demand_mw?.toFixed(1)} MW</span>
                      </td>
                      <td>
                        <span className="mono" style={{ color: a.shortage_mw > 0 ? 'var(--rose)' : 'var(--emerald)' }}>
                          {a.shortage_mw?.toFixed(1)} MW
                        </span>
                      </td>
                      <td>
                        <span className="mono" style={{ color: 'var(--emerald)' }}>
                          {a.critical_protected_count} facilities
                        </span>
                      </td>
                      <td>
                        <span className="mono" style={{ color: 'var(--cyan)' }}>
                          {((a.fairness_index || 0) * 100).toFixed(1)}%
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${a.approval_status === 'APPROVED' ? 'badge-emerald' : a.approval_status === 'OVERRIDDEN' ? 'badge-amber' : 'badge-muted'}`}>
                          {a.approval_status || 'PENDING'}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {a.algorithm_used || 'OR_TOOLS_MILP'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Operator Audit Trail */}
        {activeTab === 'AUDIT' && (
          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Log ID</th>
                  <th>Timestamp</th>
                  <th>Action Type</th>
                  <th>Operator Name</th>
                  <th>Action Details / Notes</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No operator actions logged yet.
                    </td>
                  </tr>
                ) : (
                  auditLogs.map((log) => (
                    <tr key={log.log_id}>
                      <td className="mono" style={{ color: 'var(--text-muted)' }}>#{log.log_id}</td>
                      <td style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td>
                        <span className={`badge ${log.action === 'APPROVE_SCHEDULE' ? 'badge-emerald' : log.action === 'MANUAL_OVERRIDE' ? 'badge-amber' : 'badge-cyan'}`}>
                          {log.action}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600 }}>{log.operator_name}</td>
                      <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{log.details}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Outage Events */}
        {activeTab === 'OUTAGES' && (
          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Outage ID</th>
                  <th>Feeder ID</th>
                  <th>Start Time</th>
                  <th>Duration (Mins)</th>
                  <th>Reason</th>
                  <th>Count</th>
                </tr>
              </thead>
              <tbody>
                {outages.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No outage events retrieved.
                    </td>
                  </tr>
                ) : (
                  outages.map((o) => (
                    <tr key={o.outage_id}>
                      <td className="mono" style={{ color: 'var(--text-muted)' }}>#{o.outage_id}</td>
                      <td className="mono" style={{ color: 'var(--cyan)' }}>{o.feeder_id}</td>
                      <td style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{o.start_time}</td>
                      <td>
                        <span className="mono" style={{ fontWeight: 700, color: o.duration_minutes > 120 ? 'var(--rose)' : 'var(--amber)' }}>
                          {o.duration_minutes} mins
                        </span>
                      </td>
                      <td>
                        <span className="badge badge-muted">{o.reason}</span>
                      </td>
                      <td className="mono">{o.interruption_count}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
