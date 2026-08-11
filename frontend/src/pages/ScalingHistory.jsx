import { useState, useEffect, useCallback } from 'react'
import { autoscalingService } from '../services/autoscalingService'
import { realtimeService } from '../services/realtimeService'
import '../styles/AutoscalingSuite.css'

export default function ScalingHistory() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [isLive, setIsLive] = useState(false)

  const fetchScalingHistory = useCallback(async () => {
    try {
      const res = await autoscalingService.getScalingHistory()
      if (res?.success) {
        setHistory(res.history || [])
      }
    } catch (err) {
      console.error('Failed to fetch scaling decision history:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchScalingHistory()

    const unsubStatus = realtimeService.subscribeStatus((connected) => setIsLive(connected))
    const unsubScaling = realtimeService.subscribe('SCALING_DECISION', () => {
      fetchScalingHistory()
    })

    return () => {
      unsubStatus()
      unsubScaling()
    }
  }, [fetchScalingHistory])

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
              📜 Autoscaling Decision Audit Log
              <span className={`auto-badge-live ${isLive ? 'live' : 'offline'}`}>
                {isLive ? '🟢 REALTIME AUDIT' : '🔴 OFFLINE'}
              </span>
            </h1>
            <p>
              Persistent log of all predictive autoscaling evaluations, policy decisions, instance recommendations, and execution rationale.
            </p>
          </div>
          <button type="button" className="auto-btn-primary" onClick={fetchScalingHistory} disabled={loading}>
            🔄 Refresh Audit History
          </button>
        </div>
      </div>

      {/* History Table Panel */}
      <div className="auto-panel">
        <div className="auto-panel-header">
          <h2 className="auto-panel-title">📋 Historical Scaling Decision Records</h2>
          <span style={{ fontSize: '0.875rem', color: '#64748b', fontWeight: 600 }}>
            Persisted in backend/data/scaling.json ({history.length} records)
          </span>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '2.5rem', color: '#64748b' }}>Loading scaling audit history...</div>
        ) : history.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2.5rem', color: '#64748b' }}>
            No scaling decisions logged yet. Trigger policy evaluation to generate history.
          </div>
        ) : (
          <div className="auto-table-wrap">
            <table className="auto-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Scaling Decision</th>
                  <th>Previous Instances</th>
                  <th>Recommended Instances</th>
                  <th>Predicted Load</th>
                  <th>Capacity Utilization</th>
                  <th>Decision Reason</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item, idx) => (
                  <tr key={idx}>
                    <td>
                      <strong>{new Date(item.timestamp).toLocaleDateString()}</strong>{' '}
                      <span style={{ color: '#64748b', fontSize: '0.8rem' }}>
                        {new Date(item.timestamp).toLocaleTimeString()}
                      </span>
                    </td>
                    <td>{getDecisionBadge(item.decision)}</td>
                    <td>{item.currentInstances} Nodes</td>
                    <td><strong>{item.recommendedInstances} Nodes</strong></td>
                    <td>{item.predictedLoad} units</td>
                    <td>
                      <span className="auto-confidence-tag">{item.capacityPercentage}%</span>
                    </td>
                    <td style={{ maxWidth: '320px', fontSize: '0.85rem' }}>{item.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
