import { useState } from 'react'
import { formatINR } from '../utils/currency'
import '../styles/Admin.css'

export default function Analytics() {
  const [timeRange, setTimeRange] = useState('30d')

  return (
    <div className="page admin-container">
      {/* Header Banner */}
      <section className="admin-header-banner" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #4338ca 100%)' }}>
        <div className="admin-title-wrap">
          <h1>📊 Store & AI Recommendation Analytics</h1>
          <p>Real-time telemetry, model engagement rates, and sales conversion metrics.</p>
        </div>
        <div className="admin-actions-group">
          <select
            className="admin-form-select"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)', fontWeight: 700 }}
          >
            <option value="7d" style={{ color: '#000' }}>Last 7 Days</option>
            <option value="30d" style={{ color: '#000' }}>Last 30 Days</option>
            <option value="90d" style={{ color: '#000' }}>Last 90 Days</option>
          </select>
        </div>
      </section>

      {/* Analytics KPI Row */}
      <section className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon" style={{ background: '#e0e7ff', color: '#4338ca' }}>🚀</div>
          <div className="admin-kpi-info">
            <span className="admin-kpi-value">94.2%</span>
            <span className="admin-kpi-label">AI Model Precision</span>
          </div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon" style={{ background: '#f3e8ff', color: '#7c3aed' }}>⚡</div>
          <div className="admin-kpi-info">
            <span className="admin-kpi-value">4.2k</span>
            <span className="admin-kpi-label">Recommendation Clicks</span>
          </div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon" style={{ background: '#dcfce7', color: '#15803d' }}>💰</div>
          <div className="admin-kpi-info">
            <span className="admin-kpi-value">{formatINR(284500)}</span>
            <span className="admin-kpi-label">Recommended Revenue</span>
          </div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon" style={{ background: '#fef3c7', color: '#d97706' }}>📈</div>
          <div className="admin-kpi-info">
            <span className="admin-kpi-value">+24.5%</span>
            <span className="admin-kpi-label">Growth Rate</span>
          </div>
        </div>
      </section>

      {/* Interactive Charts & Breakdowns */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {/* Category Revenue Breakdown Bar chart */}
        <section className="admin-card-table-wrap">
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 1.25rem 0', color: '#0f172a' }}>
            🏷️ Revenue by Category
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                <span>Audio & Headphones</span>
                <span>{formatINR(184000)} (40%)</span>
              </div>
              <div style={{ width: '100%', height: '10px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
                <div style={{ width: '40%', height: '100%', background: 'linear-gradient(90deg, #6366f1, #8b5eff)', borderRadius: '999px' }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                <span>Wearables & Watches</span>
                <span>{formatINR(122000)} (28%)</span>
              </div>
              <div style={{ width: '100%', height: '10px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
                <div style={{ width: '28%', height: '100%', background: 'linear-gradient(90deg, #3b82f6, #06b6d4)', borderRadius: '999px' }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                <span>Footwear & Apparel</span>
                <span>{formatINR(89000)} (20%)</span>
              </div>
              <div style={{ width: '100%', height: '10px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
                <div style={{ width: '20%', height: '100%', background: 'linear-gradient(90deg, #10b981, #34d399)', borderRadius: '999px' }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                <span>Workspace & Electronics</span>
                <span>{formatINR(57800)} (12%)</span>
              </div>
              <div style={{ width: '100%', height: '10px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
                <div style={{ width: '12%', height: '100%', background: 'linear-gradient(90deg, #f59e0b, #fbbf24)', borderRadius: '999px' }} />
              </div>
            </div>
          </div>
        </section>

        {/* Top Recommended Products Ranking */}
        <section className="admin-card-table-wrap">
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 1.25rem 0', color: '#0f172a' }}>
            🔥 Top Recommended Items
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1rem', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ fontWeight: 800, color: '#6366f1' }}>#1</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>EchoSound Pro Headphones</div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>412 Purchases from AI Widget</div>
                </div>
              </div>
              <span className="status-pill success">{formatINR(2499)}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1rem', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ fontWeight: 800, color: '#3b82f6' }}>#2</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>SonicBass Earbuds</div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>389 Purchases from AI Widget</div>
                </div>
              </div>
              <span className="status-pill success">{formatINR(1899)}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1rem', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ fontWeight: 800, color: '#10b981' }}>#3</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>WaveBeat Bluetooth Speaker</div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>275 Purchases from AI Widget</div>
                </div>
              </div>
              <span className="status-pill success">{formatINR(3499)}</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
