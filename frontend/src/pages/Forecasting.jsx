import { useState, useEffect, useCallback } from 'react'
import { autoscalingService } from '../services/autoscalingService'
import { realtimeService } from '../services/realtimeService'
import '../styles/AutoscalingSuite.css'

export default function Forecasting() {
  const [forecast, setForecast] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isLive, setIsLive] = useState(false)

  const fetchForecast = useCallback(async () => {
    try {
      const res = await autoscalingService.getForecast()
      if (res?.success) {
        setForecast(res)
      }
    } catch (err) {
      console.error('Failed to generate load forecast:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchForecast()

    const unsubStatus = realtimeService.subscribeStatus((connected) => setIsLive(connected))
    const unsubForecast = realtimeService.subscribe('FORECAST_UPDATED', (data) => {
      if (data) setForecast(data)
    })

    return () => {
      unsubStatus()
      unsubForecast()
    }
  }, [fetchForecast])

  const currentLoad = forecast?.currentLoad || 0
  const pred5 = forecast?.predictions?.['5min'] || 0
  const pred10 = forecast?.predictions?.['10min'] || 0
  const pred15 = forecast?.predictions?.['15min'] || 0
  const confidence = forecast?.confidence ? Math.round(forecast.confidence * 100) : 96
  const formula = forecast?.formula || 'y = 10.00x + 250'

  return (
    <div className="auto-container">
      {/* Header Banner */}
      <div className="auto-header-card">
        <div className="auto-header-top">
          <div className="auto-title-wrap">
            <h1>
              📈 Ordinary Least Squares (OLS) Load Forecasting
              <span className={`auto-badge-live ${isLive ? 'live' : 'offline'}`}>
                {isLive ? '🟢 REALTIME SYNC' : '🔴 OFFLINE'}
              </span>
            </h1>
            <p>
              Predicts future application workload using Ordinary Least Squares linear regression ($y = mx + b$). Evaluates trend trajectory across $+5\text{min}$, $+10\text{min}$, and $+15\text{min}$ horizons.
            </p>
          </div>
          <button type="button" className="auto-btn-primary" onClick={fetchForecast} disabled={loading}>
            ⚡ Re-run Forecast Model
          </button>
        </div>
      </div>

      {/* Regression Equation Formula Box */}
      <div className="auto-panel">
        <div className="auto-panel-header">
          <h2 className="auto-panel-title">📐 OLS Linear Regression Formula & Model Parameters</h2>
          <span className="auto-confidence-tag">R² Confidence: {confidence}%</span>
        </div>
        <div className="auto-formula-box">
          <span>{formula}</span>
          <span style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 500 }}>
            Model: y = mx + b (Slope m, Intercept b)
          </span>
        </div>
      </div>

      {/* Prediction Cards */}
      <div className="auto-grid-metrics">
        <div className="auto-card-stat">
          <span className="auto-stat-label">Current Workload</span>
          <div className="auto-stat-value">{currentLoad} <span style={{ fontSize: '1rem' }}>units</span></div>
          <div className="auto-stat-sub">📍 Baseline Measurement</div>
        </div>

        <div className="auto-card-stat">
          <span className="auto-stat-label">+5 Minutes Prediction</span>
          <div className="auto-stat-value" style={{ color: pred5 > currentLoad ? '#10b981' : '#6366f1' }}>
            {pred5} <span style={{ fontSize: '1rem' }}>units</span>
          </div>
          <div className="auto-stat-sub">
            {pred5 > currentLoad ? '📈 Trend Increasing' : '📉 Stable / Decreasing'}
          </div>
        </div>

        <div className="auto-card-stat">
          <span className="auto-stat-label">+10 Minutes Prediction</span>
          <div className="auto-stat-value" style={{ color: pred10 > currentLoad ? '#f59e0b' : '#6366f1' }}>
            {pred10} <span style={{ fontSize: '1rem' }}>units</span>
          </div>
          <div className="auto-stat-sub">⏱️ Mid-Range Horizon</div>
        </div>

        <div className="auto-card-stat">
          <span className="auto-stat-label">+15 Minutes Prediction</span>
          <div className="auto-stat-value" style={{ color: pred15 > currentLoad ? '#ef4444' : '#6366f1' }}>
            {pred15} <span style={{ fontSize: '1rem' }}>units</span>
          </div>
          <div className="auto-stat-sub">🔮 Long-Range Peak Forecast</div>
        </div>
      </div>

      {/* Workload Trajectory Table */}
      <div className="auto-panel">
        <div className="auto-panel-header">
          <h2 className="auto-panel-title">📊 Forecasted Workload Comparison Table</h2>
        </div>

        <div className="auto-table-wrap">
          <table className="auto-table">
            <thead>
              <tr>
                <th>Time Horizon</th>
                <th>Predicted Workload (Units)</th>
                <th>Delta vs Baseline</th>
                <th>Model Confidence</th>
                <th>Recommended Action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Baseline (Current)</strong></td>
                <td><strong>{currentLoad} units</strong></td>
                <td>0%</td>
                <td>100%</td>
                <td><span className="auto-decision-badge badge-maintain">MONITOR</span></td>
              </tr>
              <tr>
                <td>+5 Minutes</td>
                <td><strong>{pred5} units</strong></td>
                <td>{currentLoad > 0 ? `${Math.round(((pred5 - currentLoad) / currentLoad) * 100)}%` : '+0%'}</td>
                <td>{confidence}%</td>
                <td>
                  <span className={`auto-decision-badge ${pred5 > 400 ? 'badge-scale-up' : 'badge-maintain'}`}>
                    {pred5 > 400 ? 'PRE-SCALE' : 'STABLE'}
                  </span>
                </td>
              </tr>
              <tr>
                <td>+10 Minutes</td>
                <td><strong>{pred10} units</strong></td>
                <td>{currentLoad > 0 ? `${Math.round(((pred10 - currentLoad) / currentLoad) * 100)}%` : '+0%'}</td>
                <td>{confidence}%</td>
                <td>
                  <span className={`auto-decision-badge ${pred10 > 400 ? 'badge-scale-up' : 'badge-maintain'}`}>
                    {pred10 > 400 ? 'PRE-SCALE' : 'STABLE'}
                  </span>
                </td>
              </tr>
              <tr>
                <td>+15 Minutes</td>
                <td><strong>{pred15} units</strong></td>
                <td>{currentLoad > 0 ? `${Math.round(((pred15 - currentLoad) / currentLoad) * 100)}%` : '+0%'}</td>
                <td>{confidence}%</td>
                <td>
                  <span className={`auto-decision-badge ${pred15 > 400 ? 'badge-scale-up' : 'badge-maintain'}`}>
                    {pred15 > 400 ? 'PRE-SCALE' : 'STABLE'}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
