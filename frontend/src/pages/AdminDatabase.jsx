import { useState, useEffect, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { databaseService } from '../services/databaseService'
import { realtimeService } from '../services/realtimeService'
import { formatINR } from '../utils/currency'
import '../styles/AdminDatabase.css'

export default function AdminDatabase() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isLive, setIsLive] = useState(false)

  // Subsystem States
  const [dashboardData, setDashboardData] = useState(null)
  const [days, setDays] = useState([])
  const [analyticsDays, setAnalyticsDays] = useState(7) // 7 or 30
  const [analyticsSeries, setAnalyticsSeries] = useState([])
  const [stockThreshold, setStockThreshold] = useState(5)
  const [globalQuery, setGlobalQuery] = useState('')
  const [searchResults, setSearchResults] = useState(null)
  const [isSearching, setIsSearching] = useState(false)
  const [backupsInfo, setBackupsInfo] = useState(null)

  // Accordion & Filter States
  const [filterMode, setFilterMode] = useState('ALL') // 'TODAY' | 'YESTERDAY' | '7DAYS' | '30DAYS' | 'THIS_MONTH' | '1YEAR' | 'ALL'
  const [orderStatusFilter, setOrderStatusFilter] = useState(null) // null or 'PLACED' | 'PROCESSING' ...
  const [expandedDays, setExpandedDays] = useState({})
  const [activeTablePerDay, setActiveTablePerDay] = useState({})

  // Fetch All Dashboard Data
  const fetchAllDashboardData = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true)
    setError(null)
    try {
      const [dashRes, daysRes, seriesRes, backupsRes] = await Promise.all([
        databaseService.getDashboard(stockThreshold),
        databaseService.getDaily(),
        databaseService.getAnalyticsSeries(analyticsDays),
        databaseService.getBackups()
      ])

      if (dashRes?.success) setDashboardData(dashRes)
      if (daysRes?.success) {
        const fetchedDays = daysRes.days || []
        setDays(fetchedDays)
        setExpandedDays(prev => {
          if (Object.keys(prev).length === 0 && fetchedDays.length > 0) {
            return { [fetchedDays[0].date]: true }
          }
          return prev
        })
      }
      if (seriesRes?.success) setAnalyticsSeries(seriesRes.series || [])
      if (backupsRes?.success) setBackupsInfo(backupsRes)
    } catch (err) {
      if (err.response?.status === 403) {
        setError('403 Forbidden: Admin privileges required.')
      } else if (err.response?.status === 401) {
        setError('401 Unauthorized: Authentication token required.')
      } else {
        setError(err.message || 'Error connecting to backend database APIs.')
      }
    } finally {
      if (!isSilent) setLoading(false)
    }
  }, [stockThreshold, analyticsDays])

  useEffect(() => {
    fetchAllDashboardData()

    const unsubStatus = realtimeService.subscribeStatus((connected) => setIsLive(connected))

    const refreshEvents = [
      'DATABASE_UPDATED', 'PRODUCT_CREATED', 'PRODUCT_UPDATED', 'PRODUCT_DELETED',
      'ORDER_CREATED', 'ORDER_UPDATED', 'CART_UPDATED', 'WISHLIST_UPDATED',
      'PAYMENT_UPDATED', 'USER_CREATED', 'USER_UPDATED', 'INTERACTION_CREATED'
    ]

    const unsubs = refreshEvents.map(evt =>
      realtimeService.subscribe(evt, () => fetchAllDashboardData(true))
    )

    const pollingInterval = setInterval(() => {
      if (!realtimeService.isConnected) {
        fetchAllDashboardData(true)
      }
    }, 5000)

    return () => {
      unsubStatus()
      unsubs.forEach(unsub => unsub())
      clearInterval(pollingInterval)
    }
  }, [fetchAllDashboardData])

  // Global Search Handler
  useEffect(() => {
    if (!globalQuery.trim()) {
      setSearchResults(null)
      setIsSearching(false)
      return
    }
    const timer = setTimeout(async () => {
      setIsSearching(true)
      try {
        const res = await databaseService.searchDatabase(globalQuery)
        if (res?.success) setSearchResults(res.results)
      } catch (err) {
        console.error('Search Error:', err)
      } finally {
        setIsSearching(false)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [globalQuery])

  // Trigger Backup Handler
  const handleTriggerBackup = async () => {
    try {
      const res = await databaseService.triggerBackup()
      if (res?.success) {
        setBackupsInfo(res)
        alert('✅ Daily database backup created successfully!')
      }
    } catch (err) {
      alert('❌ Failed to create backup: ' + err.message)
    }
  }

  // Accordion Toggles
  const toggleDayExpanded = (dateKey) => {
    setExpandedDays(prev => ({ ...prev, [dateKey]: !prev[dateKey] }))
  }

  const setDayActiveTable = (dateKey, tableName) => {
    setActiveTablePerDay(prev => ({ ...prev, [dateKey]: tableName }))
  }

  // Day Filter Calculation
  const filteredDays = useMemo(() => {
    if (!days || days.length === 0) return []

    const todayStr = new Date().toISOString().split('T')[0]
    const today = new Date(todayStr)

    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    const yesterdayStr = yesterday.toISOString().split('T')[0]

    const sevenDaysAgo = new Date(today)
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const thirtyDaysAgo = new Date(today)
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const oneYearAgo = new Date(today)
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1)

    const currentYear = today.getFullYear()
    const currentMonth = today.getMonth()

    return days.filter(d => {
      const dayDate = new Date(d.date)

      if (filterMode === 'TODAY') return d.date === todayStr
      if (filterMode === 'YESTERDAY') return d.date === yesterdayStr
      if (filterMode === '7DAYS') return dayDate >= sevenDaysAgo && dayDate <= today
      if (filterMode === '30DAYS') return dayDate >= thirtyDaysAgo && dayDate <= today
      if (filterMode === 'THIS_MONTH') return dayDate.getFullYear() === currentYear && dayDate.getMonth() === currentMonth
      if (filterMode === '1YEAR') return dayDate >= oneYearAgo && dayDate <= today
      return true
    })
  }, [days, filterMode])

  // CSV Export Utility
  const downloadCsv = (filename, content) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', filename)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleExportToday = () => {
    const todayStr = new Date().toISOString().split('T')[0]
    const todayGroup = days.find(d => d.date === todayStr)
    if (!todayGroup) {
      alert('No data recorded for today yet.')
      return
    }

    let csv = 'Type,ID,User ID,Details/Items,Amount/Total,Status,Timestamp\n'
    todayGroup.orderRecords.forEach(o => {
      csv += `Order,${o.orderId},${o.userId},"${(o.items || '').replace(/"/g, '""')}",${o.total},${o.orderStatus},${o.createdAt}\n`
    })
    todayGroup.paymentRecords.forEach(p => {
      csv += `Payment,${p.transactionId},${p.userId},"${p.paymentMethod}",${p.amount},${p.status},${p.createdAt}\n`
    })
    todayGroup.userRecords.forEach(u => {
      csv += `User,${u.userId},${u.userId},"${u.name} (${u.email})",0,${u.role},${u.createdAt}\n`
    })

    downloadCsv(`today_database_export_${todayStr}.csv`, csv)
  }

  const handleExportAllOrders = () => {
    let csv = 'Order ID,User ID,Items,Subtotal,Shipping,Total,Payment Status,Order Status,Created At\n'
    days.forEach(d => {
      d.orderRecords.forEach(o => {
        csv += `${o.orderId},${o.userId},"${(o.items || '').replace(/"/g, '""')}",${o.subtotal},${o.shipping},${o.total},${o.paymentStatus},${o.orderStatus},${o.createdAt}\n`
      })
    })
    downloadCsv(`all_orders_export_${new Date().toISOString().split('T')[0]}.csv`, csv)
  }

  // Format Timestamp Display
  const formatLastUpdated = (isoStr) => {
    if (!isoStr) return '11 Aug 2026, 11:25 AM'
    try {
      const d = new Date(isoStr)
      return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
    } catch {
      return isoStr
    }
  }

  // Extract Stats
  const today = dashboardData?.today || {}
  const yesterday = dashboardData?.yesterday || {}
  const change = dashboardData?.change || {}
  const revSummary = dashboardData?.revenueSummary || {}
  const orderStatus = dashboardData?.orderStatus || {}
  const lowStockProducts = dashboardData?.lowStockProducts || []
  const lastUpdated = dashboardData?.lastUpdated

  // Max Values for Analytics Charts
  const maxSeriesOrders = useMemo(() => Math.max(1, ...analyticsSeries.map(s => s.orders)), [analyticsSeries])
  const maxSeriesRevenue = useMemo(() => Math.max(1, ...analyticsSeries.map(s => s.revenue)), [analyticsSeries])

  return (
    <div className="db-page-container">
      {/* 1. TOP HEADER & LIVE STATUS */}
      <section className="db-header-card">
        <div className="db-header-top">
          <div className="db-title-wrap">
            <h1>
              🗄️ Backend Database Inspection
              <span className={`db-live-indicator ${isLive ? 'live' : 'disconnected'}`}>
                {isLive ? '🟢 LIVE' : '🔴 OFFLINE'}
              </span>
            </h1>
            <p className="db-last-updated-text">
              Last Database Update: <strong>{formatLastUpdated(lastUpdated)}</strong>
            </p>
          </div>
          <div className="db-header-actions">
            <button type="button" className="db-btn db-btn-refresh" onClick={() => fetchAllDashboardData(false)} disabled={loading}>
              🔄 Refresh Analytics
            </button>
            <button type="button" className="db-btn db-btn-back" onClick={() => navigate('/admin')}>
              ⬅️ Admin Suite
            </button>
          </div>
        </div>
      </section>

      {error && <div className="db-error-banner">⚠️ {error}</div>}

      {/* 2. TODAY'S ACTIVITY DASHBOARD CARD */}
      <section className="db-card-panel">
        <div className="db-card-header">
          <h2>📊 TODAY'S ACTIVITY OVERVIEW</h2>
          <span className="sub-tag">Real-time daily KPI comparison</span>
        </div>

        <div className="db-kpi-grid">
          <div className="kpi-card highlight-orders">
            <span className="kpi-label">Today's Orders</span>
            <div className="kpi-main-val">{today.orders || 0}</div>
            <div className="kpi-sub-row">
              <span>Yesterday: {yesterday.orders || 0}</span>
              <span className={`badge-change ${change.ordersPercent >= 0 ? 'pos' : 'neg'}`}>
                {change.ordersPercent >= 0 ? `+${change.ordersPercent}%` : `${change.ordersPercent}%`}
              </span>
            </div>
          </div>

          <div className="kpi-card highlight-revenue">
            <span className="kpi-label">Today's Revenue</span>
            <div className="kpi-main-val">{formatINR(today.revenue || 0)}</div>
            <div className="kpi-sub-row">
              <span>Yesterday: {formatINR(yesterday.revenue || 0)}</span>
              <span className={`badge-change ${change.revenuePercent >= 0 ? 'pos' : 'neg'}`}>
                {change.revenuePercent >= 0 ? `+${change.revenuePercent}%` : `${change.revenuePercent}%`}
              </span>
            </div>
          </div>

          <div className="kpi-card">
            <span className="kpi-label">New Users Registered</span>
            <div className="kpi-main-val">{today.users || 0}</div>
            <div className="kpi-sub-row"><span>👤 Customer Accounts</span></div>
          </div>

          <div className="kpi-card">
            <span className="kpi-label">Today's Payments</span>
            <div className="kpi-main-val">{today.payments || 0}</div>
            <div className="kpi-sub-row"><span>💳 Transactions Settled</span></div>
          </div>

          <div className="kpi-card">
            <span className="kpi-label">Product Updates</span>
            <div className="kpi-main-val">{today.productUpdates || 0}</div>
            <div className="kpi-sub-row"><span>🏷️ Inventory Changes</span></div>
          </div>

          <div className="kpi-card">
            <span className="kpi-label">Cart Activity</span>
            <div className="kpi-main-val">{today.cartActivity || 0}</div>
            <div className="kpi-sub-row"><span>🛒 Items Added / Modified</span></div>
          </div>

          <div className="kpi-card">
            <span className="kpi-label">Wishlist Activity</span>
            <div className="kpi-main-val">{today.wishlistActivity || 0}</div>
            <div className="kpi-sub-row"><span>❤️ Items Saved</span></div>
          </div>

          <div className="kpi-card">
            <span className="kpi-label">Product Interactions</span>
            <div className="kpi-main-val">{today.interactions || 0}</div>
            <div className="kpi-sub-row"><span>👁️ Views & Clicks</span></div>
          </div>
        </div>
      </section>

      {/* 3. 7-DAY / 30-DAY REAL ANALYTICS GRAPHS */}
      <section className="db-card-panel">
        <div className="db-card-header">
          <h2>📈 ORDERS & REVENUE ANALYTICS GRAPH</h2>
          <div className="chart-toggle-group">
            <button
              type="button"
              className={`toggle-btn ${analyticsDays === 7 ? 'active' : ''}`}
              onClick={() => setAnalyticsDays(7)}
            >
              7 DAYS
            </button>
            <button
              type="button"
              className={`toggle-btn ${analyticsDays === 30 ? 'active' : ''}`}
              onClick={() => setAnalyticsDays(30)}
            >
              30 DAYS
            </button>
          </div>
        </div>

        <div className="db-charts-grid">
          {/* Chart 1: Daily Orders */}
          <div className="chart-box">
            <div className="chart-box-title">
              <span>📦 Daily Orders Trajectory ({analyticsDays} Days)</span>
            </div>
            <div className="svg-chart-container">
              <svg className="analytics-svg" viewBox="0 0 500 180" preserveAspectRatio="none">
                {/* Bar chart rendering */}
                {analyticsSeries.map((item, idx) => {
                  const barWidth = Math.max(6, (440 / analyticsSeries.length) - 4)
                  const x = 30 + idx * (440 / analyticsSeries.length)
                  const height = Math.max(4, (item.orders / maxSeriesOrders) * 120)
                  const y = 140 - height
                  return (
                    <g key={idx} className="chart-bar-group">
                      <rect x={x} y={y} width={barWidth} height={height} rx="3" className="chart-bar orders-bar" />
                      <title>{`${item.label}: ${item.orders} Orders`}</title>
                    </g>
                  )
                })}
              </svg>
              <div className="chart-x-axis">
                {analyticsSeries.filter((_, i) => i % Math.ceil(analyticsSeries.length / 7) === 0).map((item, i) => (
                  <span key={i}>{item.label}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Chart 2: Daily Revenue */}
          <div className="chart-box">
            <div className="chart-box-title">
              <span>💰 Daily Revenue Trajectory ({analyticsDays} Days)</span>
            </div>
            <div className="svg-chart-container">
              <svg className="analytics-svg" viewBox="0 0 500 180" preserveAspectRatio="none">
                {/* Line / Area chart rendering */}
                {analyticsSeries.map((item, idx) => {
                  const barWidth = Math.max(6, (440 / analyticsSeries.length) - 4)
                  const x = 30 + idx * (440 / analyticsSeries.length)
                  const height = Math.max(4, (item.revenue / maxSeriesRevenue) * 120)
                  const y = 140 - height
                  return (
                    <g key={idx} className="chart-bar-group">
                      <rect x={x} y={y} width={barWidth} height={height} rx="3" className="chart-bar revenue-bar" />
                      <title>{`${item.label}: ₹${item.revenue}`}</title>
                    </g>
                  )
                })}
              </svg>
              <div className="chart-x-axis">
                {analyticsSeries.filter((_, i) => i % Math.ceil(analyticsSeries.length / 7) === 0).map((item, i) => (
                  <span key={i}>{item.label}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. REVENUE TRACKING SUMMARY & ORDER STATUS CARDS */}
      <div className="db-dual-grid">
        {/* Revenue Summary Card */}
        <section className="db-card-panel">
          <div className="db-card-header">
            <h2>💰 REVENUE SUMMARY</h2>
          </div>
          <div className="rev-summary-grid">
            <div className="rev-box">
              <span className="rev-lbl">Today's Revenue</span>
              <span className="rev-val">{formatINR(revSummary.today || 0)}</span>
            </div>
            <div className="rev-box">
              <span className="rev-lbl">This Week (7 Days)</span>
              <span className="rev-val">{formatINR(revSummary.weekly || 0)}</span>
            </div>
            <div className="rev-box">
              <span className="rev-lbl">This Month (30 Days)</span>
              <span className="rev-val">{formatINR(revSummary.monthly || 0)}</span>
            </div>
            <div className="rev-box highlight">
              <span className="rev-lbl">Lifetime Total Revenue</span>
              <span className="rev-val">{formatINR(revSummary.total || 0)}</span>
            </div>
          </div>
        </section>

        {/* Order Status Summary Card */}
        <section className="db-card-panel">
          <div className="db-card-header">
            <h2>📦 ORDER STATUS SUMMARY</h2>
            {orderStatusFilter && (
              <button type="button" className="clear-filter-btn" onClick={() => setOrderStatusFilter(null)}>
                Clear Filter ({orderStatusFilter})
              </button>
            )}
          </div>
          <div className="status-grid">
            {Object.keys(orderStatus).map((stKey) => (
              <div
                key={stKey}
                className={`status-card-item ${orderStatusFilter === stKey ? 'active' : ''}`}
                onClick={() => setOrderStatusFilter(orderStatusFilter === stKey ? null : stKey)}
              >
                <span className="st-name">{stKey}</span>
                <span className="st-count">{orderStatus[stKey]}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 5. LOW STOCK ALERT SECTION */}
      <section className="db-card-panel">
        <div className="db-card-header">
          <div className="title-with-input">
            <h2>⚠️ LOW STOCK PRODUCT ALERTS</h2>
            <div className="threshold-input-group">
              <label>Low Stock Threshold:</label>
              <input
                type="number"
                min="1"
                max="100"
                value={stockThreshold}
                onChange={(e) => setStockThreshold(Math.max(1, parseInt(e.target.value, 10) || 5))}
              />
            </div>
          </div>
        </div>

        {lowStockProducts.length === 0 ? (
          <div className="no-alert-msg">✅ All product inventory levels are healthy (above {stockThreshold} units).</div>
        ) : (
          <div className="table-responsive-wrapper">
            <table className="db-table">
              <thead>
                <tr>
                  <th>Alert Status</th>
                  <th>Product ID</th>
                  <th>Product Name</th>
                  <th>Remaining Stock</th>
                </tr>
              </thead>
              <tbody>
                {lowStockProducts.map(p => (
                  <tr key={p.productId}>
                    <td>
                      {p.status === 'OUT_OF_STOCK' ? (
                        <span className="stock-badge out">🔴 OUT OF STOCK</span>
                      ) : (
                        <span className="stock-badge low">🟠 LOW STOCK</span>
                      )}
                    </td>
                    <td><strong>{p.productId}</strong></td>
                    <td>{p.productName}</td>
                    <td><strong>{p.stock} units</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 6. GLOBAL DATABASE SEARCH */}
      <section className="db-card-panel">
        <div className="db-card-header">
          <h2>🔍 GLOBAL DATABASE SEARCH</h2>
        </div>
        <div className="db-global-search-input">
          <input
            type="text"
            placeholder="Search Order ID, User ID, Product ID, Email, Name, Date, Status, Transaction ID..."
            value={globalQuery}
            onChange={(e) => setGlobalQuery(e.target.value)}
          />
          {globalQuery && (
            <button type="button" className="clear-global-btn" onClick={() => setGlobalQuery('')}>✕</button>
          )}
        </div>

        {isSearching ? (
          <div className="searching-text">Searching database...</div>
        ) : searchResults ? (
          <div className="search-results-block">
            <h4>Search Results for "{globalQuery}":</h4>

            {/* Matched Orders */}
            {searchResults.orders?.length > 0 && (
              <div className="search-sub-block">
                <h5>📦 Matched Orders ({searchResults.orders.length})</h5>
                <ul className="search-list">
                  {searchResults.orders.map(o => (
                    <li key={o.orderId}>
                      <strong>{o.orderId}</strong> — User: {o.userId} | Items: {o.items} | Total: {formatINR(o.total)} | Status: {o.orderStatus}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Matched Users */}
            {searchResults.users?.length > 0 && (
              <div className="search-sub-block">
                <h5>👤 Matched Users ({searchResults.users.length})</h5>
                <ul className="search-list">
                  {searchResults.users.map(u => (
                    <li key={u.userId}>
                      <strong>{u.name}</strong> ({u.email}) — ID: {u.userId} | Role: {u.role}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Matched Products */}
            {searchResults.products?.length > 0 && (
              <div className="search-sub-block">
                <h5>🏷️ Matched Products ({searchResults.products.length})</h5>
                <ul className="search-list">
                  {searchResults.products.map(p => (
                    <li key={p.productId}>
                      <strong>{p.productName}</strong> ({p.category}) — ID: {p.productId} | Price: {formatINR(p.price)} | Stock: {p.stock}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Matched Payments */}
            {searchResults.payments?.length > 0 && (
              <div className="search-sub-block">
                <h5>💳 Matched Payments ({searchResults.payments.length})</h5>
                <ul className="search-list">
                  {searchResults.payments.map(p => (
                    <li key={p.transactionId}>
                      <strong>{p.transactionId}</strong> — Order: {p.orderId} | User: {p.userId} | Amount: {formatINR(p.amount)} | Status: {p.status}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {Object.values(searchResults).every(arr => arr.length === 0) && (
              <div className="no-table-data">No database records matched your search query.</div>
            )}
          </div>
        ) : null}
      </section>

      {/* 7. DAY-WISE DATABASE ACCORDION VIEW */}
      <section className="db-card-panel">
        <div className="db-card-header">
          <h2>📅 DAY-WISE DATABASE ACCORDION VIEW</h2>
          <div className="db-filter-tabs">
            <button type="button" className={`db-filter-btn ${filterMode === 'ALL' ? 'active' : ''}`} onClick={() => setFilterMode('ALL')}>
              ALL DAYS ({days.length})
            </button>
            <button type="button" className={`db-filter-btn ${filterMode === 'TODAY' ? 'active' : ''}`} onClick={() => setFilterMode('TODAY')}>
              TODAY
            </button>
            <button type="button" className={`db-filter-btn ${filterMode === 'YESTERDAY' ? 'active' : ''}`} onClick={() => setFilterMode('YESTERDAY')}>
              YESTERDAY
            </button>
            <button type="button" className={`db-filter-btn ${filterMode === '7DAYS' ? 'active' : ''}`} onClick={() => setFilterMode('7DAYS')}>
              LAST 7 DAYS
            </button>
            <button type="button" className={`db-filter-btn ${filterMode === '30DAYS' ? 'active' : ''}`} onClick={() => setFilterMode('30DAYS')}>
              LAST 30 DAYS
            </button>
            <button type="button" className={`db-filter-btn ${filterMode === 'THIS_MONTH' ? 'active' : ''}`} onClick={() => setFilterMode('THIS_MONTH')}>
              THIS MONTH
            </button>
            <button type="button" className={`db-filter-btn ${filterMode === '1YEAR' ? 'active' : ''}`} onClick={() => setFilterMode('1YEAR')}>
              LAST 1 YEAR
            </button>
          </div>
        </div>

        {filteredDays.length === 0 ? (
          <div className="no-table-data">No days recorded for the selected filter option.</div>
        ) : (
          <div className="db-days-accordion">
            {filteredDays.map((day) => {
              const isExpanded = Boolean(expandedDays[day.date])
              const activeTable = activeTablePerDay[day.date] || 'orders'

              // Filter orders if orderStatusFilter is active
              const displayOrders = orderStatusFilter
                ? day.orderRecords.filter(o => (o.orderStatus || '').toUpperCase() === orderStatusFilter)
                : day.orderRecords

              return (
                <div key={day.date} className={`db-day-card ${isExpanded ? 'is-expanded' : ''}`}>
                  {/* Day Header Bar */}
                  <div className="db-day-header" onClick={() => toggleDayExpanded(day.date)}>
                    <div className="db-day-title">
                      <span className="expand-icon">{isExpanded ? '▼' : '▶'}</span>
                      <span className="calendar-icon">📅</span>
                      <h2>{day.formattedDate}</h2>
                      <span className="date-badge">{day.date}</span>
                    </div>

                    <div className="db-day-metrics-pills">
                      <div className="metric-pill pill-revenue">
                        <span className="pill-label">Daily Revenue</span>
                        <span className="pill-val">{formatINR(day.revenue)}</span>
                      </div>
                      <div className="metric-pill pill-orders">
                        <span className="pill-label">Orders</span>
                        <span className="pill-val">{day.orders}</span>
                      </div>
                      <div className="metric-pill pill-payments">
                        <span className="pill-label">Payments</span>
                        <span className="pill-val">{day.payments}</span>
                      </div>
                      <div className="metric-pill pill-users">
                        <span className="pill-label">New Users</span>
                        <span className="pill-val">{day.users}</span>
                      </div>
                    </div>
                  </div>

                  {/* Day Body (Expanded) */}
                  {isExpanded && (
                    <div className="db-day-body">
                      <div className="db-day-table-tabs">
                        <button type="button" className={`table-tab-btn ${activeTable === 'orders' ? 'active' : ''}`} onClick={() => setDayActiveTable(day.date, 'orders')}>
                          📦 ORDERS ({displayOrders.length})
                        </button>
                        <button type="button" className={`table-tab-btn ${activeTable === 'payments' ? 'active' : ''}`} onClick={() => setDayActiveTable(day.date, 'payments')}>
                          💳 PAYMENTS ({day.paymentRecords.length})
                        </button>
                        <button type="button" className={`table-tab-btn ${activeTable === 'users' ? 'active' : ''}`} onClick={() => setDayActiveTable(day.date, 'users')}>
                          👤 USERS ({day.userRecords.length})
                        </button>
                        <button type="button" className={`table-tab-btn ${activeTable === 'products' ? 'active' : ''}`} onClick={() => setDayActiveTable(day.date, 'products')}>
                          🏷️ PRODUCTS ({day.productRecords.length})
                        </button>
                        <button type="button" className={`table-tab-btn ${activeTable === 'carts' ? 'active' : ''}`} onClick={() => setDayActiveTable(day.date, 'carts')}>
                          🛒 CARTS ({day.cartRecords.length})
                        </button>
                        <button type="button" className={`table-tab-btn ${activeTable === 'wishlists' ? 'active' : ''}`} onClick={() => setDayActiveTable(day.date, 'wishlists')}>
                          ❤️ WISHLISTS ({day.wishlistRecords.length})
                        </button>
                        <button type="button" className={`table-tab-btn ${activeTable === 'interactions' ? 'active' : ''}`} onClick={() => setDayActiveTable(day.date, 'interactions')}>
                          👁️ INTERACTIONS ({day.interactionRecords.length})
                        </button>
                      </div>

                      {/* Orders Table */}
                      {activeTable === 'orders' && (
                        <div className="table-responsive-wrapper">
                          {displayOrders.length === 0 ? (
                            <div className="no-table-data">No order records for {day.formattedDate}.</div>
                          ) : (
                            <table className="db-table">
                              <thead>
                                <tr>
                                  <th>Date</th>
                                  <th>Order ID</th>
                                  <th>User ID</th>
                                  <th>Items</th>
                                  <th>Subtotal</th>
                                  <th>Shipping</th>
                                  <th>Total</th>
                                  <th>Payment Status</th>
                                  <th>Order Status</th>
                                  <th>Created At</th>
                                </tr>
                              </thead>
                              <tbody>
                                {displayOrders.map(o => (
                                  <tr key={o.orderId}>
                                    <td><span className="tag-date">{day.date}</span></td>
                                    <td><strong>{o.orderId}</strong></td>
                                    <td>{o.userId}</td>
                                    <td style={{ maxWidth: '220px', fontSize: '0.85rem' }}>{o.items}</td>
                                    <td>{formatINR(o.subtotal)}</td>
                                    <td>{o.shipping === 0 ? 'FREE' : formatINR(o.shipping)}</td>
                                    <td><strong style={{ color: '#10b981' }}>{formatINR(o.total)}</strong></td>
                                    <td><span className="badge-status status-success">{o.paymentStatus}</span></td>
                                    <td><span className="badge-status status-info">{o.orderStatus}</span></td>
                                    <td>{new Date(o.createdAt).toLocaleTimeString()}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          )}
                        </div>
                      )}

                      {/* Payments Table */}
                      {activeTable === 'payments' && (
                        <div className="table-responsive-wrapper">
                          {day.paymentRecords.length === 0 ? (
                            <div className="no-table-data">No payment records for {day.formattedDate}.</div>
                          ) : (
                            <table className="db-table">
                              <thead>
                                <tr>
                                  <th>Date</th>
                                  <th>Transaction ID</th>
                                  <th>Order ID</th>
                                  <th>User ID</th>
                                  <th>Amount</th>
                                  <th>Payment Method</th>
                                  <th>Status</th>
                                  <th>Verified</th>
                                  <th>Created At</th>
                                </tr>
                              </thead>
                              <tbody>
                                {day.paymentRecords.map(p => (
                                  <tr key={p.transactionId}>
                                    <td><span className="tag-date">{day.date}</span></td>
                                    <td><strong>{p.transactionId}</strong></td>
                                    <td>{p.orderId}</td>
                                    <td>{p.userId}</td>
                                    <td><strong>{formatINR(p.amount)}</strong></td>
                                    <td>{p.paymentMethod}</td>
                                    <td><span className="badge-status status-success">{p.status}</span></td>
                                    <td>{p.verified ? '✅ Verified' : '⏳ Pending'}</td>
                                    <td>{new Date(p.createdAt).toLocaleTimeString()}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          )}
                        </div>
                      )}

                      {/* Users Table */}
                      {activeTable === 'users' && (
                        <div className="table-responsive-wrapper">
                          {day.userRecords.length === 0 ? (
                            <div className="no-table-data">No user registrations on {day.formattedDate}.</div>
                          ) : (
                            <table className="db-table">
                              <thead>
                                <tr>
                                  <th>Date</th>
                                  <th>User ID</th>
                                  <th>Name</th>
                                  <th>Email</th>
                                  <th>Phone</th>
                                  <th>Role</th>
                                  <th>Address</th>
                                  <th>Created At</th>
                                </tr>
                              </thead>
                              <tbody>
                                {day.userRecords.map(u => (
                                  <tr key={u.userId}>
                                    <td><span className="tag-date">{day.date}</span></td>
                                    <td><strong>{u.userId}</strong></td>
                                    <td>{u.name}</td>
                                    <td>{u.email}</td>
                                    <td>{u.phone}</td>
                                    <td><span className={`badge-role ${u.role}`}>{u.role}</span></td>
                                    <td style={{ maxWidth: '200px', fontSize: '0.85rem' }}>{u.address}</td>
                                    <td>{new Date(u.createdAt).toLocaleTimeString()}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          )}
                        </div>
                      )}

                      {/* Products Table */}
                      {activeTable === 'products' && (
                        <div className="table-responsive-wrapper">
                          {day.productRecords.length === 0 ? (
                            <div className="no-table-data">No product updates on {day.formattedDate}.</div>
                          ) : (
                            <table className="db-table">
                              <thead>
                                <tr>
                                  <th>Date</th>
                                  <th>Product ID</th>
                                  <th>Product Name</th>
                                  <th>Category</th>
                                  <th>Price</th>
                                  <th>Stock</th>
                                  <th>Rating</th>
                                  <th>Updated At</th>
                                </tr>
                              </thead>
                              <tbody>
                                {day.productRecords.map(p => (
                                  <tr key={p.productId}>
                                    <td><span className="tag-date">{day.date}</span></td>
                                    <td><strong>{p.productId}</strong></td>
                                    <td>{p.productName}</td>
                                    <td>{p.category}</td>
                                    <td><strong>{formatINR(p.price)}</strong></td>
                                    <td>{p.stock}</td>
                                    <td>⭐ {p.rating}</td>
                                    <td>{new Date(p.updatedAt).toLocaleTimeString()}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          )}
                        </div>
                      )}

                      {/* Carts Table */}
                      {activeTable === 'carts' && (
                        <div className="table-responsive-wrapper">
                          {day.cartRecords.length === 0 ? (
                            <div className="no-table-data">No cart activity on {day.formattedDate}.</div>
                          ) : (
                            <table className="db-table">
                              <thead>
                                <tr>
                                  <th>Date</th>
                                  <th>User ID</th>
                                  <th>Product ID</th>
                                  <th>Product Name</th>
                                  <th>Price</th>
                                  <th>Quantity</th>
                                  <th>Size</th>
                                  <th>Updated At</th>
                                </tr>
                              </thead>
                              <tbody>
                                {day.cartRecords.map((c, idx) => (
                                  <tr key={idx}>
                                    <td><span className="tag-date">{day.date}</span></td>
                                    <td>{c.userId}</td>
                                    <td><strong>{c.productId}</strong></td>
                                    <td>{c.productName}</td>
                                    <td>{formatINR(c.price)}</td>
                                    <td>{c.quantity}</td>
                                    <td>{c.size}</td>
                                    <td>{new Date(c.updatedAt).toLocaleTimeString()}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          )}
                        </div>
                      )}

                      {/* Wishlists Table */}
                      {activeTable === 'wishlists' && (
                        <div className="table-responsive-wrapper">
                          {day.wishlistRecords.length === 0 ? (
                            <div className="no-table-data">No wishlist activity on {day.formattedDate}.</div>
                          ) : (
                            <table className="db-table">
                              <thead>
                                <tr>
                                  <th>Date</th>
                                  <th>User ID</th>
                                  <th>Product ID</th>
                                  <th>Added At</th>
                                </tr>
                              </thead>
                              <tbody>
                                {day.wishlistRecords.map((w, idx) => (
                                  <tr key={idx}>
                                    <td><span className="tag-date">{day.date}</span></td>
                                    <td>{w.userId}</td>
                                    <td><strong>{w.productId}</strong></td>
                                    <td>{new Date(w.addedAt).toLocaleTimeString()}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          )}
                        </div>
                      )}

                      {/* Interactions Table */}
                      {activeTable === 'interactions' && (
                        <div className="table-responsive-wrapper">
                          {day.interactionRecords.length === 0 ? (
                            <div className="no-table-data">No interactions on {day.formattedDate}.</div>
                          ) : (
                            <table className="db-table">
                              <thead>
                                <tr>
                                  <th>Date</th>
                                  <th>Interaction ID</th>
                                  <th>User ID</th>
                                  <th>Product ID</th>
                                  <th>Type</th>
                                  <th>Timestamp</th>
                                </tr>
                              </thead>
                              <tbody>
                                {day.interactionRecords.map(i => (
                                  <tr key={i.interactionId}>
                                    <td><span className="tag-date">{day.date}</span></td>
                                    <td><strong>{i.interactionId}</strong></td>
                                    <td>{i.userId}</td>
                                    <td>{i.productId}</td>
                                    <td><span className="badge-status status-info">{i.interactionType}</span></td>
                                    <td>{new Date(i.timestamp).toLocaleTimeString()}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* 8. CSV EXPORT & AUTOMATED 30-DAY BACKUP CONTROLS */}
      <div className="db-dual-grid">
        {/* CSV Export Module */}
        <section className="db-card-panel">
          <div className="db-card-header">
            <h2>📥 CSV EXPORT UTILITIES</h2>
          </div>
          <div className="export-btn-group">
            <button type="button" className="export-btn btn-today" onClick={handleExportToday}>
              📄 Export Today's Data (.csv)
            </button>
            <button type="button" className="export-btn btn-all" onClick={handleExportAllOrders}>
              📦 Export All Orders (.csv)
            </button>
          </div>
        </section>

        {/* Automated Daily Backup Status */}
        <section className="db-card-panel">
          <div className="db-card-header">
            <h2>💾 AUTOMATED 30-DAY DAILY BACKUP</h2>
            <button type="button" className="db-btn db-btn-refresh" onClick={handleTriggerBackup}>
              ⚡ Trigger Backup Now
            </button>
          </div>
          <div className="backup-status-content">
            <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.9rem', color: '#475569', fontWeight: 600 }}>
              Location: <code>backend/data/backups/YYYY-MM-DD/</code> (30-Day Retention Pruning)
            </p>
            <div className="backup-tags">
              {backupsInfo?.backups?.length === 0 ? (
                <span className="no-backups-tag">No backups created yet.</span>
              ) : (
                backupsInfo?.backups?.slice(0, 8).map(b => (
                  <span key={b.date} className="backup-folder-tag">
                    📁 {b.date}
                  </span>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
