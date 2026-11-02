import React from 'react';
import { ShieldCheck, Scale, Zap, CheckCircle2, XCircle, TrendingDown, Clock, ArrowRight } from 'lucide-react';

export default function OptimizerComparison({ comparisonData, onApplyRecommended }) {
  if (!comparisonData) return null;

  const { optimized, baseline, comparison_summary } = comparisonData;
  if (!optimized || !baseline) return null;

  const critTotal = (optimized.critical_protected_count || 0) + (optimized.critical_at_risk_count || 0);
  const optCrit = optimized.critical_protected_count || 0;
  const baseCrit = baseline.critical_protected_count || 0;
  const savedCrit = Math.max(0, optCrit - baseCrit);

  const optFairness = (optimized.fairness_index * 100).toFixed(1);
  const baseFairness = (baseline.fairness_index * 100).toFixed(1);
  const fairnessGain = (optimized.fairness_index - baseline.fairness_index) * 100;

  const optGini = (optimized.gini_inequity || 0).toFixed(3);
  const baseGini = (baseline.gini_inequity || 0).toFixed(3);

  return (
    <div className="card" style={{ marginBottom: '1.5rem', border: '1px solid rgba(0, 240, 255, 0.3)', background: 'linear-gradient(180deg, rgba(14, 22, 38, 0.9) 0%, rgba(10, 16, 28, 0.8) 100%)' }}>
      <div className="card-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span className="badge badge-cyan">BENCHMARK EVALUATION</span>
            <span className="badge badge-emerald">HIGH IMPACT PROOF</span>
          </div>
          <h2 className="card-title" style={{ marginTop: '0.4rem', fontSize: '1.25rem' }}>
            <Scale size={22} color="var(--cyan)" />
            AI Fair Optimizer vs Conventional Rotational Load Shedding
          </h2>
          <p className="card-subtitle">
            Controlled evaluation under identical deficit conditions ({comparisonData.supply_mw?.toFixed(1)} MW supply vs {comparisonData.total_demand_mw?.toFixed(1)} MW demand).
          </p>
        </div>

        {onApplyRecommended && (
          <button 
            className="btn btn-primary"
            onClick={() => onApplyRecommended(optimized)}
          >
            Apply Optimized Solution <ArrowRight size={16} />
          </button>
        )}
      </div>

      {/* Summary Highlight Banner */}
      <div style={{
        background: 'rgba(0, 240, 255, 0.06)',
        border: '1px solid rgba(0, 240, 255, 0.2)',
        borderRadius: 'var(--radius-md)',
        padding: '0.9rem 1.25rem',
        marginBottom: '1.25rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.2)', color: 'var(--emerald)', padding: '0.4rem', borderRadius: '50%' }}>
            <CheckCircle2 size={24} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
              Core Finding: {comparison_summary?.conclusion || 'AI optimizer successfully protects essential rural infrastructure while lowering inequality.'}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Solved in <span className="mono" style={{ color: 'var(--cyan)' }}>{optimized.solve_time_ms} ms</span> using constrained Linear Programming (HiGHS algorithm).
            </div>
          </div>
        </div>
      </div>

      {/* Side-by-Side Comparison Grid */}
      <div className="grid-2" style={{ gap: '1.25rem' }}>
        {/* OPTIMIZER CARD */}
        <div style={{
          background: 'rgba(15, 23, 42, 0.85)',
          border: '1px solid rgba(0, 240, 255, 0.35)',
          borderRadius: 'var(--radius-lg)',
          padding: '1.25rem',
          boxShadow: '0 0 25px rgba(0, 240, 255, 0.08)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--cyan)', boxShadow: '0 0 8px var(--cyan)' }} />
              <h3 style={{ fontSize: '1.05rem', color: 'var(--cyan)' }}>AI Fair Priority Optimizer</h3>
            </div>
            <span className="badge badge-cyan">Our Proposed System</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0.8rem', background: 'rgba(255, 255, 255, 0.03)', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Critical Essential Services Protected:</span>
              <span className="mono" style={{ fontWeight: 700, color: 'var(--emerald)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <ShieldCheck size={16} /> {optCrit} / {critTotal} ({((optCrit/critTotal)*100).toFixed(0)}%)
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0.8rem', background: 'rgba(255, 255, 255, 0.03)', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Fairness Equity Index:</span>
              <span className="mono" style={{ fontWeight: 700, color: 'var(--cyan)' }}>
                {optFairness}% ({fairnessGain >= 0 ? `+${fairnessGain.toFixed(1)}%` : `${fairnessGain.toFixed(1)}%`})
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0.8rem', background: 'rgba(255, 255, 255, 0.03)', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Regional Outage Inequity (Gini):</span>
              <span className="mono" style={{ fontWeight: 700, color: 'var(--emerald)' }}>
                {optGini} (Lower = More Equitable)
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0.8rem', background: 'rgba(255, 255, 255, 0.03)', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Unserved Energy Deficit:</span>
              <span className="mono" style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                {optimized.unserved_mw?.toFixed(2)} MW
              </span>
            </div>
          </div>
        </div>

        {/* ROTATIONAL BASELINE CARD */}
        <div style={{
          background: 'rgba(15, 23, 42, 0.55)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: 'var(--radius-lg)',
          padding: '1.25rem',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--rose)' }} />
              <h3 style={{ fontSize: '1.05rem', color: 'var(--text-secondary)' }}>Fixed Rotational Load Shedding</h3>
            </div>
            <span className="badge badge-muted">Conventional Industry Method</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0.8rem', background: 'rgba(255, 255, 255, 0.03)', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Critical Essential Services Protected:</span>
              <span className="mono" style={{ fontWeight: 700, color: savedCrit > 0 ? 'var(--rose)' : 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                {savedCrit > 0 && <XCircle size={16} />} {baseCrit} / {critTotal} ({((baseCrit/critTotal)*100).toFixed(0)}%)
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0.8rem', background: 'rgba(255, 255, 255, 0.03)', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Fairness Equity Index:</span>
              <span className="mono" style={{ fontWeight: 700, color: 'var(--text-muted)' }}>
                {baseFairness}%
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0.8rem', background: 'rgba(255, 255, 255, 0.03)', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Regional Outage Inequity (Gini):</span>
              <span className="mono" style={{ fontWeight: 700, color: 'var(--amber)' }}>
                {baseGini} (Higher = Repeated Village Shedding)
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0.8rem', background: 'rgba(255, 255, 255, 0.03)', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Unserved Energy Deficit:</span>
              <span className="mono" style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                {baseline.unserved_mw?.toFixed(2)} MW
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
