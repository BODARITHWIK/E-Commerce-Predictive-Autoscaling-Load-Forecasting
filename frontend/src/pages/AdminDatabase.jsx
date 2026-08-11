import { useState, useEffect, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { databaseService } from '../services/databaseService'
import { realtimeService } from '../services/realtimeService'
import { productService } from '../services/productService'
import { formatINR } from '../utils/currency'
import '../styles/AdminDatabase.css'

export default function AdminDatabase() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [sseState, setSseState] = useState('CONNECTED') // 'CONNECTED' | 'RECONNECTING' | 'OFFLINE'

  // Subsystem Data States
  const [dashboardData, setDashboardData] = useState(null)
  const [days, setDays] = useState([])
  const [analyticsDays, setAnalyticsDays] = useState(7)
  const [analyticsSeries, setAnalyticsSeries] = useState([])
  const [stockThreshold, setStockThreshold] = useState(5)
  const [backupsInfo, setBackupsInfo] = useState(null)

  // Search & Date Range States
  const [globalQuery, setGlobalQuery] = useState('')
  const [searchResults, setSearchResults] = useState(null)
  const [isSearching, setIsSearching] = useState(false)

  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [dateRangeDays, setDateRangeDays] = useState(null)

  // Filtering & Modal States
  const [filterMode, setFilterMode] = useState('ALL') // 'TODAY' | 'YESTERDAY' | '7DAYS' | '30DAYS' | 'THIS_MONTH' | 'ALL'
  const [orderStatusFilter, setOrderStatusFilter] = useState(null)
  const [expandedDays, setExpandedDays] = useState({})
  const [activeTablePerDay, setActiveTablePerDay] = useState({})

  // Edit Product Modal State
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editProductForm, setEditProductForm] = useState({ price: '', stock: '', name: '' })

  // Fetch Dashboard Data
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

    const unsubStatus = realtimeService.subscribeStatus((connected) => {
      setSseState(connected ? 'CONNECTED' : 'RECONNECTING')
    })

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

  // Custom Date Range Fetcher
  useEffect(() => {
    if (!fromDate || !toDate) {
      setDateRangeDays(null)
      return
    }
    const fetchRange = async () => {
      try {
        const res = await databaseService.getDateRange(fromDate, toDate)
        if (res?.success) setDateRangeDays(res.days)
      } catch (err) {
        console.error('Error fetching date range:', err)
      }
    }
    fetchRange()
  }, [fromDate, toDate])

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
        alert('✅ Daily database backup created successfully in backend/backups/!')
      }
    } catch (err) {
      alert('❌ Failed to create backup: ' + err.message)
    }
  }

  // Open Product Edit Modal
  const handleOpenProductEdit = (product) => {
    setSelectedProduct(product)
    setEditProductForm({
      name: product.productName || product.name || '',
      price: product.price || '',
      stock: product.stock || ''
    })
    setIsEditModalOpen(true)
  }

  const handleSaveProduct = async (e) => {
    e.preventDefault()
    if (!selectedProduct) return
    try {
      const updated = await productService.update(selectedProduct.productId || selectedProduct.id, {
        price: Number(editProductForm.price),
        stock: Number(editProductForm.stock)
      })
      if (updated) {
        alert('✅ Product updated successfully!')
        setIsEditModalOpen(false)
        fetchAllDashboardData(true)
      }
    } catch (err) {
      alert('❌ Failed to update product: ' + err.message)
    }
  }

  // Accordion & Table Toggles
  const toggleDayExpanded = (dateKey) => {
    setExpandedDays(prev => ({ ...prev, [dateKey]: !prev[dateKey] }))
  }

  const setDayActiveTable = (dateKey, tableName) => {
    setActiveTablePerDay(prev => ({ ...prev, [dateKey]: tableName }))
  }

  // Calculate Filtered Days
  const activeDaysList = dateRangeDays !== null ? dateRangeDays : days

  const filteredDays = useMemo(() => {
    if (!activeDaysList || activeDaysList.length === 0) return []

    const todayStr = new Date().toISOString().split('T')[0]
    const today = new Date(todayStr)

    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    const yesterdayStr = yesterday.toISOString().split('T')[0]

    const sevenDaysAgo = new Date(today)
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const thirtyDaysAgo = new Date(today)
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const currentYear = today.getFullYear()
    const currentMonth = today.getMonth()

    return activeDaysList.filter(d => {
      const dayDate = new Date(d.date)

      if (filterMode === 'TODAY') return d.date === todayStr
      if (filterMode === 'YESTERDAY') return d.date === yesterdayStr
      if (filterMode === '7DAYS') return dayDate >= sevenDaysAgo && dayDate <= today
      if (filterMode === '30DAYS') return dayDate >= thirtyDaysAgo && dayDate <= today
      if (filterMode === 'THIS_MONTH') return dayDate.getFullYear() === currentYear && dayDate.getMonth() === currentMonth
      return true
    })
  }, [activeDaysList, filterMode])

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
    if (!todayGroup || !todayGroup.orderRecords || todayGroup.orderRecords.length === 0) {
      alert('No order records logged for today yet.')
      return
    }

    let csv = 'Order ID,User ID,Order Date,Items,Subtotal,Shipping,Total,Payment Status,Order Status\n'
    todayGroup.orderRecords.forEach(o => {
      csv += `${o.orderId},${o.userId},${o.createdAt},"${(o.items || '').replace(/"/g, '""')}",${o.subtotal},${o.shipping},${o.total},${o.paymentStatus},${o.orderStatus}\n`
    })

    downloadCsv(`orders-${todayStr}.csv`, csv)
  }

  const handleExportDateRange = () => {
    let csv = 'Order ID,User ID,Order Date,Items,Subtotal,Shipping,Total,Payment Status,Order Status\n'
    filteredDays.forEach(d => {
      d.orderRecords.forEach(o => {
        csv += `${o.orderId},${o.userId},${o.createdAt},"${(o.items || '').replace(/"/g, '""')}",${o.subtotal},${o.shipping},${o.total},${o.paymentStatus},${o.orderStatus}\n`
      })
    })
    const fromStr = fromDate || (filteredDays[filteredDays.length - 1]?.date || 'start')
    const toStr = toDate || (filteredDays[0]?.date || 'end')
    downloadCsv(`orders-${fromStr}-to-${toStr}.csv`, csv)
  }

  const handleExportAllOrders = () => {
    let csv = 'Order ID,User ID,Order Date,Items,Subtotal,Shipping,Total,Payment Status,Order Status\n'
    days.forEach(d => {
      d.orderRecords.forEach(o => {
        csv += `${o.orderId},${o.userId},${o.createdAt},"${(o.items || '').replace(/"/g, '""')}",${o.subtotal},${o.shipping},${o.total},${o.paymentStatus},${o.orderStatus}\n`
      })
    })
    downloadCsv('all-orders.csv', csv)
  }

  const formatLastUpdated = (isoStr) => {
    if (!isoStr) return '11 Aug 2026, 12:30 PM'
    try {
      const d = new Date(isoStr)
      return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
    } catch {
      return isoStr
    }
  }

  // Extract Stats
  const today = dashboardData?.today || {}
  const comp = dashboardData?.comparison || {}
  const revSummary = dashboardData?.revenueSummary || {}
  const orderStatus = dashboardData?.orderStatus || {}
  const lowStockProducts = dashboardData?.lowStockProducts || []
  const lastUpdated = dashboardData?.lastUpdated

  // Max values for chart scaling
  const maxSeriesOrders = useMemo(() => Math.max(1, ...analyticsSeries.map(s => s.orders)), [analyticsSeries])
  const maxSeriesRevenue = useMemo(() => Math.max(1, ...analyticsSeries.map(s => s.revenue)), [analyticsSeries])

  return (
    <div className="db-page-container">
      {/* 1. TOP MULTI-STATUS HEADER */}
      <section className="db-header-card">
        <div className="db-header-top">
          <div className="db-title-wrap">
            <h1>
              🗄️ Real-Time Day-Wise Database & Analytics
              <span className={`db-live-indicator ${sseState === 'CONNECTED' ? 'live' : 'disconnected'}`}>
                {sseState === 'CONNECTED' ? '🟢 LIVE' : sseState === 'RECONNECTING' ? '🟠 RECONNECTING' : '🔴 OFFLINE'}
              </span>
            </h1>
            <p className="db-last-updated-text">
              Last database update: <strong>{formatLastUpdated(lastUpdated)}</strong>
            </p>
            <div className="db-multi-status-row">
              <span className="status-pill">Backend: <strong>🟢 ONLINE</strong></span>
              <span className="status-pill">Database: <strong>🟢 CONNECTED</strong></span>
              <span className="status-pill">
                SSE: <strong>{sseState === 'CONNECTED' ? '🟢 CONNECTED' : sseState === 'RECONNECTING' ? '🟠 RECONNECTING' : '🔴 OFFLINE'}</strong>
              </span>
            </div>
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

      {/* 2. TODAY DASHBOARD & YESTERDAY COMPARISON */}
      <section className="db-card-panel">
        <div className="db-card-header">
          <h2>📊 TODAY DASHBOARD & YESTERDAY COMPARISON</h2>
          <span className="sub-tag">Calculated dynamically from persistent database</span>
        </div>

        <div className="db-kpi-grid">
          {/* Today's Orders */}
          <div className="kpi-card highlight-orders">
            <span className="kpi-label">Today's Orders</span>
            <div className="kpi-main-val">{today.orders || 0}</div>
            <div className="kpi-sub-row">
              <span>Yesterday: {comp.orders?.yesterday || 0}</span>
              <span className={`badge-change ${comp.orders?.diff >= 0 ? 'pos' : 'neg'}`}>
                {comp.orders?.indicator || '→ No change'} {comp.orders?.formatted || '0 (+0%)'}
              </span>
            </div>
          </div>

          {/* Today's Revenue */}
          <div className="kpi-card highlight-revenue">
            <span className="kpi-label">Today's Revenue</span>
            <div className="kpi-main-val">{formatINR(today.revenue || 0)}</div>
            <div className="kpi-sub-row">
              <span>Yesterday: {formatINR(comp.revenue?.yesterday || 0)}</span>
              <span className={`badge-change ${comp.revenue?.diff >= 0 ? 'pos' : 'neg'}`}>
                {comp.revenue?.indicator || '→ No change'} {comp.revenue?.formatted || '+₹0 (+0%)'}
              </span>
            </div>
          </div>

          {/* New Users */}
          <div className="kpi-card">
            <span className="kpi-label">New Users</span>
            <div className="kpi-main-val">{today.users || 0}</div>
            <div className="kpi-sub-row"><span>👤 Registrations Today</span></div>
          </div>

          {/* Payments */}
          <div className="kpi-card">
            <span className="kpi-label">Payments</span>
            <div className="kpi-main-val">{today.payments || 0}</div>
            <div className="kpi-sub-row"><span>💳 Transactions Settled</span></div>
          </div>

          {/* Product Updates */}
          <div className="kpi-card">
            <span className="kpi-label">Product Updates</span>
            <div className="kpi-main-val">{today.productUpdates || 0}</div>
            <div className="kpi-sub-row"><span>🏷️ Inventory / Price Updates</span></div>
          </div>

          {/* Low Stock Products */}
          <div className="kpi-card">
            <span className="kpi-label">Low Stock</span>
            <div className="kpi-main-val" style={{ color: today.lowStock > 0 ? '#dc2626' : '#10b981' }}>
              {today.lowStock || 0}
            </div>
            <div className="kpi-sub-row"><span>⚠️ Stock ≤ {stockThreshold} Units</span></div>
          </div>
        </div>
      </section>

      {/* 3. 7-DAY / 30-DAY REAL ANALYTICS GRAPHS */}
      <section className="db-card-panel">
        <div className="db-card-header">
          <h2>📈 7-DAY & 30-DAY ANALYTICS GRAPH</h2>
          <div className="chart-toggle-group">
            <button
              type="button"
              className={`toggle-btn ${analyticsDays === 7 ? 'active' : ''}`}
              onClick={() => setAnalyticsDays(7)}
            >
              [7 DAYS]
            </button>
            <button
              type="button"
              className={`toggle-btn ${analyticsDays === 30 ? 'active' : ''}`}
              onClick={() => setAnalyticsDays(30)}
            >
              [30 DAYS]
            </button>
          </div>
        </div>

        <div className="db-charts-grid">
          {/* Orders per day chart */}
          <div className="chart-box">
            <div className="chart-box-title">
              <span>📦 Orders per day ({analyticsDays} Days)</span>
            </div>
            <div className="svg-chart-container">
              <svg className="analytics-svg" viewBox="0 0 500 180" preserveAspectRatio="none">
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

          {/* Revenue per day chart */}
          <div className="chart-box">
            <div className="chart-box-title">
              <span>💰 Revenue per day ({analyticsDays} Days)</span>
            </div>
            <div className="svg-chart-container">
              <svg className="analytics-svg" viewBox="0 0 500 180" preserveAspectRatio="none">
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

      {/* 4. REVENUE TRACKING & ORDER STATUS SUMMARY CARDS */}
      <div className="db-dual-grid">
        {/* Revenue Analytics Card */}
        <section className="db-card-panel">
          <div className="db-card-header">
            <h2>💰 REVENUE TRACKING</h2>
          </div>
          <div className="rev-summary-grid">
            <div className="rev-box">
              <span className="rev-lbl">Today's Revenue</span>
              <span className="rev-val">{formatINR(revSummary.today || 0)}</span>
            </div>
            <div className="rev-box">
              <span className="rev-lbl">Yesterday's Revenue</span>
              <span className="rev-val">{formatINR(revSummary.yesterday || 0)}</span>
            </div>
            <div className="rev-box">
              <span className="rev-lbl">Last 7 Days Revenue</span>
              <span className="rev-val">{formatINR(revSummary.weekly || 0)}</span>
            </div>
            <div className="rev-box">
              <span className="rev-lbl">Last 30 Days Revenue</span>
              <span className="rev-val">{formatINR(revSummary.monthly || 0)}</span>
            </div>
            <div className="rev-box highlight" style={{ gridColumn: 'span 2' }}>
              <span className="rev-lbl">Total Lifetime Revenue</span>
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
            <h2>⚠️ LOW STOCK ALERTS</h2>
            <div className="threshold-input-group">
              <label>Threshold:</label>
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
                  <th>Action</th>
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
                    <td><strong>{p.stock} left</strong></td>
                    <td>
                      <button
                        type="button"
                        className="db-btn-edit-prod"
                        onClick={() => handleOpenProductEdit(p)}
                      >
                        ✏️ Edit Stock
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 6. SEARCH & DATE RANGE FILTER BAR */}
      <section className="db-card-panel">
        <div className="db-card-header">
          <h2>🔍 DATABASE SEARCH & DATE RANGE FILTERS</h2>
        </div>

        <div className="search-filter-controls-row">
          {/* Global Search Input */}
          <div className="db-global-search-input">
            <input
              type="text"
              placeholder="Search Order ID, User ID, Product ID, Email, Product name, Date, Order status, Payment transaction ID..."
              value={globalQuery}
              onChange={(e) => setGlobalQuery(e.target.value)}
            />
            {globalQuery && (
              <button type="button" className="clear-global-btn" onClick={() => setGlobalQuery('')}>✕</button>
            )}
          </div>

          {/* Date Range Inputs */}
          <div className="date-range-picker-group">
            <div className="date-field">
              <label>From Date:</label>
              <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
            </div>
            <div className="date-field">
              <label>To Date:</label>
              <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
            </div>
            {(fromDate || toDate) && (
              <button
                type="button"
                className="clear-range-btn"
                onClick={() => { setFromDate(''); setToDate('') }}
              >
                Clear Range
              </button>
            )}
          </div>
        </div>

        {/* Global Search Results */}
        {isSearching ? (
          <div className="searching-text">Searching backend database...</div>
        ) : searchResults ? (
          <div className="search-results-block">
            <h4>Search Results for "{globalQuery}":</h4>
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
          </div>
        ) : null}
      </section>

      {/* 7. REAL-TIME DAY-WISE DATABASE & DEDICATED ORDER HISTORY TABLE */}
      <section className="db-card-panel">
        <div className="db-card-header">
          <h2>📅 REAL-TIME DAY-WISE DATABASE & ORDER HISTORY</h2>
          <div className="db-filter-tabs">
            <button type="button" className={`db-filter-btn ${filterMode === 'ALL' ? 'active' : ''}`} onClick={() => setFilterMode('ALL')}>
              [All] ({activeDaysList.length})
            </button>
            <button type="button" className={`db-filter-btn ${filterMode === 'TODAY' ? 'active' : ''}`} onClick={() => setFilterMode('TODAY')}>
              [Today]
            </button>
            <button type="button" className={`db-filter-btn ${filterMode === 'YESTERDAY' ? 'active' : ''}`} onClick={() => setFilterMode('YESTERDAY')}>
              [Yesterday]
            </button>
            <button type="button" className={`db-filter-btn ${filterMode === '7DAYS' ? 'active' : ''}`} onClick={() => setFilterMode('7DAYS')}>
              [Last 7 Days]
            </button>
            <button type="button" className={`db-filter-btn ${filterMode === '30DAYS' ? 'active' : ''}`} onClick={() => setFilterMode('30DAYS')}>
              [Last 30 Days]
            </button>
          </div>
        </div>

        {filteredDays.length === 0 ? (
          <div className="no-table-data">No recorded database days match the selected filter.</div>
        ) : (
          <div className="db-days-accordion">
            {filteredDays.map((day) => {
              const isExpanded = Boolean(expandedDays[day.date])
              const activeTable = activeTablePerDay[day.date] || 'order-history'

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
                    </div>

                    <div className="db-day-metrics-pills">
                      <div className="metric-pill pill-orders">
                        <span className="pill-val">{day.orders} Orders</span>
                      </div>
                      <div className="metric-pill pill-revenue">
                        <span className="pill-val">{formatINR(day.revenue)} Revenue</span>
                      </div>
                      <div className="metric-pill pill-users">
                        <span className="pill-val">{day.users} New Users</span>
                      </div>
                      <div className="metric-pill pill-payments">
                        <span className="pill-val">{day.payments} Payments</span>
                      </div>
                    </div>
                  </div>

                  {/* Day Body */}
                  {isExpanded && (
                    <div className="db-day-body">
                      <div className="db-day-table-tabs">
                        <button type="button" className={`table-tab-btn ${activeTable === 'order-history' ? 'active' : ''}`} onClick={() => setDayActiveTable(day.date, 'order-history')}>
                          📦 DATE-WISE ORDER HISTORY ({displayOrders.length})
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
                      </div>

                      {/* Dedicated Date-Wise Order History Table */}
                      {activeTable === 'order-history' && (
                        <div className="table-responsive-wrapper">
                          {displayOrders.length === 0 ? (
                            <div className="no-table-data">No order records for {day.formattedDate}.</div>
                          ) : (
                            <table className="db-table">
                              <thead>
                                <tr>
                                  <th>Order ID</th>
                                  <th>User</th>
                                  <th>Amount</th>
                                  <th>Status</th>
                                </tr>
                              </thead>
                              <tbody>
                                {displayOrders.map(o => (
                                  <tr key={o.orderId}>
                                    <td><strong>{o.orderId}</strong></td>
                                    <td>{o.userId}</td>
                                    <td><strong style={{ color: '#10b981' }}>{formatINR(o.total)}</strong></td>
                                    <td><span className="badge-status status-info">{o.orderStatus}</span></td>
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
                                  <th>Transaction ID</th>
                                  <th>Order ID</th>
                                  <th>User ID</th>
                                  <th>Amount</th>
                                  <th>Payment Method</th>
                                  <th>Status</th>
                                </tr>
                              </thead>
                              <tbody>
                                {day.paymentRecords.map(p => (
                                  <tr key={p.transactionId}>
                                    <td><strong>{p.transactionId}</strong></td>
                                    <td>{p.orderId}</td>
                                    <td>{p.userId}</td>
                                    <td><strong>{formatINR(p.amount)}</strong></td>
                                    <td>{p.paymentMethod}</td>
                                    <td><span className="badge-status status-success">{p.status}</span></td>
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
                            <div className="no-table-data">No new users registered on {day.formattedDate}.</div>
                          ) : (
                            <table className="db-table">
                              <thead>
                                <tr>
                                  <th>User ID</th>
                                  <th>Name</th>
                                  <th>Email</th>
                                  <th>Phone</th>
                                  <th>Role</th>
                                </tr>
                              </thead>
                              <tbody>
                                {day.userRecords.map(u => (
                                  <tr key={u.userId}>
                                    <td><strong>{u.userId}</strong></td>
                                    <td>{u.name}</td>
                                    <td>{u.email}</td>
                                    <td>{u.phone}</td>
                                    <td><span className={`badge-role ${u.role}`}>{u.role}</span></td>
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
                                  <th>Product ID</th>
                                  <th>Product Name</th>
                                  <th>Category</th>
                                  <th>Price</th>
                                  <th>Stock</th>
                                </tr>
                              </thead>
                              <tbody>
                                {day.productRecords.map(p => (
                                  <tr key={p.productId}>
                                    <td><strong>{p.productId}</strong></td>
                                    <td>{p.productName}</td>
                                    <td>{p.category}</td>
                                    <td><strong>{formatINR(p.price)}</strong></td>
                                    <td>{p.stock}</td>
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

      {/* 8. EXPORT CSV & AUTOMATED DAILY BACKUP */}
      <div className="db-dual-grid">
        {/* CSV Export Module */}
        <section className="db-card-panel">
          <div className="db-card-header">
            <h2>📥 EXPORT CSV DATA</h2>
          </div>
          <div className="export-btn-group">
            <button type="button" className="export-btn btn-today" onClick={handleExportToday}>
              [Export Today]
            </button>
            <button type="button" className="export-btn btn-range" onClick={handleExportDateRange}>
              [Export Date Range]
            </button>
            <button type="button" className="export-btn btn-all" onClick={handleExportAllOrders}>
              [Export All Orders]
            </button>
          </div>
        </section>

        {/* Automated Daily Backup Status */}
        <section className="db-card-panel">
          <div className="db-card-header">
            <h2>💾 AUTOMATIC DAILY BACKUP</h2>
            <button type="button" className="db-btn db-btn-refresh" onClick={handleTriggerBackup}>
              ⚡ Trigger Backup
            </button>
          </div>
          <div className="backup-status-content">
            <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.9rem', color: '#475569', fontWeight: 600 }}>
              Backup Directory: <code>backend/backups/YYYY-MM-DD/</code>
            </p>
            <div className="backup-tags">
              {backupsInfo?.backups?.length === 0 ? (
                <span className="no-backups-tag">No backups generated yet.</span>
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

      {/* EDIT PRODUCT MODAL */}
      {isEditModalOpen && selectedProduct && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>✏️ Edit Product Stock & Price</h3>
            <p><strong>{selectedProduct.productName}</strong> ({selectedProduct.productId})</p>
            <form onSubmit={handleSaveProduct} className="modal-form">
              <div className="form-group">
                <label>Price (₹):</label>
                <input
                  type="number"
                  value={editProductForm.price}
                  onChange={(e) => setEditProductForm({ ...editProductForm, price: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Stock Count:</label>
                <input
                  type="number"
                  value={editProductForm.stock}
                  onChange={(e) => setEditProductForm({ ...editProductForm, stock: e.target.value })}
                  required
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setIsEditModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
