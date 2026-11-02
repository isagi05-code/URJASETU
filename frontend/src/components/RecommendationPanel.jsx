import React, { useState } from 'react';
import { Sliders, Play, CheckCircle, RefreshCw, Scale, Shield, AlertTriangle, FileText } from 'lucide-react';

export default function RecommendationPanel({
  onRunOptimization,
  onRunComparison,
  onApproveSchedule,
  currentResult,
  isOptimizing,
  availableSupply,
}) {
  const [criticalityWeight, setCriticalityWeight] = useState(0.50);
  const [fairnessWeight, setFairnessWeight] = useState(0.30);
  const [essentialWeight, setEssentialWeight] = useState(0.20);
  const [strictProtection, setStrictProtection] = useState(true);
  const [operatorName, setOperatorName] = useState('Chief Operator Sharma');
  const [operatorNotes, setOperatorNotes] = useState('');
  const [showApprovalModal, setShowApprovalModal] = useState(false);

  const handleRun = () => {
    onRunOptimization({
      available_supply_mw: availableSupply,
      criticality_weight: criticalityWeight,
      fairness_weight: fairnessWeight,
      essential_demand_weight: essentialWeight,
      strict_critical_protection: strictProtection,
      algorithm: 'OR_TOOLS_MILP',
    });
  };

  const handleCompare = () => {
    onRunComparison({
      available_supply_mw: availableSupply,
      criticality_weight: criticalityWeight,
      fairness_weight: fairnessWeight,
      essential_demand_weight: essentialWeight,
      strict_critical_protection: strictProtection,
    });
  };

  const handleConfirmApproval = () => {
    if (!currentResult?.result_id) return;
    onApproveSchedule(currentResult.result_id, {
      operator_name: operatorName,
      notes: operatorNotes || 'Schedule confirmed and dispatched to sub-station grid relays.',
    });
    setShowApprovalModal(false);
  };

  return (
    <>
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Sliders size={20} color="var(--cyan)" />
              Operator Control Center & Optimization Parameters
            </h2>
            <p className="card-subtitle">
              Calibrate multi-objective mathematical weights for essential services vs village equity.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <button
              className="btn btn-outline btn-sm"
              onClick={handleCompare}
              disabled={isOptimizing}
            >
              <Scale size={15} /> Benchmark vs Rotational
            </button>
            <button
              className="btn btn-primary"
              onClick={handleRun}
              disabled={isOptimizing}
            >
              {isOptimizing ? <RefreshCw size={15} className="spin" /> : <Play size={15} />}
              {isOptimizing ? 'Optimizing...' : 'Run Fair Optimizer'}
            </button>
          </div>
        </div>

        {/* Sliders Grid */}
        <div className="grid-3" style={{ marginBottom: '1.25rem' }}>
          <div className="slider-container" style={{ background: 'rgba(255, 255, 255, 0.02)', padding: '0.9rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <div className="slider-label-row">
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Shield size={14} color="var(--rose)" /> Criticality Priority
              </span>
              <strong className="mono" style={{ color: 'var(--cyan)' }}>{(criticalityWeight * 100).toFixed(0)}%</strong>
            </div>
            <input
              type="range"
              min="0.1"
              max="1.0"
              step="0.05"
              value={criticalityWeight}
              onChange={(e) => setCriticalityWeight(parseFloat(e.target.value))}
            />
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Protects hospitals, clinics & drinking water</div>
          </div>

          <div className="slider-container" style={{ background: 'rgba(255, 255, 255, 0.02)', padding: '0.9rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <div className="slider-label-row">
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Scale size={14} color="var(--violet)" /> Historical Fairness
              </span>
              <strong className="mono" style={{ color: 'var(--violet)' }}>{(fairnessWeight * 100).toFixed(0)}%</strong>
            </div>
            <input
              type="range"
              min="0.0"
              max="1.0"
              step="0.05"
              value={fairnessWeight}
              onChange={(e) => setFairnessWeight(parseFloat(e.target.value))}
            />
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Compensates villages with past outages</div>
          </div>

          <div className="slider-container" style={{ background: 'rgba(255, 255, 255, 0.02)', padding: '0.9rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <div className="slider-label-row">
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle size={14} color="var(--emerald)" /> Minimum Essential Load
              </span>
              <strong className="mono" style={{ color: 'var(--emerald)' }}>{(essentialWeight * 100).toFixed(0)}%</strong>
            </div>
            <input
              type="range"
              min="0.0"
              max="1.0"
              step="0.05"
              value={essentialWeight}
              onChange={(e) => setEssentialWeight(parseFloat(e.target.value))}
            />
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Guarantees minimum non-zero feeder supply</div>
          </div>
        </div>

        {/* Strict Protection & Approval Banner */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          paddingTop: '1rem',
          borderTop: '1px solid var(--border-subtle)',
        }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.85rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={strictProtection}
              onChange={(e) => setStrictProtection(e.target.checked)}
              style={{ width: '16px', height: '16px', accentColor: 'var(--cyan)' }}
            />
            <span style={{ color: 'var(--text-secondary)' }}>
              Strict Critical Protection (Hard constraints on hospitals & water treatment pumps)
            </span>
          </label>

          {currentResult && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Status: <strong style={{ color: currentResult.approval_status === 'APPROVED' ? 'var(--emerald)' : 'var(--amber)' }}>
                  {currentResult.approval_status || 'PENDING OPERATOR APPROVAL'}
                </strong>
              </span>

              {currentResult.approval_status !== 'APPROVED' && (
                <button
                  className="btn btn-success btn-sm"
                  onClick={() => setShowApprovalModal(true)}
                >
                  <CheckCircle size={14} /> Approve & Dispatch Schedule
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Approval Modal */}
      {showApprovalModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-subtle)' }}>
              <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--emerald)' }}>
                <CheckCircle size={20} /> Authorize & Dispatch Load Shedding Schedule
              </h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                Run ID: <span className="mono" style={{ color: 'var(--cyan)' }}>{currentResult?.result_id}</span>
              </p>
            </div>

            <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>
                  Operator Name / Badge ID:
                </label>
                <input
                  type="text"
                  className="form-input"
                  value={operatorName}
                  onChange={(e) => setOperatorName(e.target.value)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>
                  Approval Notes & Observations:
                </label>
                <textarea
                  className="form-input"
                  rows={3}
                  value={operatorNotes}
                  onChange={(e) => setOperatorNotes(e.target.value)}
                  placeholder="e.g., Reviewed critical feeder guarantees. Verified water treatment plant power levels."
                />
              </div>

              <div style={{
                background: 'rgba(16, 185, 129, 0.08)',
                padding: '0.8rem 1rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.8rem',
                color: 'var(--text-secondary)',
              }}>
                By approving, this schedule is written to the immutable audit database and feeder statuses are transitioned.
              </div>
            </div>

            <div style={{ padding: '1rem 1.5rem', background: 'rgba(0,0,0,0.2)', display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button className="btn btn-outline btn-sm" onClick={() => setShowApprovalModal(false)}>
                Cancel
              </button>
              <button className="btn btn-success btn-sm" onClick={handleConfirmApproval}>
                Confirm & Dispatch
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
