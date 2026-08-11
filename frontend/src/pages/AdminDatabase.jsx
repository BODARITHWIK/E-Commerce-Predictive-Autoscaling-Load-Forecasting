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
  const [days, setDays] = useState([])
  const [isLive, setIsLive] = useState(false)
  const [filterMode, setFilterMode] = useState('ALL') // 'TODAY' | 'YESTERDAY' | '7DAYS' | '30DAYS' | 'THIS_MONTH' | 'ALL'
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedDays, setExpandedDays] = useState({}) // { '2026-08-11': true }
  const [activeTablePerDay, setActiveTablePerDay] = useState({}) // { '2026-08-11': 'orders' }

  const fetchDailyData = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true)
    setError(null)
    try {
      const res = await databaseService.getDaily()
      if (res?.success) {
        const fetchedDays = res.days || []
        setDays(fetchedDays)
        
        // Auto-expand the most recent day if no days expanded yet
        setExpandedDays(prev => {
          if (Object.keys(prev).length === 0 && fetchedDays.length > 0) {
            return { [fetchedDays[0].date]: true }
          }
          return prev
        })
      } else {
        setError(res?.message || 'Failed to load day-wise database metrics.')
      }
    } catch (err) {
      if (err.response?.status === 403) {
        setError('403 Forbidden: You do not have admin permissions to view backend database records.')
      } else if (err.response?.status === 401) {
        setError('401 Unauthorized: Authentication token required.')
      } else {
        setError(err.message || 'Error connecting to backend database API.')
      }
    } finally {
      if (!isSilent) setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDailyData()

    const unsubStatus = realtimeService.subscribeStatus((connected) => {
      setIsLive(connected)
    })

    const refreshEvents = [
      'PRODUCT_CREATED', 'PRODUCT_UPDATED', 'PRODUCT_DELETED',
      'ORDER_CREATED', 'ORDER_UPDATED',
      'CART_UPDATED', 'WISHLIST_UPDATED',
      'PAYMENT_UPDATED', 'USER_CREATED', 'USER_UPDATED', 'INTERACTION_CREATED'
    ]

    const unsubs = refreshEvents.map(evt =>
      realtimeService.subscribe(evt, () => {
        fetchDailyData(true)
      })
    )

    const pollingInterval = setInterval(() => {
      if (!realtimeService.isConnected) {
        fetchDailyData(true)
      }
    }, 5000)

    return () => {
      unsubStatus()
      unsubs.forEach(unsub => unsub())
      clearInterval(pollingInterval)
    }
  }, [fetchDailyData])

  const toggleDayExpanded = (dateKey) => {
    setExpandedDays(prev => ({
      ...prev,
      [dateKey]: !prev[dateKey]
    }))
  }

  const setDayActiveTable = (dateKey, tableName) => {
    setActiveTablePerDay(prev => ({
      ...prev,
      [dateKey]: tableName
    }))
  }

  // Filter Days by Selected Time Range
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

      if (filterMode === 'TODAY') {
        return d.date === todayStr
      }
      if (filterMode === 'YESTERDAY') {
        return d.date === yesterdayStr
      }
      if (filterMode === '7DAYS') {
        return dayDate >= sevenDaysAgo && dayDate <= today
      }
      if (filterMode === '30DAYS') {
        return dayDate >= thirtyDaysAgo && dayDate <= today
      }
      if (filterMode === 'THIS_MONTH') {
        return dayDate.getFullYear() === currentYear && dayDate.getMonth() === currentMonth
      }
      if (filterMode === '1YEAR') {
        return dayDate >= oneYearAgo && dayDate <= today
      }
      return true // 'ALL'
    })
  }, [days, filterMode])

  // Search filtering within day records
  const searchMatch = (str) => {
    if (!searchTerm.trim()) return true
    if (!str) return false
    return String(str).toLowerCase().includes(searchTerm.toLowerCase().trim())
  }

  const filterRecords = (records = [], fields = []) => {
    if (!searchTerm.trim()) return records
    return records.filter(item => fields.some(f => searchMatch(item[f])))
  }

  // Overall database totals across all days
  const grandTotals = useMemo(() => {
    return days.reduce((acc, d) => {
      acc.users += d.users || 0
      acc.orders += d.orders || 0
      acc.payments += d.payments || 0
      acc.revenue += d.revenue || 0
      acc.products += d.productsUpdated || 0
      acc.carts += d.cartActivity || 0
      acc.wishlists += d.wishlistActivity || 0
      acc.interactions += d.interactions || 0
      return acc
    }, { users: 0, orders: 0, payments: 0, revenue: 0, products: 0, carts: 0, wishlists: 0, interactions: 0 })
  }, [days])

  return (
    <div className="db-page-container">
      {/* Top Banner Header */}
      <section className="db-header-card">
        <div className="db-header-top">
          <div className="db-title-wrap">
            <h1>
              📅 Day-Wise Database Inspection
              <span className={`db-live-indicator ${isLive ? 'live' : 'disconnected'}`}>
                {isLive ? '🟢 LIVE' : '🔴 DISCONNECTED'}
              </span>
            </h1>
            <p>Real-time calendar breakdown of all database records, activity counters, and order revenue grouped by date.</p>
          </div>
          <div className="db-header-actions">
            <button
              type="button"
              className="db-btn db-btn-refresh"
              onClick={() => fetchDailyData(false)}
              disabled={loading}
            >
              🔄 Refresh Data
            </button>
            <button
              type="button"
              className="db-btn db-btn-back"
              onClick={() => navigate('/admin')}
            >
              ⬅️ Admin Suite
            </button>
          </div>
        </div>

        {/* Global Lifetime Metrics Grid */}
        <div className="db-meta-grid">
          <div className="db-meta-item">
            <span className="db-meta-label">Total Days Tracked</span>
            <span className="db-meta-value">{days.length} Days</span>
          </div>
          <div className="db-meta-item">
            <span className="db-meta-label">Total Lifetime Revenue</span>
            <span className="db-meta-value" style={{ color: '#10b981', fontWeight: 800 }}>
              {formatINR(grandTotals.revenue)}
            </span>
          </div>
          <div className="db-meta-item">
            <span className="db-meta-label">Total Orders</span>
            <span className="db-meta-value">{grandTotals.orders}</span>
          </div>
          <div className="db-meta-item">
            <span className="db-meta-label">Total Users</span>
            <span className="db-meta-value">{grandTotals.users}</span>
          </div>
        </div>
      </section>

      {/* Date Filter & Search Controls */}
      <div className="db-controls-bar">
        <div className="db-filter-tabs">
          <button
            type="button"
            className={`db-filter-btn ${filterMode === 'ALL' ? 'active' : ''}`}
            onClick={() => setFilterMode('ALL')}
          >
            ALL DAYS ({days.length})
          </button>
          <button
            type="button"
            className={`db-filter-btn ${filterMode === 'TODAY' ? 'active' : ''}`}
            onClick={() => setFilterMode('TODAY')}
          >
            TODAY
          </button>
          <button
            type="button"
            className={`db-filter-btn ${filterMode === 'YESTERDAY' ? 'active' : ''}`}
            onClick={() => setFilterMode('YESTERDAY')}
          >
            YESTERDAY
          </button>
          <button
            type="button"
            className={`db-filter-btn ${filterMode === '7DAYS' ? 'active' : ''}`}
            onClick={() => setFilterMode('7DAYS')}
          >
            LAST 7 DAYS
          </button>
          <button
            type="button"
            className={`db-filter-btn ${filterMode === '30DAYS' ? 'active' : ''}`}
            onClick={() => setFilterMode('30DAYS')}
          >
            LAST 30 DAYS
          </button>
          <button
            type="button"
            className={`db-filter-btn ${filterMode === 'THIS_MONTH' ? 'active' : ''}`}
            onClick={() => setFilterMode('THIS_MONTH')}
          >
            THIS MONTH
          </button>
          <button
            type="button"
            className={`db-filter-btn ${filterMode === '1YEAR' ? 'active' : ''}`}
            onClick={() => setFilterMode('1YEAR')}
          >
            LAST 1 YEAR
          </button>
        </div>

        <div className="db-search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search records by ID, name, email, order, or status..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button type="button" className="clear-search" onClick={() => setSearchTerm('')}>✕</button>
          )}
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="db-error-banner">
          ⚠️ {error}
        </div>
      )}

      {/* Main Day-Wise Content */}
      {loading ? (
        <div className="db-loading-state">
          <div className="spinner"></div>
          <p>Loading real-time day-wise database records...</p>
        </div>
      ) : filteredDays.length === 0 ? (
        <div className="db-empty-state">
          <h3>No records found for the selected filter option.</h3>
          <p>Try switching to "ALL DAYS" or clearing search filters.</p>
        </div>
      ) : (
        <div className="db-days-accordion">
          {filteredDays.map((day) => {
            const isExpanded = Boolean(expandedDays[day.date])
            const activeTable = activeTablePerDay[day.date] || 'orders'

            const usersFiltered = filterRecords(day.userRecords, ['userId', 'name', 'email', 'phone', 'role'])
            const productsFiltered = filterRecords(day.productRecords, ['productId', 'productName', 'category'])
            const cartsFiltered = filterRecords(day.cartRecords, ['userId', 'productId', 'productName'])
            const wishlistsFiltered = filterRecords(day.wishlistRecords, ['userId', 'productId'])
            const ordersFiltered = filterRecords(day.orderRecords, ['orderId', 'userId', 'items', 'orderStatus', 'paymentStatus'])
            const paymentsFiltered = filterRecords(day.paymentRecords, ['transactionId', 'orderId', 'userId', 'paymentMethod'])
            const interactionsFiltered = filterRecords(day.interactionRecords, ['interactionId', 'userId', 'productId', 'interactionType'])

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

                  {/* Summary Metric Pills for the Day */}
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
                    <div className="metric-pill pill-products">
                      <span className="pill-label">Products</span>
                      <span className="pill-val">{day.productsUpdated}</span>
                    </div>
                    <div className="metric-pill pill-interactions">
                      <span className="pill-label">Interactions</span>
                      <span className="pill-val">{day.interactions}</span>
                    </div>
                  </div>
                </div>

                {/* Day Content Body (When Expanded) */}
                {isExpanded && (
                  <div className="db-day-body">
                    {/* Secondary Navigation Tabs for the 7 Database Tables on this Date */}
                    <div className="db-day-table-tabs">
                      <button
                        type="button"
                        className={`table-tab-btn ${activeTable === 'orders' ? 'active' : ''}`}
                        onClick={() => setDayActiveTable(day.date, 'orders')}
                      >
                        📦 ORDERS ({ordersFiltered.length})
                      </button>
                      <button
                        type="button"
                        className={`table-tab-btn ${activeTable === 'payments' ? 'active' : ''}`}
                        onClick={() => setDayActiveTable(day.date, 'payments')}
                      >
                        💳 PAYMENTS ({paymentsFiltered.length})
                      </button>
                      <button
                        type="button"
                        className={`table-tab-btn ${activeTable === 'users' ? 'active' : ''}`}
                        onClick={() => setDayActiveTable(day.date, 'users')}
                      >
                        👤 USERS ({usersFiltered.length})
                      </button>
                      <button
                        type="button"
                        className={`table-tab-btn ${activeTable === 'products' ? 'active' : ''}`}
                        onClick={() => setDayActiveTable(day.date, 'products')}
                      >
                        🏷️ PRODUCTS ({productsFiltered.length})
                      </button>
                      <button
                        type="button"
                        className={`table-tab-btn ${activeTable === 'carts' ? 'active' : ''}`}
                        onClick={() => setDayActiveTable(day.date, 'carts')}
                      >
                        🛒 CARTS ({cartsFiltered.length})
                      </button>
                      <button
                        type="button"
                        className={`table-tab-btn ${activeTable === 'wishlists' ? 'active' : ''}`}
                        onClick={() => setDayActiveTable(day.date, 'wishlists')}
                      >
                        ❤️ WISHLISTS ({wishlistsFiltered.length})
                      </button>
                      <button
                        type="button"
                        className={`table-tab-btn ${activeTable === 'interactions' ? 'active' : ''}`}
                        onClick={() => setDayActiveTable(day.date, 'interactions')}
                      >
                        👁️ INTERACTIONS ({interactionsFiltered.length})
                      </button>
                    </div>

                    {/* Table 1: ORDERS */}
                    {activeTable === 'orders' && (
                      <div className="table-responsive-wrapper">
                        {ordersFiltered.length === 0 ? (
                          <div className="no-table-data">No orders recorded for {day.formattedDate}.</div>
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
                              {ordersFiltered.map(o => (
                                <tr key={o.orderId}>
                                  <td><span className="tag-date">{day.date}</span></td>
                                  <td><strong>{o.orderId}</strong></td>
                                  <td>{o.userId}</td>
                                  <td style={{ maxWidth: '240px', fontSize: '0.85rem' }}>{o.items}</td>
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

                    {/* Table 2: PAYMENTS */}
                    {activeTable === 'payments' && (
                      <div className="table-responsive-wrapper">
                        {paymentsFiltered.length === 0 ? (
                          <div className="no-table-data">No payments recorded for {day.formattedDate}.</div>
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
                              {paymentsFiltered.map(p => (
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

                    {/* Table 3: USERS */}
                    {activeTable === 'users' && (
                      <div className="table-responsive-wrapper">
                        {usersFiltered.length === 0 ? (
                          <div className="no-table-data">No new users registered on {day.formattedDate}.</div>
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
                              {usersFiltered.map(u => (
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

                    {/* Table 4: PRODUCTS */}
                    {activeTable === 'products' && (
                      <div className="table-responsive-wrapper">
                        {productsFiltered.length === 0 ? (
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
                                <th>MRP</th>
                                <th>Discount</th>
                                <th>Stock</th>
                                <th>Availability</th>
                                <th>Rating</th>
                                <th>Updated At</th>
                              </tr>
                            </thead>
                            <tbody>
                              {productsFiltered.map(p => (
                                <tr key={p.productId}>
                                  <td><span className="tag-date">{day.date}</span></td>
                                  <td><strong>{p.productId}</strong></td>
                                  <td>{p.productName}</td>
                                  <td>{p.category}</td>
                                  <td><strong>{formatINR(p.price)}</strong></td>
                                  <td>{formatINR(p.mrp)}</td>
                                  <td>{p.discount}%</td>
                                  <td>{p.stock}</td>
                                  <td><span className="badge-status status-success">{p.availability}</span></td>
                                  <td>⭐ {p.rating}</td>
                                  <td>{new Date(p.updatedAt).toLocaleTimeString()}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}
                      </div>
                    )}

                    {/* Table 5: CARTS */}
                    {activeTable === 'carts' && (
                      <div className="table-responsive-wrapper">
                        {cartsFiltered.length === 0 ? (
                          <div className="no-table-data">No cart activity recorded for {day.formattedDate}.</div>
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
                              {cartsFiltered.map((c, idx) => (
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

                    {/* Table 6: WISHLISTS */}
                    {activeTable === 'wishlists' && (
                      <div className="table-responsive-wrapper">
                        {wishlistsFiltered.length === 0 ? (
                          <div className="no-table-data">No wishlist activity recorded for {day.formattedDate}.</div>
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
                              {wishlistsFiltered.map((w, idx) => (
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

                    {/* Table 7: PRODUCT INTERACTIONS */}
                    {activeTable === 'interactions' && (
                      <div className="table-responsive-wrapper">
                        {interactionsFiltered.length === 0 ? (
                          <div className="no-table-data">No product interactions on {day.formattedDate}.</div>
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
                              {interactionsFiltered.map(i => (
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
    </div>
  )
}
