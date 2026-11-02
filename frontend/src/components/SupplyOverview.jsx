import React, { useState } from 'react';
import { Zap, AlertTriangle, CloudSun, Gauge, Activity, RefreshCw } from 'lucide-react';

export default function SupplyOverview({ supplyData, onScenarioChange, onSupplyChange, isRunning }) {
  const [customSupply, setCustomSupply] = useState(supplyData?.available_supply_mw || 15);

  if (!supplyData) return null;

  const totalDemand = supplyData.total_demand_mw || 25.2;
  const availableSupply = supplyData.available_supply_mw || 15.0;
  const shortage = Math.max(0, totalDemand - availableSupply);
  const supplyRatio = Math.min(100, (availableSupply / totalDemand) * 100);

  const getStatusBadge = () => {
    if (shortage <= 0.01) {
      return <span className="badge badge-emerald"><span className="status-dot"></span> Grid Balanced</span>;
    } else if (availableSupply >= totalDemand * 0.7) {
      return <span className="badge badge-amber"><AlertTriangle size={13} /> Moderate Shortage</span>;
    } else if (availableSupply >= totalDemand * 0.45) {
      return <span className="badge badge-rose"><AlertTriangle size={13} /> Severe Drought Deficit</span>;
    } else {
      return <span className="badge badge-rose"><Zap size={13} /> Critical Grid Crisis</span>;
    }
  };

  const handleSliderChange = (e) => {
    const val = parseFloat(e.target.value);
    setCustomSupply(val);
    onSupplyChange(val);
  };

  return (
    <div className="card" style={{ marginBottom: '1.5rem' }}>
      <div className="card-header">
        <div>
          <h2 className="card-title">
            <Zap size={22} color="var(--cyan)" />
            Real-Time Rural Grid Supply & Demand Balancer
          </h2>
          <p className="card-subtitle">
            Monitors real-time hydroelectric/thermal generation vs total rural feeder request. Simulates drought impact scenarios.
          </p>
        </div>
        <div>
          {getStatusBadge()}
        </div>
      </div>

      {/* Grid Metrics */}
      <div className="metrics-grid" style={{ marginBottom: '1.25rem' }}>
        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Total Requested Demand</span>
            <div className="metric-icon-box" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#3B82F6' }}>
              <Activity size={18} />
            </div>
          </div>
          <div className="metric-val">{totalDemand.toFixed(1)}<span className="metric-unit">MW</span></div>
          <div className="metric-foot">Sum across 20 rural feeders & 15 villages</div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Available Generation</span>
            <div className="metric-icon-box" style={{ background: 'rgba(0, 240, 255, 0.15)', color: 'var(--cyan)' }}>
              <Zap size={18} />
            </div>
          </div>
          <div className="metric-val" style={{ color: 'var(--cyan)' }}>{availableSupply.toFixed(1)}<span className="metric-unit">MW</span></div>
          <div className="metric-foot">
            Supplying {supplyRatio.toFixed(0)}% of demand
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Power Shortage</span>
            <div className="metric-icon-box" style={{ background: shortage > 0 ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)', color: shortage > 0 ? 'var(--rose)' : 'var(--emerald)' }}>
              <AlertTriangle size={18} />
            </div>
          </div>
          <div className="metric-val" style={{ color: shortage > 0 ? 'var(--rose)' : 'var(--emerald)' }}>
            {shortage.toFixed(1)}<span className="metric-unit">MW</span>
          </div>
          <div className="metric-foot">
            {shortage > 0 ? 'Requires intelligent load shedding' : 'Zero curtailment required'}
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Drought / Hydro Index</span>
            <div className="metric-icon-box" style={{ background: 'rgba(245, 158, 11, 0.15)', color: 'var(--amber)' }}>
              <CloudSun size={18} />
            </div>
          </div>
          <div className="metric-val">{(supplyData.drought_index || 0.65).toFixed(2)}</div>
          <div className="metric-foot">
            Frequency: <span className="mono" style={{ color: 'var(--cyan)' }}>{(supplyData.grid_frequency_hz || 49.85).toFixed(2)} Hz</span>
          </div>
        </div>
      </div>

      {/* Progress Bar of Generation vs Demand */}
      <div style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>
          <span>Generation Capacity vs Requested Demand</span>
          <span className="mono">{availableSupply.toFixed(1)} MW / {totalDemand.toFixed(1)} MW ({supplyRatio.toFixed(1)}%)</span>
        </div>
        <div style={{ width: '100%', height: '10px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '6px', overflow: 'hidden', position: 'relative' }}>
          <div
            style={{
              height: '100%',
              width: `${Math.min(100, supplyRatio)}%`,
              background: supplyRatio >= 100 
                ? 'linear-gradient(90deg, #10B981, #00F0FF)' 
                : supplyRatio >= 60 
                  ? 'linear-gradient(90deg, #F59E0B, #00F0FF)' 
                  : 'linear-gradient(90deg, #EF4444, #F59E0B)',
              transition: 'width 0.4s ease',
              borderRadius: '6px',
            }}
          />
        </div>
      </div>

      {/* Interactive Controls & Scenario Quick Switcher */}
      <div style={{ 
        display: 'flex', 
        flexWrap: 'wrap', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        gap: '1rem',
        paddingTop: '1rem',
        borderTop: '1px solid var(--border-subtle)' 
      }}>
        {/* Scenario Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>PRESET SCENARIOS:</span>
          <button 
            className="btn btn-outline btn-sm"
            onClick={() => onScenarioChange('NORMAL')}
            disabled={isRunning}
          >
            Normal (26 MW)
          </button>
          <button 
            className="btn btn-outline btn-sm"
            onClick={() => onScenarioChange('MODERATE_SHORTAGE')}
            disabled={isRunning}
          >
            Moderate (18.5 MW)
          </button>
          <button 
            className="btn btn-outline btn-sm"
            style={{ borderColor: 'var(--amber)', color: 'var(--amber)' }}
            onClick={() => onScenarioChange('SEVERE_DROUGHT')}
            disabled={isRunning}
          >
            Severe Drought (14 MW)
          </button>
          <button 
            className="btn btn-outline btn-sm"
            style={{ borderColor: 'var(--rose)', color: 'var(--rose)' }}
            onClick={() => onScenarioChange('EXTREME_CRISIS')}
            disabled={isRunning}
          >
            Extreme Crisis (8 MW)
          </button>
        </div>

        {/* Live Interactive Slider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', minWidth: '280px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
            Adjust Supply: <strong className="mono" style={{ color: 'var(--cyan)' }}>{customSupply.toFixed(1)} MW</strong>
          </span>
          <input
            type="range"
            min="5.0"
            max="30.0"
            step="0.5"
            value={customSupply}
            onChange={handleSliderChange}
            aria-label="Adjust Available Supply"
          />
        </div>
      </div>
    </div>
  );
}
