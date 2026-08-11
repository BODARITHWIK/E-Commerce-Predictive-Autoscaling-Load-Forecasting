import { useState, useEffect, useCallback } from 'react'
import { autoscalingService } from '../services/autoscalingService'
import { realtimeService } from '../services/realtimeService'
import '../styles/AutoscalingSuite.css'

export default function Monitoring() {
  const [currentMetric, setCurrentMetric] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [isLive, setIsLive] = useState(false)

  const fetchMonitoringData = useCallback(async () => {
    try {
      const [curRes, histRes] = await Promise.all([
        autoscalingService.getMetricsCurrent(),
        autoscalingService.getMetricsHistory()
      ])

      if (curRes?.success) setCurrentMetric(curRes.metric)
      if (histRes?.success) setHistory(histRes.history || [])
    } catch (err) {
      console.error('Failed to fetch monitoring metrics:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchMonitoringData()

    const unsubStatus = realtimeService.subscribeStatus((connected) => setIsLive(connected))
    const unsubMetrics = realtimeService.subscribe('METRICS_UPDATED', () => {
      fetchMonitoringData()
    })

    const interval = setInterval(() => {
      fetchMonitoringData()
    }, 5000)

    return () => {
      unsubStatus()
      unsubMetrics()
      clearInterval(interval)
    }
  }, [fetchMonitoringData])

  const rps = currentMetric?.requestsPerSecond || 0
  const respTime = currentMetric?.responseTimeMs || 0
  const cpu = currentMetric?.cpuUsagePercent || 0
  const memory = currentMetric?.memoryUsageMB || 0
  const instances = currentMetric?.instanceCount || 4
  const reqCount = currentMetric?.requestCount || 0

  return (
    <div className="auto-container">
      {/* Header Banner */}
      <div className="auto-header-card">
        <div className="auto-header-top">
          <div className="auto-title-wrap">
            <h1>
              📊 Live Workload & Resource Monitoring
              <span className={`auto-badge-live ${isLive ? 'live' : 'offline'}`}>
                {isLive ? '🟢 LIVE SSE STREAM' : '🔴 OFFLINE (POLLING)'}
              </span>
            </h1>
            <p>
              Real-time Express traffic metrics collector. Measures request rate, total requests, response times, CPU, and memory usage.
            </p>
          </div>
          <button type="button" className="auto-btn-primary" onClick={fetchMonitoringData}>
            🔄 Refresh Metrics
          </button>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="auto-grid-metrics">
        <div className="auto-card-stat">
          <span className="auto-stat-label">Requests / Second</span>
          <div className="auto-stat-value">{rps} <span style={{ fontSize: '1rem' }}>req/s</span></div>
          <div className="auto-stat-sub">⚡ Real E-Commerce Traffic</div>
        </div>

        <div className="auto-card-stat">
          <span className="auto-stat-label">Avg Response Time</span>
          <div className="auto-stat-value">{respTime} <span style={{ fontSize: '1rem' }}>ms</span></div>
          <div className="auto-stat-sub" style={{ color: respTime < 100 ? '#10b981' : '#f59e0b' }}>
            ⏱️ {respTime < 100 ? 'Optimal Latency' : 'Moderate Latency'}
          </div>
        </div>

        <div className="auto-card-stat">
          <span className="auto-stat-label">CPU Utilization</span>
          <div className="auto-stat-value">{cpu}%</div>
          <div className="auto-progress-bar">
            <div
              className={`auto-progress-fill ${cpu > 80 ? 'fill-danger' : cpu > 50 ? 'fill-warning' : 'fill-success'}`}
              style={{ width: `${Math.min(100, cpu)}%` }}
            />
          </div>
        </div>

        <div className="auto-card-stat">
          <span className="auto-stat-label">Heap Memory</span>
          <div className="auto-stat-value">{memory} <span style={{ fontSize: '1rem' }}>MB</span></div>
          <div className="auto-stat-sub">💾 Memory Footprint</div>
        </div>

        <div className="auto-card-stat">
          <span className="auto-stat-label">Active Instances</span>
          <div className="auto-stat-value">{instances} <span style={{ fontSize: '1rem' }}>Nodes</span></div>
          <div className="auto-stat-sub">🖥️ Express Cluster</div>
        </div>

        <div className="auto-card-stat">
          <span className="auto-stat-label">Total Requests Handled</span>
          <div className="auto-stat-value">{reqCount}</div>
          <div className="auto-stat-sub">🌐 Lifetime Request Counter</div>
        </div>
      </div>

      {/* Historical Workload Log Table */}
      <div className="auto-panel">
        <div className="auto-panel-header">
          <h2 className="auto-panel-title">📜 Historical Metric Snapshots</h2>
          <span style={{ fontSize: '0.875rem', color: '#64748b', fontWeight: 600 }}>
            Persisted in backend/data/metrics.json ({history.length} snapshots)
          </span>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>Loading monitoring history...</div>
        ) : history.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>No metrics recorded yet. Send requests to the backend to generate data.</div>
        ) : (
          <div className="auto-table-wrap">
            <table className="auto-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Req / Sec</th>
                  <th>Total Requests</th>
                  <th>Avg Response Time</th>
                  <th>CPU Usage</th>
                  <th>Memory</th>
                  <th>Load Units</th>
                  <th>Instance Count</th>
                </tr>
              </thead>
              <tbody>
                {history.slice(-15).reverse().map((item, idx) => (
                  <tr key={idx}>
                    <td>{new Date(item.timestamp).toLocaleTimeString()}</td>
                    <td><strong>{item.requestsPerSecond} req/s</strong></td>
                    <td>{item.requestCount}</td>
                    <td>{item.responseTimeMs} ms</td>
                    <td>{item.cpuUsagePercent}%</td>
                    <td>{item.memoryUsageMB} MB</td>
                    <td><span className="auto-confidence-tag">{item.loadUnits || 200}</span></td>
                    <td>{item.instanceCount || 4}</td>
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
