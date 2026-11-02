import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { FeederTypeIcon, PriorityBadge } from '../components/PriorityBadge';
import { Search, Filter, ShieldCheck, HeartPulse, Droplets, Sprout, Home, Factory, Users, MapPin } from 'lucide-react';

export default function Feeders() {
  const [feeders, setFeeders] = useState([]);
  const [villages, setVillages] = useState([]);
  const [districtFilter, setDistrictFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [fData, vData] = await Promise.all([api.getFeeders(), api.getVillages()]);
      setFeeders(fData);
      setVillages(vData);
    } catch (err) {
      console.error('Failed to load feeders:', err);
    }
  };

  const districts = ['ALL', ...new Set(villages.map((v) => v.district).filter(Boolean))];

  const filteredFeeders = feeders.filter((f) => {
    const matchesSearch =
      f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.feeder_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (f.village_name || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDistrict = districtFilter === 'ALL' || f.district === districtFilter;
    return matchesSearch && matchesDistrict;
  });

  return (
    <div>
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <div>
            <h1 className="card-title" style={{ fontSize: '1.35rem' }}>
              <ShieldCheck size={24} color="var(--cyan)" />
              Rural Grid Feeder & Village Asset Registry
            </h1>
            <p className="card-subtitle">
              Comprehensive registry of 20 distribution feeders across 15 rural habitations with criticality and essential service classifications.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', minWidth: '220px' }}>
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
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
            >
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d === 'ALL' ? 'All Districts' : d}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="metrics-grid" style={{ marginBottom: '1.25rem' }}>
          <div className="metric-card">
            <div className="metric-top">
              <span className="metric-label">Total Feeders</span>
              <div className="metric-icon-box" style={{ background: 'rgba(0, 240, 255, 0.15)', color: 'var(--cyan)' }}>
                <ShieldCheck size={18} />
              </div>
            </div>
            <div className="metric-val">{feeders.length}</div>
            <div className="metric-foot">Serving 15 rural habitations</div>
          </div>

          <div className="metric-card">
            <div className="metric-top">
              <span className="metric-label">Critical Facilities</span>
              <div className="metric-icon-box" style={{ background: 'rgba(239, 68, 68, 0.15)', color: 'var(--rose)' }}>
                <HeartPulse size={18} />
              </div>
            </div>
            <div className="metric-val" style={{ color: 'var(--rose)' }}>
              {feeders.filter((f) => f.is_critical).length}
            </div>
            <div className="metric-foot">Hospitals & drinking water lifts</div>
          </div>

          <div className="metric-card">
            <div className="metric-top">
              <span className="metric-label">Total Peak Demand</span>
              <div className="metric-icon-box" style={{ background: 'rgba(245, 158, 11, 0.15)', color: 'var(--amber)' }}>
                <Sprout size={18} />
              </div>
            </div>
            <div className="metric-val" style={{ color: 'var(--amber)' }}>
              {feeders.reduce((sum, f) => sum + parseFloat(f.demand_mw || 0), 0).toFixed(1)}
              <span className="metric-unit">MW</span>
            </div>
            <div className="metric-foot">Agriculture + Domestic + Industrial</div>
          </div>

          <div className="metric-card">
            <div className="metric-top">
              <span className="metric-label">Beneficiary Population</span>
              <div className="metric-icon-box" style={{ background: 'rgba(16, 185, 129, 0.15)', color: 'var(--emerald)' }}>
                <Users size={18} />
              </div>
            </div>
            <div className="metric-val">
              {villages.reduce((sum, v) => sum + (v.population || 0), 0).toLocaleString()}
            </div>
            <div className="metric-foot">Across Vidarbha rural region</div>
          </div>
        </div>

        {/* Feeder Cards Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
          {filteredFeeders.map((feeder) => (
            <div
              key={feeder.feeder_id}
              style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: feeder.is_critical ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: '1.15rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all 0.2s ease',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.6rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <FeederTypeIcon type={feeder.feeder_type} size={18} />
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                      {feeder.feeder_type.replace('_', ' ')}
                    </span>
                  </div>
                  <PriorityBadge score={feeder.priority_score} isCritical={feeder.is_critical} />
                </div>

                <h3 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: '0.2rem', color: 'var(--text-primary)' }}>
                  {feeder.name}
                </h3>
                <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--cyan)', marginBottom: '0.75rem' }}>
                  {feeder.feeder_code}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                  <MapPin size={14} color="var(--text-muted)" />
                  <span>{feeder.village_name || feeder.village_id} • {feeder.district || 'Rural'}</span>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem', marginTop: '0.5rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Nominal Demand:</span>{' '}
                  <strong className="mono" style={{ color: 'var(--text-primary)' }}>{parseFloat(feeder.demand_mw).toFixed(2)} MW</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Min Guarantee:</span>{' '}
                  <strong className="mono" style={{ color: feeder.min_supply_mw > 0 ? 'var(--cyan)' : 'var(--text-muted)' }}>
                    {parseFloat(feeder.min_supply_mw).toFixed(2)} MW
                  </strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
