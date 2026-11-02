import React, { useState } from 'react';
import { Search, Filter, Sliders, Shield, AlertCircle, Info, Check, RefreshCw } from 'lucide-react';
import { FeederTypeIcon, PriorityBadge, StatusBadge } from './PriorityBadge';

export default function FeederTable({ feeders, allocations, onOverrideClick }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [selectedFeederForReason, setSelectedFeederForReason] = useState(null);

  // Map allocations by feeder_id for instant lookup
  const allocationMap = (allocations || []).reduce((acc, item) => {
    acc[item.feeder_id] = item;
    return acc;
  }, {});

  const filteredFeeders = (feeders || []).filter((f) => {
    const matchesSearch =
      f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.feeder_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (f.village_name || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = typeFilter === 'ALL' || f.feeder_type === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">
            <Sliders size={20} color="var(--cyan)" />
            Rural Feeder Grid Status & AI Allocation Matrix
          </h2>
          <p className="card-subtitle">
            20 real-time rural feeder lines serving healthcare, drinking water, agricultural pumps, and households.
          </p>
        </div>

        {/* Filter Controls */}
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', minWidth: '200px' }}>
            <Search size={15} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search feeder or village..."
              className="form-input"
              style={{ paddingLeft: '2rem' }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="form-select"
            style={{ width: 'auto' }}
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="ALL">All Feeder Types</option>
            <option value="HOSPITAL_EMERGENCY">Hospitals & Clinics</option>
            <option value="DRINKING_WATER">Drinking Water Lifts</option>
            <option value="AGRICULTURAL_PUMP">Agri Deep Wells</option>
            <option value="DOMESTIC_RURAL">Domestic Gaothan</option>
            <option value="RURAL_ENTERPRISE">Rural Enterprises</option>
          </select>
        </div>
      </div>

      <div className="table-wrapper">
        <table className="custom-table">
          <thead>
            <tr>
              <th>Feeder & Code</th>
              <th>Village / District</th>
              <th>Type</th>
              <th>Requested</th>
              <th>Allocated</th>
              <th>Status</th>
              <th>Priority Score</th>
              <th>Explainable AI Reasoning</th>
              <th style={{ textAlign: 'center' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredFeeders.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  No feeders found matching filters.
                </td>
              </tr>
            ) : (
              filteredFeeders.map((feeder) => {
                const alloc = allocationMap[feeder.feeder_id];
                const requestedMw = parseFloat(feeder.demand_mw);
                const allocatedMw = alloc ? alloc.allocated_mw : requestedMw;
                const minSupply = parseFloat(feeder.min_supply_mw || 0);
                const pct = Math.min(100, (allocatedMw / requestedMw) * 100);
                const reason = alloc?.decision_reason || 'Feeder operating under standard nominal conditions.';

                return (
                  <tr key={feeder.feeder_id}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{feeder.name}</div>
                      <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--cyan)' }}>{feeder.feeder_code}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{feeder.village_name || feeder.village_id}</div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{feeder.district || 'Rural Grid'}</div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.8rem' }}>
                        <FeederTypeIcon type={feeder.feeder_type} size={15} />
                        <span>{feeder.feeder_type.replace('_', ' ')}</span>
                      </div>
                    </td>
                    <td>
                      <span className="mono" style={{ fontWeight: 600 }}>{requestedMw.toFixed(2)}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}> MW</span>
                    </td>
                    <td>
                      <div style={{ minWidth: '90px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.2rem' }}>
                          <span className="mono" style={{ fontWeight: 700, color: allocatedMw > 0 ? 'var(--cyan)' : 'var(--rose)' }}>
                            {allocatedMw.toFixed(2)} MW
                          </span>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{pct.toFixed(0)}%</span>
                        </div>
                        <div style={{ height: '4px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '2px', overflow: 'hidden' }}>
                          <div
                            style={{
                              height: '100%',
                              width: `${pct}%`,
                              background: pct >= 95 ? 'var(--emerald)' : pct >= 40 ? 'var(--amber)' : 'var(--rose)',
                            }}
                          />
                        </div>
                      </div>
                    </td>
                    <td>
                      <StatusBadge
                        allocated={allocatedMw}
                        requested={requestedMw}
                        minSupply={minSupply}
                        isCritical={feeder.is_critical}
                      />
                    </td>
                    <td>
                      <PriorityBadge
                        score={feeder.priority_score || alloc?.priority_score}
                        isCritical={feeder.is_critical}
                      />
                    </td>
                    <td style={{ maxWidth: '300px' }}>
                      <div
                        style={{
                          fontSize: '0.78rem',
                          color: alloc?.is_critical && allocatedMw < minSupply ? 'var(--rose)' : 'var(--text-secondary)',
                          lineHeight: '1.3',
                        }}
                      >
                        {reason}
                      </div>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        className="btn btn-outline btn-sm"
                        title="Authorized Operator Override"
                        onClick={() => onOverrideClick(feeder, allocatedMw)}
                      >
                        Override
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
