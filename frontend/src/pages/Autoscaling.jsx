import { useState, useEffect, useCallback } from 'react'
import { autoscalingService } from '../services/autoscalingService'
import { realtimeService } from '../services/realtimeService'
import '../styles/AutoscalingSuite.css'

export default function Autoscaling() {
  const [decision, setDecision] = useState(null)
  const [loading, setLoading] = useState(true)
  const [evaluating, setEvaluating] = useState(false)
  const [isLive, setIsLive] = useState(false)

  const fetchAutoscalingState = useCallback(async () => {
    try {
      const res = await autoscalingService.evaluateAutoscaling()
      if (res?.success) {
        setDecision(res)
      }
    } catch (err) {
      console.error('Failed to evaluate autoscaling policy:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const triggerEvaluation = async () => {
    setEvaluating(true)
    try {
      const res = await autoscalingService.evaluateAutoscaling({ applyScaling: true })
      if (res?.success) {
        setDecision(res)
      }
    } catch (err) {
      console.error('Autoscaling evaluation trigger error:', err)
    } finally {
      setEvaluating(false)
    }
  }

  useEffect(() => {
    fetchAutoscalingState()

    const unsubStatus = realtimeService.subscribeStatus((connected) => setIsLive(connected))
    const unsubScaling = realtimeService.subscribe('SCALING_DECISION', (data) => {
      if (data) setDecision(data)
    })

    return () => {
      unsubStatus()
      unsubScaling()
    }
  }, [fetchAutoscalingState])

  const decisionType = decision?.decision || 'MAINTAIN'
  const currentInst = decision?.currentInstances || 4
  const recInst = decision?.recommendedInstances || 4
  const predLoad = decision?.predictedLoad || 250
  const capacityPct = decision?.capacityPercentage || 62
  const reason = decision?.reason || 'Predicted workload is within optimal capacity limits.'

  const getDecisionBadge = (d) => {
    if (d === 'SCALE_UP') return <span className="auto-decision-badge badge-scale-up">🚀 SCALE_UP</span>
    if (d === 'SCALE_DOWN') return <span className="auto-decision-badge badge-scale-down">📉 SCALE_DOWN</span>
    return <span className="auto-decision-badge badge-maintain">⚙️ MAINTAIN</span>
  }

  return (
    <div className="auto-container">
      {/* Header Banner */}
      <div className="auto-header-card">
        <div className="auto-header-top">
          <div className="auto-title-wrap">
            <h1>
              ⚙️ Predictive Autoscaling Control Engine
              <span className={`auto-badge-live ${isLive ? 'live' : 'offline'}`}>
                {isLive ? '🟢 REALTIME ENGINE' : '🔴 OFFLINE'}
              </span>
            </h1>
            <p>
              Evaluates forecasted workload against infrastructure threshold policies (&gt;80% SCALE_UP, 30–80% MAINTAIN, &lt;30% SCALE_DOWN).
            </p>
          </div>
          <button
            type="button"
            className="auto-btn-primary"
            onClick={triggerEvaluation}
            disabled={evaluating || loading}
          >
            {evaluating ? 'Evaluating...' : '⚡ Evaluate Policy Now'}
          </button>
        </div>
      </div>

      {/* Decision Summary Hero Panel */}
      <div className="auto-panel" style={{ background: 'linear-gradient(130deg, #ffffff 0%, #f8fafc 100%)' }}>
        <div className="auto-panel-header">
          <h2 className="auto-panel-title">🎯 Active Policy Decision</h2>
          <div>{getDecisionBadge(decisionType)}</div>
        </div>

        <div style={{ margin: '1rem 0 1.5rem 0' }}>
          <div style={{ fontSize: '1rem', fontWeight: 600, color: '#334155', marginBottom: '0.5rem' }}>
            Decision Rationale:
          </div>
          <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', background: '#f1f5f9', padding: '1rem 1.25rem', borderRadius: '12px', borderLeft: '4px solid #4f46e5' }}>
            {reason}
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.5rem' }}>
            <span>Predicted Capacity Utilization</span>
            <span>{capacityPct}%</span>
          </div>
          <div className="auto-progress-bar" style={{ height: '16px' }}>
            <div
              className={`auto-progress-fill ${capacityPct > 80 ? 'fill-danger' : capacityPct < 30 ? 'fill-warning' : 'fill-success'}`}
              style={{ width: `${Math.min(100, capacityPct)}%` }}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.775rem', color: '#64748b', fontWeight: 600, marginTop: '0.35rem' }}>
            <span>0% (Scale Down Zone &lt;30%)</span>
            <span>Optimal Range (30% - 80%)</span>
            <span>100% (Scale Up Zone &gt;80%)</span>
          </div>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="auto-grid-metrics">
        <div className="auto-card-stat">
          <span className="auto-stat-label">Current Instances</span>
          <div className="auto-stat-value">{currentInst} <span style={{ fontSize: '1rem' }}>Nodes</span></div>
          <div className="auto-stat-sub">🖥️ Active Cluster Size</div>
        </div>

        <div className="auto-card-stat">
          <span className="auto-stat-label">Recommended Instances</span>
          <div className="auto-stat-value" style={{ color: recInst !== currentInst ? '#4f46e5' : '#0f172a' }}>
            {recInst} <span style={{ fontSize: '1rem' }}>Nodes</span>
          </div>
          <div className="auto-stat-sub">🎯 Target Instance Count</div>
        </div>

        <div className="auto-card-stat">
          <span className="auto-stat-label">Predicted Workload</span>
          <div className="auto-stat-value">{predLoad} <span style={{ fontSize: '1rem' }}>units</span></div>
          <div className="auto-stat-sub">🔮 15-Minute Peak Load</div>
        </div>

        <div className="auto-card-stat">
          <span className="auto-stat-label">Capacity Utilization</span>
          <div className="auto-stat-value">{capacityPct}%</div>
          <div className="auto-stat-sub">📊 Total Cluster Capacity</div>
        </div>
      </div>

      {/* Policy Rules Documentation Panel */}
      <div className="auto-panel">
        <div className="auto-panel-header">
          <h2 className="auto-panel-title">📜 Autoscaling Threshold Policies</h2>
        </div>
        <div className="auto-table-wrap">
          <table className="auto-table">
            <thead>
              <tr>
                <th>Utilization Range</th>
                <th>Autoscaling Action</th>
                <th>Policy Objective</th>
                <th>Instance Adjustment</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>&gt; 80% Utilization</strong></td>
                <td><span className="auto-decision-badge badge-scale-up">SCALE_UP</span></td>
                <td>Prevent SLA breaches & server overload</td>
                <td>Add instances proportional to peak load</td>
              </tr>
              <tr>
                <td><strong>30% – 80% Utilization</strong></td>
                <td><span className="auto-decision-badge badge-maintain">MAINTAIN</span></td>
                <td>Maintain optimal performance & efficiency</td>
                <td>Keep current instance count</td>
              </tr>
              <tr>
                <td><strong>&lt; 30% Utilization</strong></td>
                <td><span className="auto-decision-badge badge-scale-down">SCALE_DOWN</span></td>
                <td>Reduce idle infrastructure waste & costs</td>
                <td>Consolidate nodes safely</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
