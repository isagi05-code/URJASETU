import React, { useState } from 'react';
import { AlertTriangle, ShieldAlert, Check } from 'lucide-react';

export default function OverrideModal({ feeder, currentAllocated, onClose, onConfirm }) {
  const [overrideMw, setOverrideMw] = useState(currentAllocated || 0);
  const [reason, setReason] = useState('Critical surgery underway / temporary emergency power needed');
  const [operatorName, setOperatorName] = useState('Chief Operator Sharma');

  if (!feeder) return null;

  const maxDemand = parseFloat(feeder.demand_mw || 2.0);

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm({
      feeder_id: feeder.feeder_id,
      override_mw: parseFloat(overrideMw),
      operator_name: operatorName,
      reason: reason,
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <form onSubmit={handleSubmit}>
          <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-subtle)' }}>
            <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--amber)' }}>
              <ShieldAlert size={20} /> Authorized Feeder Manual Override
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
              Target: <strong style={{ color: 'var(--text-primary)' }}>{feeder.name}</strong> ({feeder.feeder_code})
            </p>
          </div>

          <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{
              background: 'rgba(245, 158, 11, 0.08)',
              border: '1px solid rgba(245, 158, 11, 0.25)',
              padding: '0.8rem 1rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.8rem',
              color: 'var(--text-secondary)',
            }}>
              <strong style={{ color: 'var(--amber)' }}>Audit Warning:</strong> Manual overrides bypass algorithmic optimization. Every adjustment is recorded with operator credentials and timestamps.
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>
                <span>Override Allocation (MW):</span>
                <span className="mono" style={{ color: 'var(--cyan)' }}>{overrideMw} / {maxDemand.toFixed(2)} MW</span>
              </div>
              <input
                type="range"
                min="0"
                max={maxDemand}
                step="0.05"
                value={overrideMw}
                onChange={(e) => setOverrideMw(parseFloat(e.target.value))}
              />
              <input
                type="number"
                step="0.05"
                min="0"
                max={maxDemand}
                className="form-input"
                style={{ marginTop: '0.5rem' }}
                value={overrideMw}
                onChange={(e) => setOverrideMw(parseFloat(e.target.value) || 0)}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>
                Mandatory Override Justification / Reason:
              </label>
              <textarea
                className="form-input"
                rows={2}
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="State medical emergency, pump repair, or substation contingency..."
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>
                Authorizing Operator:
              </label>
              <input
                type="text"
                className="form-input"
                required
                value={operatorName}
                onChange={(e) => setOperatorName(e.target.value)}
              />
            </div>
          </div>

          <div style={{ padding: '1rem 1.5rem', background: 'rgba(0,0,0,0.2)', display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              <Check size={14} /> Commit Override & Log Audit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
