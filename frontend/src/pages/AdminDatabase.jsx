import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { databaseService } from '../services/databaseService'
import { realtimeService } from '../services/realtimeService'
import { formatINR } from '../utils/currency'
import '../styles/AdminDatabase.css'

export default function AdminDatabase() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [meta, setMeta] = useState(null)
  const [isLive, setIsLive] = useState(false)
  const [data, setData] = useState({
    users: [],
    products: [],
    carts: [],
    wishlists: [],
    orders: [],
    payments: [],
    interactions: []
  })

  const [activeTab, setActiveTab] = useState('all') // 'all' | 'users' | 'products' | 'carts' | 'wishlists' | 'orders' | 'payments' | 'interactions'
  const [searchTerm, setSearchTerm] = useState('')

  const fetchDatabaseData = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true)
    setError(null)
    try {
      const res = await databaseService.getAll()
      if (res?.success) {
        setMeta(res.meta || null)
        setData(res.data || {})
      } else {
        setError(res?.message || 'Failed to load database records.')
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
    fetchDatabaseData()

    // 1. Subscribe to SSE connection status
    const unsubStatus = realtimeService.subscribeStatus((connected) => {
      setIsLive(connected)
    })

    // 2. Subscribe to database mutation events
    const refreshEvents = [
      'PRODUCT_CREATED', 'PRODUCT_UPDATED', 'PRODUCT_DELETED',
      'ORDER_CREATED', 'ORDER_UPDATED',
      'CART_UPDATED', 'WISHLIST_UPDATED',
      'PAYMENT_UPDATED', 'USER_CREATED', 'USER_UPDATED', 'INTERACTION_CREATED'
    ]

    const unsubs = refreshEvents.map(evt =>
      realtimeService.subscribe(evt, () => {
        fetchDatabaseData(true)
      })
    )

    // 3. Fallback polling every 5s if SSE is disconnected
    const pollingInterval = setInterval(() => {
      if (!realtimeService.isConnected) {
        fetchDatabaseData(true)
      }
    }, 5000)

    return () => {
      unsubStatus()
      unsubs.forEach(unsub => unsub())
      clearInterval(pollingInterval)
    }
  }, [fetchDatabaseData])

  // Search filtering logic
  const filterList = (list = [], fields = []) => {
    if (!searchTerm.trim()) return list
    const q = searchTerm.toLowerCase()
    return list.filter(item => {
      return fields.some(f => {
        const val = item[f]
        if (val === undefined || val === null) return false
        return String(val).toLowerCase().includes(q)
      })
    })
  }

  const filteredUsers = filterList(data.users, ['userId', 'name', 'email', 'phone', 'role', 'address'])
  const filteredProducts = filterList(data.products, ['productId', 'productName', 'category', 'price'])
  const filteredCarts = filterList(data.carts, ['userId', 'productId', 'productName', 'size'])
  const filteredWishlists = filterList(data.wishlists, ['userId', 'productId'])
  const filteredOrders = filterList(data.orders, ['orderId', 'userId', 'items', 'paymentStatus', 'orderStatus'])
  const filteredPayments = filterList(data.payments, ['transactionId', 'orderId', 'userId', 'paymentMethod', 'status'])
  const filteredInteractions = filterList(data.interactions, ['interactionId', 'userId', 'productId', 'interactionType'])

  return (
    <div className="db-page-container">
      {/* Top Banner Header */}
      <section className="db-header-card">
        <div className="db-header-top">
          <div className="db-title-wrap">
            <h1>
              🗄️ Backend Database Inspection
              <span className={`db-live-indicator ${isLive ? 'live' : 'disconnected'}`}>
                {isLive ? '🟢 LIVE' : '🔴 DISCONNECTED'}
              </span>
            </h1>
            <p>Live, real-time inspection of active database tables served via backend Express APIs.</p>
          </div>
          <div className="db-header-actions">
            <button
              type="button"
              className="db-btn db-btn-refresh"
              onClick={() => fetchDatabaseData(false)}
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

        <div className="db-meta-grid">
          <div className="db-meta-item">
            <span className="db-meta-label">Active Database Engine</span>
            <span className="db-meta-value">{meta?.databaseType || 'Local Persistent JSON Storage'}</span>
          </div>
          <div className="db-meta-item">
            <span className="db-meta-label">Storage Location</span>
            <span className="db-meta-value">{meta?.databaseLocation || 'backend/data/'}</span>
          </div>
          <div className="db-meta-item">
            <span className="db-meta-label">Live Database Sync</span>
            <span className="db-meta-value">
              <span className={`db-badge-success ${isLive ? '' : 'disconnected'}`}>
                {isLive ? 'Live Database Sync: Connected' : 'Disconnected (5s Fallback Polling)'}
              </span>
            </span>
          </div>
          <div className="db-meta-item">
            <span className="db-meta-label">Total Tables Active</span>
            <span className="db-meta-value">7 Core Tables</span>
          </div>
        </div>
      </section>

      {/* Error Alert */}
      {error && (
        <div className="db-error-banner">
          ⚠️ <strong>Access Warning:</strong> {error}
        </div>
      )}

      {/* Toolbar & Filter */}
      <div className="db-toolbar">
        <div className="db-search-box">
          <span className="db-search-icon">🔍</span>
          <input
            type="text"
            className="db-search-input"
            placeholder="Search records by ID, name, status..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div style={{ color: '#475569', fontSize: '0.875rem', fontWeight: 600 }}>
          Connected to API: http://localhost:5000/api
        </div>
      </div>

      {/* Tab Navigation */}
      <nav className="db-tab-bar">
        <button
          type="button"
          className={`db-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          🌐 View All Tables
        </button>
        <button
          type="button"
          className={`db-tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          👤 USERS <span className="db-count-tag">{filteredUsers.length}</span>
        </button>
        <button
          type="button"
          className={`db-tab-btn ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          📦 PRODUCTS <span className="db-count-tag">{filteredProducts.length}</span>
        </button>
        <button
          type="button"
          className={`db-tab-btn ${activeTab === 'carts' ? 'active' : ''}`}
          onClick={() => setActiveTab('carts')}
        >
          🛒 CARTS <span className="db-count-tag">{filteredCarts.length}</span>
        </button>
        <button
          type="button"
          className={`db-tab-btn ${activeTab === 'wishlists' ? 'active' : ''}`}
          onClick={() => setActiveTab('wishlists')}
        >
          ❤️ WISHLISTS <span className="db-count-tag">{filteredWishlists.length}</span>
        </button>
        <button
          type="button"
          className={`db-tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          📜 ORDERS <span className="db-count-tag">{filteredOrders.length}</span>
        </button>
        <button
          type="button"
          className={`db-tab-btn ${activeTab === 'payments' ? 'active' : ''}`}
          onClick={() => setActiveTab('payments')}
        >
          💳 PAYMENT TRANSACTIONS <span className="db-count-tag">{filteredPayments.length}</span>
        </button>
        <button
          type="button"
          className={`db-tab-btn ${activeTab === 'interactions' ? 'active' : ''}`}
          onClick={() => setActiveTab('interactions')}
        >
          ⚡ PRODUCT INTERACTIONS <span className="db-count-tag">{filteredInteractions.length}</span>
        </button>
      </nav>

      {/* Loading Skeleton */}
      {loading ? (
        <div className="db-state-container">
          <div className="db-loading-spinner"></div>
          <p>Retrieving database records directly from backend API endpoints...</p>
        </div>
      ) : (
        <>
          {/* TABLE 1: USERS */}
          {(activeTab === 'all' || activeTab === 'users') && (
            <section className="db-table-section">
              <div className="db-section-header">
                <h2 className="db-section-title">
                  👤 1. USERS TABLE
                </h2>
                <span className="db-count-tag">{filteredUsers.length} Records</span>
              </div>
              <div className="db-table-responsive">
                <table className="db-data-table">
                  <thead>
                    <tr>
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
                    {filteredUsers.length === 0 ? (
                      <tr><td colSpan="7" style={{ textAlign: 'center', color: '#94a3b8' }}>No user records found</td></tr>
                    ) : (
                      filteredUsers.map((u) => (
                        <tr key={u.userId}>
                          <td><span className="db-code-cell">{u.userId}</span></td>
                          <td><strong>{u.name}</strong></td>
                          <td>{u.email}</td>
                          <td>{u.phone}</td>
                          <td>
                            <span className={`db-status-badge ${u.role === 'admin' ? 'admin' : 'user'}`}>
                              {u.role}
                            </span>
                          </td>
                          <td style={{ maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.address}</td>
                          <td>{new Date(u.createdAt).toLocaleString()}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* TABLE 2: PRODUCTS */}
          {(activeTab === 'all' || activeTab === 'products') && (
            <section className="db-table-section">
              <div className="db-section-header">
                <h2 className="db-section-title">
                  📦 2. PRODUCTS TABLE
                </h2>
                <span className="db-count-tag">{filteredProducts.length} Records</span>
              </div>
              <div className="db-table-responsive">
                <table className="db-data-table">
                  <thead>
                    <tr>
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
                    {filteredProducts.length === 0 ? (
                      <tr><td colSpan="10" style={{ textAlign: 'center', color: '#94a3b8' }}>No product records found</td></tr>
                    ) : (
                      filteredProducts.map((p) => (
                        <tr key={p.productId}>
                          <td><span className="db-code-cell">{p.productId}</span></td>
                          <td><strong>{p.productName}</strong></td>
                          <td>{p.category}</td>
                          <td style={{ color: '#16a34a', fontWeight: 700 }}>{formatINR(p.price)}</td>
                          <td style={{ textDecoration: 'line-through', color: '#94a3b8' }}>{formatINR(p.mrp)}</td>
                          <td>{p.discount}% OFF</td>
                          <td>{p.stock} units</td>
                          <td>
                            <span className={`db-status-badge ${p.availability === 'In Stock' ? 'success' : 'pending'}`}>
                              {p.availability}
                            </span>
                          </td>
                          <td>⭐ {p.rating}</td>
                          <td>{new Date(p.updatedAt).toLocaleString()}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* TABLE 3: CARTS */}
          {(activeTab === 'all' || activeTab === 'carts') && (
            <section className="db-table-section">
              <div className="db-section-header">
                <h2 className="db-section-title">
                  🛒 3. CARTS TABLE
                </h2>
                <span className="db-count-tag">{filteredCarts.length} Records</span>
              </div>
              <div className="db-table-responsive">
                <table className="db-data-table">
                  <thead>
                    <tr>
                      <th>User ID</th>
                      <th>Product ID</th>
                      <th>Quantity</th>
                      <th>Size</th>
                      <th>Updated At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCarts.length === 0 ? (
                      <tr><td colSpan="5" style={{ textAlign: 'center', color: '#94a3b8' }}>No cart items currently stored</td></tr>
                    ) : (
                      filteredCarts.map((c, i) => (
                        <tr key={`${c.userId}-${c.productId}-${i}`}>
                          <td><span className="db-code-cell">{c.userId}</span></td>
                          <td><span className="db-code-cell">{c.productId}</span> ({c.productName})</td>
                          <td><strong>x{c.quantity}</strong></td>
                          <td>{c.size}</td>
                          <td>{new Date(c.updatedAt).toLocaleString()}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* TABLE 4: WISHLISTS */}
          {(activeTab === 'all' || activeTab === 'wishlists') && (
            <section className="db-table-section">
              <div className="db-section-header">
                <h2 className="db-section-title">
                  ❤️ 4. WISHLISTS TABLE
                </h2>
                <span className="db-count-tag">{filteredWishlists.length} Records</span>
              </div>
              <div className="db-table-responsive">
                <table className="db-data-table">
                  <thead>
                    <tr>
                      <th>User ID</th>
                      <th>Product ID</th>
                      <th>Added At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredWishlists.length === 0 ? (
                      <tr><td colSpan="3" style={{ textAlign: 'center', color: '#94a3b8' }}>No wishlist entries stored</td></tr>
                    ) : (
                      filteredWishlists.map((w, i) => (
                        <tr key={`${w.userId}-${w.productId}-${i}`}>
                          <td><span className="db-code-cell">{w.userId}</span></td>
                          <td><span className="db-code-cell">{w.productId}</span></td>
                          <td>{new Date(w.addedAt).toLocaleString()}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* TABLE 5: ORDERS */}
          {(activeTab === 'all' || activeTab === 'orders') && (
            <section className="db-table-section">
              <div className="db-section-header">
                <h2 className="db-section-title">
                  📜 5. ORDERS TABLE
                </h2>
                <span className="db-count-tag">{filteredOrders.length} Records</span>
              </div>
              <div className="db-table-responsive">
                <table className="db-data-table">
                  <thead>
                    <tr>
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
                    {filteredOrders.length === 0 ? (
                      <tr><td colSpan="9" style={{ textAlign: 'center', color: '#94a3b8' }}>No order records stored</td></tr>
                    ) : (
                      filteredOrders.map((o) => (
                        <tr key={o.orderId}>
                          <td><span className="db-code-cell">{o.orderId}</span></td>
                          <td><span className="db-code-cell">{o.userId}</span></td>
                          <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{o.items}</td>
                          <td>{formatINR(o.subtotal)}</td>
                          <td>{formatINR(o.shipping)}</td>
                          <td><strong>{formatINR(o.total)}</strong></td>
                          <td>
                            <span className={`db-status-badge ${o.paymentStatus === 'Paid' ? 'success' : 'pending'}`}>
                              {o.paymentStatus}
                            </span>
                          </td>
                          <td>
                            <span className="db-status-badge user">
                              {o.orderStatus}
                            </span>
                          </td>
                          <td>{new Date(o.createdAt).toLocaleString()}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* TABLE 6: PAYMENT TRANSACTIONS */}
          {(activeTab === 'all' || activeTab === 'payments') && (
            <section className="db-table-section">
              <div className="db-section-header">
                <h2 className="db-section-title">
                  💳 6. PAYMENT TRANSACTIONS TABLE
                </h2>
                <span className="db-count-tag">{filteredPayments.length} Records</span>
              </div>
              <div className="db-table-responsive">
                <table className="db-data-table">
                  <thead>
                    <tr>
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
                    {filteredPayments.length === 0 ? (
                      <tr><td colSpan="8" style={{ textAlign: 'center', color: '#94a3b8' }}>No payment records stored</td></tr>
                    ) : (
                      filteredPayments.map((p) => (
                        <tr key={p.transactionId}>
                          <td><span className="db-code-cell">{p.transactionId}</span></td>
                          <td><span className="db-code-cell">{p.orderId}</span></td>
                          <td><span className="db-code-cell">{p.userId}</span></td>
                          <td><strong>{formatINR(p.amount)}</strong></td>
                          <td>{p.paymentMethod}</td>
                          <td>
                            <span className={`db-status-badge ${p.status === 'SUCCEEDED' ? 'success' : 'pending'}`}>
                              {p.status}
                            </span>
                          </td>
                          <td>{p.verified ? '✅ Verified' : '⏳ Pending'}</td>
                          <td>{new Date(p.createdAt).toLocaleString()}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* TABLE 7: PRODUCT INTERACTIONS */}
          {(activeTab === 'all' || activeTab === 'interactions') && (
            <section className="db-table-section">
              <div className="db-section-header">
                <h2 className="db-section-title">
                  ⚡ 7. PRODUCT INTERACTIONS TABLE
                </h2>
                <span className="db-count-tag">{filteredInteractions.length} Records</span>
              </div>
              <div className="db-table-responsive">
                <table className="db-data-table">
                  <thead>
                    <tr>
                      <th>Interaction ID</th>
                      <th>User ID</th>
                      <th>Product ID</th>
                      <th>Interaction Type</th>
                      <th>Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInteractions.length === 0 ? (
                      <tr><td colSpan="5" style={{ textAlign: 'center', color: '#94a3b8' }}>No interaction logs recorded</td></tr>
                    ) : (
                      filteredInteractions.map((i) => (
                        <tr key={i.interactionId}>
                          <td><span className="db-code-cell">{i.interactionId}</span></td>
                          <td><span className="db-code-cell">{i.userId}</span></td>
                          <td><span className="db-code-cell">{i.productId}</span></td>
                          <td>
                            <span className="db-status-badge user">
                              {i.interactionType}
                            </span>
                          </td>
                          <td>{new Date(i.timestamp).toLocaleString()}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
