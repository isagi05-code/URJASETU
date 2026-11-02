import React, { useState } from 'react';
import { Scale, Zap, ShieldAlert, Cpu, CheckCircle2, BookOpen, ArrowRight } from 'lucide-react';
import { api } from '../services/api';

export default function Optimization() {
  const [testResult, setTestResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [supplyInput, setSupplyInput] = useState(14.0);

  const runSimulation = async (algorithm) => {
    try {
      setRunning(true);
      const res = await api.runOptimization({
        available_supply_mw: supplyInput,
        criticality_weight: 0.5,
        fairness_weight: 0.3,
        essential_demand_weight: 0.2,
        strict_critical_protection: true,
        algorithm: algorithm,
      });
      setTestResult(res);
    } catch (err) {
      alert(`Error running optimization: ${err.message}`);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div>
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
              <span className="badge badge-cyan">MATHEMATICAL OPTIMIZATION LAB</span>
              <span className="badge badge-emerald">HIGH-PERFORMANCE HIGHS SOLVER</span>
            </div>
            <h1 className="card-title" style={{ fontSize: '1.35rem' }}>
              <Cpu size={24} color="var(--cyan)" />
              Constrained Optimization Formulation & Formulation Engine
            </h1>
            <p className="card-subtitle">
              Mathematical formulation of the multi-objective rural load shedding problem with anti-starvation fairness and hard service guarantees.
            </p>
          </div>
        </div>

        {/* Mathematical Equations Card Grid */}
        <div className="grid-2" style={{ gap: '1.25rem', marginBottom: '1.5rem' }}>
          <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '1.25rem' }}>
            <h3 style={{ fontSize: '0.98rem', color: 'var(--cyan)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Zap size={16} /> 1. Objective Function Formulation
            </h3>
            <div className="mono" style={{ background: 'rgba(0,0,0,0.4)', padding: '0.8rem 1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.88rem', color: 'var(--cyan)' }}>
              maximize ∑ (w_i · P_i) - λ · Inequity
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.75rem', lineHeight: '1.4' }}>
              Maximizes total power allocated \(P_i\) weighted by feeder priority \(w_i\), while penalizing outage inequality across villages through penalty factor \(\lambda\).
            </p>
          </div>

          <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '1.25rem' }}>
            <h3 style={{ fontSize: '0.98rem', color: 'var(--rose)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldAlert size={16} /> 2. Essential Protection Constraints
            </h3>
            <div className="mono" style={{ background: 'rgba(0,0,0,0.4)', padding: '0.8rem 1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.88rem', color: 'var(--rose)' }}>
              ∑ P_i ≤ Available Supply S
              <br />
              0 ≤ P_i ≤ Demand_i
              <br />
              P_critical ≥ Minimum Essential MW
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.75rem', lineHeight: '1.4' }}>
              Enforces grid balance constraints, prevents power over-allocation, and guarantees non-zero power to healthcare and water treatment centers.
            </p>
          </div>
        </div>

        {/* Live Lab Controller */}
        <div style={{
          background: 'rgba(15, 23, 42, 0.8)',
          border: '1px solid var(--border-medium)',
          borderRadius: 'var(--radius-lg)',
          padding: '1.25rem',
        }}>
          <h3 style={{ fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '0.75rem' }}>
            Interactive Algorithm Execution Testbench
          </h3>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            <div style={{ minWidth: '220px' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>
                Simulated Available Generation: <strong className="mono" style={{ color: 'var(--cyan)' }}>{supplyInput} MW</strong>
              </label>
              <input
                type="range"
                min="6.0"
                max="26.0"
                step="0.5"
                value={supplyInput}
                onChange={(e) => setSupplyInput(parseFloat(e.target.value))}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => runSimulation('OR_TOOLS_MILP')}
                disabled={running}
              >
                Execute Fair Optimizer (HiGHS)
              </button>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => runSimulation('ROTATIONAL_BASELINE')}
                disabled={running}
              >
                Execute Rotational Baseline
              </button>
            </div>
          </div>

          {testResult && (
            <div style={{
              background: 'rgba(0, 240, 255, 0.04)',
              border: '1px solid rgba(0, 240, 255, 0.2)',
              borderRadius: 'var(--radius-md)',
              padding: '1rem',
              marginTop: '1rem',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                <span style={{ fontWeight: 700, color: 'var(--cyan)' }}>
                  Result Summary ({testResult.algorithm_used})
                </span>
                <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Solve Time: {testResult.solve_time_ms} ms
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.8rem', fontSize: '0.85rem' }}>
                <div>
                  <span style={{ color: 'var(--text-secondary)' }}>Allocated Power:</span>{' '}
                  <strong className="mono" style={{ color: 'var(--emerald)' }}>{testResult.available_supply_mw} MW</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)' }}>Unserved Deficit:</span>{' '}
                  <strong className="mono" style={{ color: 'var(--rose)' }}>{testResult.unserved_mw} MW</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)' }}>Critical Protected:</span>{' '}
                  <strong className="mono" style={{ color: 'var(--emerald)' }}>{testResult.critical_protected_count} facilities</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)' }}>Fairness Equity Index:</span>{' '}
                  <strong className="mono" style={{ color: 'var(--cyan)' }}>{(testResult.fairness_index * 100).toFixed(1)}%</strong>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
