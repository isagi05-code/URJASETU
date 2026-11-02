import React from 'react';
import { Shield, AlertCircle, Home, Droplets, HeartPulse, Sprout, Factory } from 'lucide-react';

export function FeederTypeIcon({ type, size = 16 }) {
  switch (type) {
    case 'HOSPITAL_EMERGENCY':
      return <HeartPulse size={size} color="#EF4444" />;
    case 'DRINKING_WATER':
      return <Droplets size={size} color="#00F0FF" />;
    case 'AGRICULTURAL_PUMP':
      return <Sprout size={size} color="#10B981" />;
    case 'DOMESTIC_RURAL':
      return <Home size={size} color="#F59E0B" />;
    case 'RURAL_ENTERPRISE':
      return <Factory size={size} color="#8B5CF6" />;
    default:
      return <Shield size={size} color="#94A3B8" />;
  }
}

export function PriorityBadge({ score, isCritical }) {
  const normalized = typeof score === 'number' ? score : 0.5;

  if (isCritical) {
    return (
      <span className="badge badge-rose" title={`Critical Infrastructure (Score: ${normalized.toFixed(2)})`}>
        <HeartPulse size={12} /> CRITICAL ({normalized.toFixed(2)})
      </span>
    );
  }

  if (normalized >= 0.70) {
    return (
      <span className="badge badge-amber" title={`High Priority (Score: ${normalized.toFixed(2)})`}>
        HIGH ({normalized.toFixed(2)})
      </span>
    );
  }

  if (normalized >= 0.45) {
    return (
      <span className="badge badge-cyan" title={`Medium Priority (Score: ${normalized.toFixed(2)})`}>
        MED ({normalized.toFixed(2)})
      </span>
    );
  }

  return (
    <span className="badge badge-muted" title={`Standard Load (Score: ${normalized.toFixed(2)})`}>
      LOW ({normalized.toFixed(2)})
    </span>
  );
}

export function StatusBadge({ allocated, requested, minSupply, isCritical }) {
  if (allocated >= requested - 0.01) {
    return <span className="badge badge-emerald">Fully Powered</span>;
  }
  if (isCritical && allocated >= minSupply - 0.01) {
    return <span className="badge badge-cyan">Protected Min</span>;
  }
  if (allocated > 0.05) {
    return <span className="badge badge-amber">Curtailed</span>;
  }
  return <span className="badge badge-rose">Shed</span>;
}
