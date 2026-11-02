import React, { useState, useEffect } from 'react';
import SupplyOverview from '../components/SupplyOverview';
import OptimizerComparison from '../components/OptimizerComparison';
import RecommendationPanel from '../components/RecommendationPanel';
import FeederTable from '../components/FeederTable';
import FairnessChart from '../components/FairnessChart';
import OverrideModal from '../components/OverrideModal';
import { api } from '../services/api';
import { AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';

export default function Dashboard() {
  const [supplyData, setSupplyData] = useState(null);
  const [feeders, setFeeders] = useState([]);
  const [villages, setVillages] = useState([]);
  const [currentResult, setCurrentResult] = useState(null);
  const [comparisonData, setComparisonData] = useState(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [overrideFeeder, setOverrideFeeder] = useState(null);
  const [overrideCurrentMw, setOverrideCurrentMw] = useState(0);
  const [feedbackMessage, setFeedbackMessage] = useState(null);

  // Load initial data
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [sData, fData, vData] = await Promise.all([
        api.getSupplySummary(),
        api.getFeeders(),
        api.getVillages(),
      ]);
      setSupplyData(sData);
      setFeeders(fData);
      setVillages(vData);

      // Automatically run comparison on initial load for immediate benchmark visibility
      const comp = await api.compareOptimization({
        available_supply_mw: sData.available_supply_mw,
        criticality_weight: 0.50,
        fairness_weight: 0.30,
        essential_demand_weight: 0.20,
        strict_critical_protection: true,
      });
      setComparisonData(comp);
      setCurrentResult(comp.optimized);
    } catch (err) {
      console.error('Failed to load initial data:', err);
    }
  };

  const handleScenarioChange = async (scenarioType) => {
    try {
      setIsOptimizing(true);
      const res = await api.setScenario(scenarioType);
      const sData = await api.getSupplySummary();
      setSupplyData(sData);

      // Re-run comparison with new scenario supply
      const comp = await api.compareOptimization({
        available_supply_mw: sData.available_supply_mw,
        criticality_weight: 0.50,
        fairness_weight: 0.30,
        essential_demand_weight: 0.20,
        strict_critical_protection: true,
      });
      setComparisonData(comp);
      setCurrentResult(comp.optimized);
      showFeedback(`Applied scenario: ${scenarioType} (${sData.available_supply_mw} MW)`);
    } catch (err) {
      showFeedback(`Error applying scenario: ${err.message}`, 'error');
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleSupplyChange = async (newSupplyMw) => {
    if (!supplyData) return;
    setSupplyData((prev) => ({
      ...prev,
      available_supply_mw: newSupplyMw,
      shortage_mw: Math.max(0, (prev.total_demand_mw || 25.2) - newSupplyMw),
    }));

    try {
      const comp = await api.compareOptimization({
        available_supply_mw: newSupplyMw,
        criticality_weight: 0.50,
        fairness_weight: 0.30,
        essential_demand_weight: 0.20,
        strict_critical_protection: true,
      });
      setComparisonData(comp);
      setCurrentResult(comp.optimized);
    } catch (err) {
      console.error('Realtime adjustment failed:', err);
    }
  };

  const handleRunOptimization = async (params) => {
    try {
      setIsOptimizing(true);
      const result = await api.runOptimization(params);
      setCurrentResult(result);
      showFeedback(`Optimized schedule generated (${result.critical_protected_count} critical facilities protected).`);
    } catch (err) {
      showFeedback(`Optimization failed: ${err.message}`, 'error');
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleRunComparison = async (params) => {
    try {
      setIsOptimizing(true);
      const comp = await api.compareOptimization(params);
      setComparisonData(comp);
      setCurrentResult(comp.optimized);
      showFeedback('Completed side-by-side comparison with rotational load shedding baseline.');
    } catch (err) {
      showFeedback(`Comparison failed: ${err.message}`, 'error');
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleApproveSchedule = async (resultId, data) => {
    try {
      await api.approveAllocation(resultId, data);
      setCurrentResult((prev) => ({ ...prev, approval_status: 'APPROVED' }));
      showFeedback(`Schedule ${resultId} approved by ${data.operator_name} and recorded to audit logs.`);
    } catch (err) {
      showFeedback(`Approval failed: ${err.message}`, 'error');
    }
  };

  const handleOpenOverride = (feeder, currentAllocated) => {
    setOverrideFeeder(feeder);
    setOverrideCurrentMw(currentAllocated);
  };

  const handleCommitOverride = async (overrideData) => {
    if (!currentResult?.result_id) return;
    try {
      await api.overrideAllocation(currentResult.result_id, overrideData);
      
      // Update local allocation view
      setCurrentResult((prev) => {
        if (!prev) return prev;
        const newAllocations = (prev.allocations || []).map((a) => {
          if (a.feeder_id === overrideData.feeder_id) {
            return {
              ...a,
              allocated_mw: overrideData.override_mw,
              decision_reason: `Operator Override: ${overrideData.reason} (by ${overrideData.operator_name})`,
            };
          }
          return a;
        });
        return { ...prev, allocations: newAllocations, approval_status: 'OVERRIDDEN' };
      });

      setOverrideFeeder(null);
      showFeedback(`Feeder override logged: ${overrideData.override_mw} MW for ${overrideData.feeder_id}`);
    } catch (err) {
      showFeedback(`Override failed: ${err.message}`, 'error');
    }
  };

  const showFeedback = (msg, type = 'success') => {
    setFeedbackMessage({ text: msg, type });
    setTimeout(() => setFeedbackMessage(null), 5000);
  };

  return (
    <div>
      {/* Toast Notification */}
      {feedbackMessage && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 1000,
          background: feedbackMessage.type === 'error' ? 'var(--rose)' : 'var(--emerald)',
          color: '#FFFFFF',
          padding: '0.75rem 1.25rem',
          borderRadius: 'var(--radius-md)',
          boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.6rem',
          fontSize: '0.88rem',
          fontWeight: 600,
          animation: 'fadeIn 0.2s ease',
        }}>
          {feedbackMessage.type === 'error' ? <AlertTriangle size={18} /> : <CheckCircle size={18} />}
          {feedbackMessage.text}
        </div>
      )}

      {/* 1. Real-time Supply vs Demand Balancer */}
      <SupplyOverview
        supplyData={supplyData}
        onScenarioChange={handleScenarioChange}
        onSupplyChange={handleSupplyChange}
        isRunning={isOptimizing}
      />

      {/* 2. Side-by-Side Optimizer vs Baseline Benchmark Proof */}
      <OptimizerComparison
        comparisonData={comparisonData}
        onApplyRecommended={(opt) => setCurrentResult(opt)}
      />

      {/* 3. Multi-objective Operator Tuning & Approval */}
      <RecommendationPanel
        onRunOptimization={handleRunOptimization}
        onRunComparison={handleRunComparison}
        onApproveSchedule={handleApproveSchedule}
        currentResult={currentResult}
        isOptimizing={isOptimizing}
        availableSupply={supplyData?.available_supply_mw || 15.0}
      />

      {/* 4. Feeder Allocation Table with Explainable AI */}
      <FeederTable
        feeders={feeders}
        allocations={currentResult?.allocations}
        onOverrideClick={handleOpenOverride}
      />

      {/* 5. Village Outage Fairness Chart */}
      <div style={{ marginTop: '1.5rem' }}>
        <FairnessChart villages={villages} />
      </div>

      {/* Override Modal */}
      {overrideFeeder && (
        <OverrideModal
          feeder={overrideFeeder}
          currentAllocated={overrideCurrentMw}
          onClose={() => setOverrideFeeder(null)}
          onConfirm={handleCommitOverride}
        />
      )}
    </div>
  );
}
