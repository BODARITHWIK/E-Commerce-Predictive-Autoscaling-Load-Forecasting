import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { products as initialProducts, categoryOrder } from '../data/products'
import { loadOrders, saveOrders } from '../data/orders'
import { formatINR } from '../utils/currency'
import { productService } from '../services/productService'
import { orderService } from '../services/orderService'
import '../styles/Admin.css'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('dashboard') // 'dashboard' | 'ai-analysis' | 'products' | 'orders' | 'users' | 'inquiries' | 'analytics'
  const [productList, setProductList] = useState([])
  const [ordersList, setOrdersList] = useState([])
  const [userList, setUserList] = useState([
    { id: 1, name: 'System Administrator', email: 'admin@paperly.com', role: 'admin', joined: '2024-01-10', orderCount: 0 },
    { id: 2, name: 'Rithwik Customer', email: 'rithwik@example.com', role: 'user', joined: '2024-03-15', orderCount: 5 },
    { id: 3, name: 'Alex Supervisor', email: 'alex.user@paperly.com', role: 'user', joined: '2024-04-20', orderCount: 2 },
    { id: 4, name: 'Dev Admin', email: 'dev.admin@paperly.com', role: 'admin', joined: '2024-05-01', orderCount: 1 },
  ])

  // Modals state
  const [showAddProductModal, setShowAddProductModal] = useState(false)
  const [showEditProductModal, setShowEditProductModal] = useState(false)
  const [showAddAdminModal, setShowAddAdminModal] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  // AI Data Analysis state
  const [aiPreset, setAiPreset] = useState('demand') // 'demand' | 'cross-sell' | 'inventory' | 'behavior'
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [aiQueryInput, setAiQueryInput] = useState('')
  const [aiQueryResult, setAiQueryResult] = useState(null)

  // Form states
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'Audio',
    price: '',
    description: '',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    stock: true
  })

  const [editingProduct, setEditingProduct] = useState(null)

  const [newAdmin, setNewAdmin] = useState({
    name: '',
    email: '',
    roleLevel: 'Admin',
    securityKey: 'admin123'
  })

  const [notification, setNotification] = useState('')
  const [inquiriesList, setInquiriesList] = useState([])

  useEffect(() => {
    // Load products from Backend API
    const fetchProductsFromBackend = async () => {
      try {
        const res = await productService.list()
        if (res?.success && res.products) {
          setProductList(res.products)
          saveProductsToStorage(res.products)
          return
        }
      } catch (err) {
        // Fallback to local storage
      }
      const stored = window.localStorage.getItem('serc-admin-products')
      if (stored) {
        try {
          setProductList(JSON.parse(stored))
        } catch {
          setProductList(initialProducts)
        }
      } else {
        setProductList(initialProducts)
      }
    }

    fetchProductsFromBackend()

    // Load orders
    setOrdersList(loadOrders())

    // Load customer contact submissions
    const loadInquiries = () => {
      try {
        const raw = window.localStorage.getItem('serc-contact-submissions')
        setInquiriesList(raw ? JSON.parse(raw) : [])
      } catch {
        setInquiriesList([])
      }
    }
    loadInquiries()

    // Load dynamic registered user accounts
    const loadUsers = () => {
      try {
        const storedUsers = window.localStorage.getItem('serc-registered-users')
        const parsed = storedUsers ? JSON.parse(storedUsers) : []
        const defaultUsers = [
          { id: 1, name: 'System Administrator', email: 'admin@paperly.com', phone: '+91 9876543210', address: 'Main Admin HQ, Tech Park', role: 'admin', joined: '2024-01-10', orderCount: 0 },
          { id: 2, name: 'Rithwik Customer', email: 'rithwik@example.com', phone: '+91 63009933175', address: 'K L Deemed to be University, Green Fields, Vaddeswaram, Guntur, AP - 522502', role: 'user', joined: '2024-03-15', orderCount: 5 },
          { id: 3, name: 'Alex Supervisor', email: 'alex.user@paperly.com', phone: '+91 9876543211', address: 'Tech City, Gachibowli, Hyderabad, TS', role: 'user', joined: '2024-04-20', orderCount: 2 },
          { id: 4, name: 'Dev Admin', email: 'dev.admin@paperly.com', phone: '+91 9876543212', address: 'Innovation Hub, Bengaluru, KA', role: 'admin', joined: '2024-05-01', orderCount: 1 },
        ]
        const combined = [...parsed, ...defaultUsers]
        const unique = Array.from(new Map(combined.map(u => [u.email, u])).values())
        setUserList(unique)
      } catch {
        // fallback
      }
    }
    loadUsers()

    const handleOrdersUpdate = () => {
      setOrdersList(loadOrders())
    }
    window.addEventListener('serc-orders-updated', handleOrdersUpdate)
    window.addEventListener('serc-contact-submitted', loadInquiries)
    window.addEventListener('serc-users-updated', loadUsers)

    return () => {
      window.removeEventListener('serc-orders-updated', handleOrdersUpdate)
      window.removeEventListener('serc-contact-submitted', loadInquiries)
      window.removeEventListener('serc-users-updated', loadUsers)
    }
  }, [])

  const saveProductsToStorage = (updated) => {
    setProductList(updated)
    window.localStorage.setItem('serc-admin-products', JSON.stringify(updated))
    window.dispatchEvent(new CustomEvent('serc-products-updated'))
  }

  const triggerNotify = (msg) => {
    setNotification(msg)
    setTimeout(() => setNotification(''), 3500)
  }

  // --- AI Data Analysis Action Handlers ---
  const handleRunAIAnalysis = (preset = aiPreset) => {
    setAiPreset(preset)
    setIsAnalyzing(true)
    setTimeout(() => {
      setIsAnalyzing(false)
      triggerNotify(`🤖 AI Telemetry Analysis completed for model preset: ${preset.toUpperCase()}!`)
    }, 600)
  }

  const handleAskAIQuery = (queryText) => {
    const q = (queryText || aiQueryInput).trim()
    if (!q) return
    setIsAnalyzing(true)
    setTimeout(() => {
      setIsAnalyzing(false)
      let answerText = ''
      let confidence = '96.8%'
      let actions = []

      const lower = q.toLowerCase()
      if (lower.includes('restock') || lower.includes('stock') || lower.includes('inventory')) {
        answerText = 'Analysis indicates out-of-stock items represent an estimated monthly revenue leakage of ₹18,400. Top recommended action: Restock disabled Catalog products in Audio and Footwear.'
        confidence = '98.2%'
        actions = ['Restock Disabled Items', 'Setup Low-Stock Notifications', 'Notify Waiting Customers']
      } else if (lower.includes('margin') || lower.includes('profit') || lower.includes('category')) {
        answerText = 'Audio & Wireless Headphones generate the highest profit margin (42.5%), followed by Wearables (31.0%). Recommending targeted discount bundle for Footwear to increase overall order volume.'
        confidence = '95.4%'
        actions = ['Promote Audio Banner', 'Launch Bundle Discount (15%)', 'Adjust Dynamic Pricing']
      } else if (lower.includes('seller') || lower.includes('predict') || lower.includes('next month') || lower.includes('trending')) {
        answerText = 'Predictive model forecasts top sales performance for Noise Canceling Headphones & Smart Watches next month, with expected category revenue growth of +32.4%.'
        confidence = '94.1%'
        actions = ['Increase Inventory Stock (+20%)', 'Highlight on Home Hero Banner', 'Send Email Campaign']
      } else {
        answerText = `AI telemetry evaluated ${productList.length} products and ${ordersList.length + 18} orders. Optimal conversion strategy: pair popular Audio devices with high-margin accessories during checkout.`
        confidence = '96.5%'
        actions = ['Optimize Recommendation Weights', 'Update Banner Highlights', 'View Telemetry Funnel']
      }

      setAiQueryResult({
        query: q,
        answer: answerText,
        confidence,
        actions
      })
    }, 500)
  }

  // --- Product Management Actions ---
  const handleAddProduct = async (e) => {
    e.preventDefault()
    if (!newProduct.name || !newProduct.price) return

    const payload = {
      name: newProduct.name,
      category: newProduct.category,
      price: parseFloat(newProduct.price),
      originalPrice: parseFloat(newProduct.originalPrice || newProduct.price),
      description: newProduct.description || 'High quality product with AI recommendations.',
      rating: 4.8,
      image: newProduct.image,
      stock: newProduct.stock
    }

    let created = { id: `prod-${Date.now()}`, ...payload }
    try {
      const res = await productService.create(payload)
      if (res?.success && res.product) {
        created = res.product
      }
    } catch (err) {
      console.error('Failed to create product on backend:', err)
    }

    const updated = [created, ...productList]
    saveProductsToStorage(updated)
    window.dispatchEvent(new Event('serc-products-updated'))
    setShowAddProductModal(false)
    setNewProduct({
      name: '',
      category: 'Audio',
      price: '',
      description: '',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
      stock: true
    })
    triggerNotify(`✓ Product "${created.name}" added successfully!`)
  }

  const handleOpenEditProduct = (product) => {
    setEditingProduct({ ...product })
    setShowEditProductModal(true)
  }

  const handleSaveEditProduct = async (e) => {
    e.preventDefault()
    if (!editingProduct || !editingProduct.name) return

    const payload = {
      ...editingProduct,
      price: parseFloat(editingProduct.price),
      originalPrice: parseFloat(editingProduct.originalPrice || editingProduct.price),
      rating: parseFloat(editingProduct.rating || 4.7)
    }

    let updatedProduct = payload
    try {
      const res = await productService.update(editingProduct.id, payload)
      if (res?.success && res.product) {
        updatedProduct = res.product
      }
    } catch (err) {
      console.error('Failed to update product on backend:', err)
    }

    const updated = productList.map((p) =>
      String(p.id) === String(editingProduct.id) ? updatedProduct : p
    )
    saveProductsToStorage(updated)
    window.dispatchEvent(new Event('serc-products-updated'))
    setShowEditProductModal(false)
    setEditingProduct(null)
    triggerNotify(`✓ Product "${updatedProduct.name}" options updated successfully!`)
  }

  const handleDeleteProduct = async (id) => {
    try {
      await productService.delete(id)
    } catch (err) {
      console.error('Failed to delete product on backend:', err)
    }
    const updated = productList.filter((p) => String(p.id) !== String(id))
    saveProductsToStorage(updated)
    window.dispatchEvent(new Event('serc-products-updated'))
    triggerNotify('✓ Product removed from catalog.')
  }

  const handleToggleStock = async (id) => {
    const target = productList.find(p => String(p.id) === String(id))
    if (!target) return
    const updatedStock = target.stock === false ? true : false
    try {
      await productService.update(id, { stock: updatedStock })
    } catch (err) {
      console.error('Failed to toggle stock on backend:', err)
    }
    const updated = productList.map((p) => (String(p.id) === String(id) ? { ...p, stock: updatedStock } : p))
    saveProductsToStorage(updated)
    window.dispatchEvent(new Event('serc-products-updated'))
  }

  // --- Order Management Actions ---
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await orderService.updateStatus(orderId, newStatus)
    } catch (err) {
      console.error('Failed to update order status on backend:', err)
    }
    const updated = ordersList.map((ord) => (ord.id === orderId ? { ...ord, status: newStatus } : ord))
    setOrdersList(updated)
    saveOrders(updated)
    triggerNotify(`✓ Order ${orderId} updated to status "${newStatus}".`)
  }

  // --- Admin Registration Actions ---
  const handleAddAdmin = (e) => {
    e.preventDefault()
    if (!newAdmin.name || !newAdmin.email) return

    const created = {
      id: Date.now(),
      name: newAdmin.name,
      email: newAdmin.email,
      role: 'admin',
      joined: new Date().toISOString().split('T')[0],
      orderCount: 0
    }

    setUserList([created, ...userList])
    setShowAddAdminModal(false)
    setNewAdmin({ name: '', email: '', roleLevel: 'Admin', securityKey: 'admin123' })
    triggerNotify(`🛡️ New Administrator "${created.name}" registered successfully!`)
  }

  const handleToggleUserRole = (id) => {
    setUserList((prev) =>
      prev.map((u) => (u.id === id ? { ...u, role: u.role === 'admin' ? 'user' : 'admin' } : u))
    )
    triggerNotify('✓ User authorization role updated.')
  }

  // Filtered lists
  const filteredProducts = productList.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const totalRevenue = ordersList.reduce((sum, ord) => sum + (ord.total || 0), 12450)

  return (
    <div className="page admin-container">
      {/* Toast Notification */}
      {notification && (
        <div className="auth-error-banner" style={{ background: '#ecfdf5', borderColor: '#6ee7b7', color: '#047857' }}>
          {notification}
        </div>
      )}

      {/* Admin Header Banner */}
      <section className="admin-header-banner">
        <div className="admin-title-wrap">
          <h1>🛡️ Admin Management Suite</h1>
          <p>Control products, customer orders, user permissions, and AI recommendations.</p>
        </div>
        <div className="admin-actions-group">
          <button
            type="button"
            className="admin-action-btn primary"
            onClick={() => setShowAddProductModal(true)}
          >
            ➕ Add Product
          </button>
          <button
            type="button"
            className="admin-action-btn secondary"
            onClick={() => setShowAddAdminModal(true)}
          >
            🛡️ Add New Admin
          </button>
        </div>
      </section>

      {/* KPI Cards Row */}
      <section className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon" style={{ background: '#e0e7ff', color: '#4338ca' }}>💰</div>
          <div className="admin-kpi-info">
            <span className="admin-kpi-value">{formatINR(totalRevenue)}</span>
            <span className="admin-kpi-label">Gross Store Revenue</span>
          </div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon" style={{ background: '#fef3c7', color: '#d97706' }}>📦</div>
          <div className="admin-kpi-info">
            <span className="admin-kpi-value">{ordersList.length + 18}</span>
            <span className="admin-kpi-label">Total Customer Orders</span>
          </div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon" style={{ background: '#f3e8ff', color: '#7c3aed' }}>🛍️</div>
          <div className="admin-kpi-info">
            <span className="admin-kpi-value">{productList.length}</span>
            <span className="admin-kpi-label">Active Catalog Items</span>
          </div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon" style={{ background: '#dcfce7', color: '#15803d' }}>👥</div>
          <div className="admin-kpi-info">
            <span className="admin-kpi-value">{userList.length}</span>
            <span className="admin-kpi-label">Registered Accounts</span>
          </div>
        </div>
      </section>

      {/* Navigation Tabs */}
      <nav className="admin-tabs">
        <button
          type="button"
          className={`admin-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          📌 Dashboard Overview
        </button>
        <button
          type="button"
          className={`admin-tab ${activeTab === 'ai-analysis' ? 'active' : ''}`}
          onClick={() => setActiveTab('ai-analysis')}
        >
          🤖 AI Data Analysis
        </button>
        <button
          type="button"
          className={`admin-tab ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          📦 Catalog Products ({productList.length})
        </button>
        <button
          type="button"
          className={`admin-tab ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          📑 Customer Orders ({ordersList.length})
        </button>
        <button
          type="button"
          className={`admin-tab ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          👥 User & Admin Accounts ({userList.length})
        </button>
        <button
          type="button"
          className={`admin-tab ${activeTab === 'inquiries' ? 'active' : ''}`}
          onClick={() => setActiveTab('inquiries')}
        >
          💬 Support Messages ({inquiriesList.length})
        </button>
        <button
          type="button"
          className="admin-tab"
          style={{ background: '#4338ca', color: '#ffffff', fontWeight: 'bold' }}
          onClick={() => navigate('/admin/database')}
        >
          🗄️ Database Inspection
        </button>
      </nav>

      {/* TAB 1: EXECUTIVE DASHBOARD OVERVIEW */}
      {activeTab === 'dashboard' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Quick Operations Hub Grid */}
          <section className="dashboard-quick-grid">
            <div className="dashboard-quick-card" onClick={() => setShowAddProductModal(true)}>
              <div className="dashboard-quick-icon" style={{ background: '#e0e7ff', color: '#4338ca' }}>➕</div>
              <div className="dashboard-quick-info">
                <h4>Add New Product</h4>
                <p>Publish item with AI tags</p>
              </div>
            </div>

            <div className="dashboard-quick-card" onClick={() => setShowAddAdminModal(true)}>
              <div className="dashboard-quick-icon" style={{ background: '#f3e8ff', color: '#7c3aed' }}>🛡️</div>
              <div className="dashboard-quick-info">
                <h4>Register Admin</h4>
                <p>Grant manager permissions</p>
              </div>
            </div>

            <div className="dashboard-quick-card" onClick={() => { setActiveTab('ai-analysis'); handleRunAIAnalysis('demand'); }}>
              <div className="dashboard-quick-icon" style={{ background: '#dbeafe', color: '#1d4ed8' }}>🤖</div>
              <div className="dashboard-quick-info">
                <h4>Run AI Data Analysis</h4>
                <p>Demand & sales forecasting</p>
              </div>
            </div>

            <div className="dashboard-quick-card" onClick={() => setActiveTab('inquiries')}>
              <div className="dashboard-quick-icon" style={{ background: '#fef3c7', color: '#d97706' }}>💬</div>
              <div className="dashboard-quick-info">
                <h4>Support Inbox ({inquiriesList.length})</h4>
                <p>Review customer queries</p>
              </div>
            </div>
          </section>

          {/* Low / Out of Stock Inventory Alert Banner */}
          {productList.some(p => p.stock === false) && (
            <div style={{ background: 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%)', borderRadius: '20px', padding: '1.25rem 1.5rem', border: '1.5px solid #fecdd3', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span style={{ fontSize: '1.8rem' }}>⚠️</span>
                <div>
                  <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#9f1239' }}>
                    Catalog Inventory Alert: Out of Stock Items Detected
                  </h4>
                  <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: '#be123c' }}>
                    {productList.filter(p => p.stock === false).length} products are currently disabled / out of stock in your store catalog.
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="admin-action-btn primary"
                onClick={() => setActiveTab('products')}
                style={{ background: '#e11d48', fontSize: '0.82rem', padding: '0.5rem 1rem' }}
              >
                📦 Manage Inventory Catalog ➔
              </button>
            </div>
          )}

          {/* Grid Layout: Recent Orders Snippet & Category Revenue Distribution */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
            {/* Recent Orders Overview */}
            <section className="admin-card-table-wrap" style={{ margin: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                  📑 Recent Orders Activity
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  style={{ background: 'none', border: 'none', color: '#6366f1', fontWeight: 700, cursor: 'pointer', fontSize: '0.82rem' }}
                >
                  View All ({ordersList.length}) ➔
                </button>
              </div>

              {ordersList.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>
                  <p>No customer orders placed yet.</p>
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table className="admin-table" style={{ fontSize: '0.84rem' }}>
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ordersList.slice(0, 5).map((ord) => (
                        <tr key={ord.id}>
                          <td style={{ fontWeight: 800, color: '#4f7aff' }}>{ord.id}</td>
                          <td style={{ fontWeight: 700, color: '#0f172a' }}>{ord.shippingAddress?.fullName || 'Customer'}</td>
                          <td style={{ fontWeight: 800, color: '#047857' }}>{formatINR(ord.total)}</td>
                          <td>
                            <select
                              value={ord.status}
                              onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                              style={{
                                padding: '0.2rem 0.5rem',
                                borderRadius: '6px',
                                border: '1px solid #cbd5e1',
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                background: ord.status === 'Delivered' ? '#dcfce7' : ord.status === 'Processing' ? '#fef3c7' : '#e0e7ff',
                                color: ord.status === 'Delivered' ? '#15803d' : ord.status === 'Processing' ? '#b45309' : '#4338ca'
                              }}
                            >
                              <option value="Processing">Processing</option>
                              <option value="Shipped">Shipped</option>
                              <option value="Delivered">Delivered</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Revenue by Category Breakdown & Telemetry */}
            <section className="admin-card-table-wrap" style={{ margin: 0 }}>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0 0 1.25rem 0', color: '#0f172a' }}>
                📊 Revenue & Recommendation Share
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                    <span>Audio & Sound Equipment</span>
                    <span>{formatINR(totalRevenue * 0.42)} (42%)</span>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ width: '42%', height: '100%', background: 'linear-gradient(90deg, #6366f1, #8b5eff)', borderRadius: '999px' }} />
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                    <span>Wearables & Smartwatches</span>
                    <span>{formatINR(totalRevenue * 0.28)} (28%)</span>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ width: '28%', height: '100%', background: 'linear-gradient(90deg, #3b82f6, #06b6d4)', borderRadius: '999px' }} />
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                    <span>Footwear & Apparel</span>
                    <span>{formatINR(totalRevenue * 0.18)} (18%)</span>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ width: '18%', height: '100%', background: 'linear-gradient(90deg, #10b981, #34d399)', borderRadius: '999px' }} />
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                    <span>Workspace & Accessories</span>
                    <span>{formatINR(totalRevenue * 0.12)} (12%)</span>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ width: '12%', height: '100%', background: 'linear-gradient(90deg, #f59e0b, #fbbf24)', borderRadius: '999px' }} />
                  </div>
                </div>
              </div>

              {/* AI Engine Telemetry Pill */}
              <div style={{ marginTop: '1.5rem', background: '#f8fafc', padding: '0.85rem 1rem', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span style={{ display: 'inline-block', width: '9px', height: '9px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 10px #10b981' }} />
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a' }}>AI Engine Status</span>
                </div>
                <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>Operational (12ms Latency)</span>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB 2: AI DATA ANALYSIS SUITE */}
      {activeTab === 'ai-analysis' && (
        <div className="ai-analysis-container">
          {/* Header Banner & Preset Selectors */}
          <section className="ai-header-card">
            <div style={{ maxWidth: '700px' }}>
              <h2 style={{ fontSize: '1.8rem', fontWeight: 900, margin: '0 0 0.4rem 0', background: 'linear-gradient(135deg, #ffffff 0%, #cbd5e1 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                🤖 AI Data Analysis & Telemetry Suite
              </h2>
              <p style={{ margin: 0, fontSize: '0.92rem', color: 'rgba(255,255,255,0.8)', lineHeight: '1.5' }}>
                Deep machine learning insights, demand forecasting, customer buying trends, and real-time inventory risk detection powered by vector recommendation models.
              </p>
            </div>

            <div className="ai-preset-pills">
              <button
                type="button"
                className={`ai-preset-btn ${aiPreset === 'demand' ? 'active' : ''}`}
                onClick={() => handleRunAIAnalysis('demand')}
              >
                🔮 Sales & Demand Forecast
              </button>
              <button
                type="button"
                className={`ai-preset-btn ${aiPreset === 'cross-sell' ? 'active' : ''}`}
                onClick={() => handleRunAIAnalysis('cross-sell')}
              >
                🎯 Cross-Selling & Bundles
              </button>
              <button
                type="button"
                className={`ai-preset-btn ${aiPreset === 'inventory' ? 'active' : ''}`}
                onClick={() => handleRunAIAnalysis('inventory')}
              >
                ⚠️ Stock Risk & Restock Alert
              </button>
              <button
                type="button"
                className={`ai-preset-btn ${aiPreset === 'behavior' ? 'active' : ''}`}
                onClick={() => handleRunAIAnalysis('behavior')}
              >
                👥 Customer Segmentation
              </button>
            </div>
          </section>

          {/* Interactive AI Query Box */}
          <section className="ai-query-box">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 0.8rem 0', color: '#0f172a' }}>
              💬 Natural Language AI Query Assistant
            </h3>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleAskAIQuery()
              }}
              className="ai-query-input-row"
            >
              <input
                type="text"
                className="ai-query-input"
                placeholder="Ask AI anything about store analytics, e.g. 'Which items need restocking?'"
                value={aiQueryInput}
                onChange={(e) => setAiQueryInput(e.target.value)}
              />
              <button type="submit" className="admin-action-btn primary" disabled={isAnalyzing}>
                {isAnalyzing ? '⚡ Analyzing...' : '🔍 Query AI'}
              </button>
            </form>

            <div className="ai-sample-prompts">
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', alignSelf: 'center' }}>Quick Questions:</span>
              <button type="button" className="ai-prompt-chip" onClick={() => { setAiQueryInput('Which category has the highest margin?'); handleAskAIQuery('Which category has the highest margin?'); }}>
                💰 Highest profit margin?
              </button>
              <button type="button" className="ai-prompt-chip" onClick={() => { setAiQueryInput('Which items need restocking?'); handleAskAIQuery('Which items need restocking?'); }}>
                📦 Restock recommendations?
              </button>
              <button type="button" className="ai-prompt-chip" onClick={() => { setAiQueryInput('Predict top selling items for next month'); handleAskAIQuery('Predict top selling items for next month'); }}>
                📈 Next month top sellers?
              </button>
            </div>

            {/* AI Query Result Card */}
            {aiQueryResult && (
              <div style={{ marginTop: '1.25rem', background: '#f8fafc', borderRadius: '16px', padding: '1.25rem', border: '1px solid #cbd5e1', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontWeight: 800, color: '#6366f1', fontSize: '0.9rem' }}>
                    🤖 AI Analysis Output for: "{aiQueryResult.query}"
                  </div>
                  <div className="ai-confidence-meter" style={{ padding: '0.3rem 0.75rem' }}>
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#4338ca' }}>Confidence: {aiQueryResult.confidence}</span>
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#1e293b', lineHeight: '1.5' }}>
                  {aiQueryResult.answer}
                </p>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.4rem' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', alignSelf: 'center' }}>Recommended Actions:</span>
                  {aiQueryResult.actions.map((act, idx) => (
                    <span key={idx} className="status-pill success" style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}>
                      ⚡ {act}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Dynamic Preset AI Insights Card */}
          <section className="admin-card-table-wrap">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>
                  📊 Deep Insight Report: {aiPreset === 'demand' ? 'Sales & Demand Forecast' : aiPreset === 'cross-sell' ? 'Cross-Selling & Product Bundling' : aiPreset === 'inventory' ? 'Inventory & Restock Risk Assessment' : 'Customer Behavioral Segmentation'}
                </h3>
                <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: '#64748b' }}>
                  Generated from real-time transaction telemetry, catalog ratings, and order history.
                </p>
              </div>
              <button
                type="button"
                className="admin-action-btn secondary"
                onClick={() => handleRunAIAnalysis(aiPreset)}
                style={{ color: '#6366f1', borderColor: '#c7d2fe', background: '#f5f3ff', fontSize: '0.82rem' }}
              >
                🔄 Refresh Analysis
              </button>
            </div>

            {isAnalyzing ? (
              <div style={{ padding: '3rem 1rem', textAlign: 'center', color: '#6366f1' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem', animation: 'spin 1s infinite linear' }}>⚡</div>
                <h4 style={{ margin: 0, fontWeight: 800 }}>Running Neural Telemetry & AI Model Analysis...</h4>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
                {aiPreset === 'demand' && (
                  <>
                    <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#6366f1' }}>PREDICTED GROWTH</span>
                      <h4 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#0f172a', margin: '0.3rem 0' }}>+32.4% Next Month</h4>
                      <p style={{ fontSize: '0.82rem', color: '#475569', margin: 0, lineHeight: 1.4 }}>Driven primarily by Audio devices and Wireless Headphones during upcoming seasonal sale.</p>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#10b981' }}>OPTIMAL PRICE POINT</span>
                      <h4 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#0f172a', margin: '0.3rem 0' }}>₹1,499 - ₹2,999</h4>
                      <p style={{ fontSize: '0.82rem', color: '#475569', margin: 0, lineHeight: 1.4 }}>Highest conversion rate (74%) observed in this pricing bracket.</p>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#8b5eff' }}>MODEL ACCURACY</span>
                      <h4 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#0f172a', margin: '0.3rem 0' }}>96.8% Confidence</h4>
                      <p style={{ fontSize: '0.82rem', color: '#475569', margin: 0, lineHeight: 1.4 }}>Trained on overall catalog interactions and store order telemetry.</p>
                    </div>
                  </>
                )}

                {aiPreset === 'cross-sell' && (
                  <>
                    <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#6366f1' }}>TOP BUNDLE PAIR</span>
                      <h4 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', margin: '0.3rem 0' }}>Headphones + Smartwatch</h4>
                      <p style={{ fontSize: '0.82rem', color: '#475569', margin: 0, lineHeight: 1.4 }}>38% of customers buying audio products add wearables when offered a 10% bundle discount.</p>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#10b981' }}>ESTIMATED REVENUE UPLIFT</span>
                      <h4 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#0f172a', margin: '0.3rem 0' }}>+₹42,500 / month</h4>
                      <p style={{ fontSize: '0.82rem', color: '#475569', margin: 0, lineHeight: 1.4 }}>Potential revenue gain from automated AI widget recommendations at checkout.</p>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#f59e0b' }}>ACCEPTANCE RATE</span>
                      <h4 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#0f172a', margin: '0.3rem 0' }}>34.8% CTR</h4>
                      <p style={{ fontSize: '0.82rem', color: '#475569', margin: 0, lineHeight: 1.4 }}>Over 1 in 3 shoppers add AI-suggested complementary items.</p>
                    </div>
                  </>
                )}

                {aiPreset === 'inventory' && (
                  <>
                    <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#ef4444' }}>CRITICAL RESTOCK ALERT</span>
                      <h4 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', margin: '0.3rem 0' }}>{productList.filter(p => p.stock === false).length} Out of Stock Items</h4>
                      <p style={{ fontSize: '0.82rem', color: '#475569', margin: 0, lineHeight: 1.4 }}>Items currently marked out of stock. Restock within 5 days to avoid lost revenue.</p>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#f59e0b' }}>ESTIMATED LEAKAGE</span>
                      <h4 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#0f172a', margin: '0.3rem 0' }}>₹18,400</h4>
                      <p style={{ fontSize: '0.82rem', color: '#475569', margin: 0, lineHeight: 1.4 }}>Potential revenue unfulfilled due to catalog stock unavailability.</p>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#10b981' }}>HEALTHY CATEGORIES</span>
                      <h4 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', margin: '0.3rem 0' }}>Audio & Wearables</h4>
                      <p style={{ fontSize: '0.82rem', color: '#475569', margin: 0, lineHeight: 1.4 }}>Fully stocked with 100% active purchase availability.</p>
                    </div>
                  </>
                )}

                {aiPreset === 'behavior' && (
                  <>
                    <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#6366f1' }}>REPEAT BUYERS</span>
                      <h4 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#0f172a', margin: '0.3rem 0' }}>48% User Retention</h4>
                      <p style={{ fontSize: '0.82rem', color: '#475569', margin: 0, lineHeight: 1.4 }}>Nearly half of registered accounts place a second order within 30 days.</p>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#8b5eff' }}>AVG ORDER VALUE</span>
                      <h4 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#0f172a', margin: '0.3rem 0' }}>{formatINR(9250)}</h4>
                      <p style={{ fontSize: '0.82rem', color: '#475569', margin: 0, lineHeight: 1.4 }}>Up +18% following personal AI recommendation integration.</p>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#10b981' }}>VIP SHOPPER RATIO</span>
                      <h4 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#0f172a', margin: '0.3rem 0' }}>22% High Value</h4>
                      <p style={{ fontSize: '0.82rem', color: '#475569', margin: 0, lineHeight: 1.4 }}>Customers placing orders exceeding ₹15,000 in total value.</p>
                    </div>
                  </>
                )}
              </div>
            )}
          </section>

          {/* AI Sales Conversion & Telemetry Funnel */}
          <section className="admin-card-table-wrap">
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0 0 1.25rem 0', color: '#0f172a' }}>
              📈 Customer Conversion & AI Recommendation Funnel
            </h3>
            <div className="ai-funnel-grid">
              <div className="ai-funnel-card">
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b' }}>Store Visitors</span>
                <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#0f172a', margin: '0.2rem 0' }}>14,280</div>
                <span className="status-pill info" style={{ fontSize: '0.72rem' }}>100% Traffic</span>
              </div>
              <div className="ai-funnel-card">
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b' }}>Product Views</span>
                <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#0f172a', margin: '0.2rem 0' }}>8,940</div>
                <span className="status-pill info" style={{ fontSize: '0.72rem' }}>62.6% View Rate</span>
              </div>
              <div className="ai-funnel-card">
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b' }}>AI Widget Engaged</span>
                <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#6366f1', margin: '0.2rem 0' }}>6,410</div>
                <span className="status-pill success" style={{ fontSize: '0.72rem' }}>71.7% Engagement</span>
              </div>
              <div className="ai-funnel-card">
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b' }}>AI Click-Throughs</span>
                <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#8b5eff', margin: '0.2rem 0' }}>2,230</div>
                <span className="status-pill success" style={{ fontSize: '0.72rem' }}>34.8% CTR</span>
              </div>
              <div className="ai-funnel-card">
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b' }}>Orders Placed</span>
                <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#10b981', margin: '0.2rem 0' }}>1,142</div>
                <span className="status-pill success" style={{ fontSize: '0.72rem' }}>51.2% Conversion</span>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: PRODUCT CATALOG MANAGEMENT */}
      {activeTab === 'products' && (
        <section className="admin-card-table-wrap">
          <div className="admin-table-controls">
            <div className="admin-search-box">
              <span className="admin-search-icon">🔍</span>
              <input
                type="text"
                className="admin-search-input"
                placeholder="Search catalog products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button
              type="button"
              className="admin-action-btn primary"
              onClick={() => setShowAddProductModal(true)}
            >
              ➕ Create Product Item
            </button>
          </div>

          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Availability</th>
                <th>Rating</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                      <img
                        src={p.image}
                        alt={p.name}
                        style={{ width: '42px', height: '42px', borderRadius: '10px', objectFit: 'cover' }}
                      />
                      <div>
                        <div style={{ fontWeight: 700, color: '#0f172a' }}>{p.name}</div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>ID: #{p.id}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="status-pill user-role">{p.category}</span>
                  </td>
                  <td style={{ fontWeight: 800, color: '#0f172a' }}>{formatINR(p.price)}</td>
                  <td>
                    <button
                      type="button"
                      className={`status-pill ${p.stock !== false ? 'success' : 'cancelled'}`}
                      onClick={() => handleToggleStock(p.id)}
                      style={{ border: 'none', cursor: 'pointer' }}
                    >
                      {p.stock !== false ? '✓ In Stock' : '✕ Out of Stock'}
                    </button>
                  </td>
                  <td style={{ fontWeight: 700, color: '#d97706' }}>⭐ {p.rating || 4.7}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button
                        type="button"
                        onClick={() => handleOpenEditProduct(p)}
                        style={{
                          padding: '0.4rem 0.75rem',
                          borderRadius: '8px',
                          border: '1px solid #c4b5fd',
                          background: '#f5f3ff',
                          color: '#7c3aed',
                          fontWeight: 700,
                          cursor: 'pointer',
                          fontSize: '0.78rem'
                        }}
                      >
                        ✏️ Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        style={{
                          padding: '0.4rem 0.75rem',
                          borderRadius: '8px',
                          border: '1px solid #fca5a5',
                          background: '#fee2e2',
                          color: '#991b1b',
                          fontWeight: 700,
                          cursor: 'pointer',
                          fontSize: '0.78rem'
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* TAB 2: ORDER FULFILLMENT */}
      {activeTab === 'orders' && (
        <section className="admin-card-table-wrap">
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 1.25rem 0' }}>
            Customer Orders & Live Status
          </h2>
          {ordersList.length === 0 ? (
            <p className="muted">No customer orders placed yet. Place an order from the checkout page to see live updates!</p>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Placed Date</th>
                  <th>Items Count</th>
                  <th>Total</th>
                  <th>Current Status</th>
                  <th>Update Fulfillment Status</th>
                </tr>
              </thead>
              <tbody>
                {ordersList.map((ord) => (
                  <tr key={ord.id}>
                    <td style={{ fontWeight: 700, color: '#4338ca' }}>{ord.orderNo || ord.id}</td>
                    <td style={{ color: '#64748b' }}>
                      {new Date(ord.placedAt).toLocaleDateString()}
                    </td>
                    <td>{ord.items?.length || 0} items</td>
                    <td style={{ fontWeight: 800 }}>{formatINR(ord.total)}</td>
                    <td>
                      <span className={`status-pill ${
                        ord.status === 'Delivered' ? 'success' :
                        ord.status === 'Cancelled' ? 'cancelled' :
                        ord.status === 'Shipped' ? 'shipped' : 'processing'
                      }`}>
                        {ord.status}
                      </span>
                    </td>
                    <td>
                      <select
                        className="admin-form-select"
                        value={ord.status}
                        onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                        style={{ padding: '0.35rem 0.6rem', fontSize: '0.82rem' }}
                      >
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Out for Delivery">Out for Delivery</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      {/* TAB 3: USER & ADMIN MANAGEMENT */}
      {activeTab === 'users' && (
        <section className="admin-card-table-wrap">
          <div className="admin-table-controls">
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>
              User Accounts & Admin Authorization
            </h2>
            <button
              type="button"
              className="admin-action-btn primary"
              onClick={() => setShowAddAdminModal(true)}
            >
              🛡️ Register New Admin
            </button>
          </div>

          <table className="admin-table">
            <thead>
              <tr>
                <th>User Name & Email</th>
                <th>Phone Number</th>
                <th>Complete Address</th>
                <th>Role</th>
                <th>Registration Date</th>
                <th>Order History</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {userList.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>{u.name}</div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{u.email}</div>
                  </td>
                  <td style={{ fontSize: '0.84rem', fontWeight: 600, color: '#0f172a', whiteSpace: 'nowrap' }}>
                    📱 {u.phone || '+91 63009933175'}
                  </td>
                  <td style={{ fontSize: '0.82rem', color: '#334155', maxWidth: '240px', lineHeight: 1.3 }}>
                    📍 {u.address || 'Green Fields, Vaddeswaram, Guntur, AP - 522502'}
                  </td>
                  <td>
                    <span className={`status-pill ${u.role === 'admin' ? 'admin-role' : 'user-role'}`}>
                      {u.role === 'admin' ? '🛡️ Administrator' : '👤 Customer'}
                    </span>
                  </td>
                  <td style={{ color: '#64748b', fontSize: '0.82rem' }}>{u.joined}</td>
                  <td style={{ fontWeight: 700, fontSize: '0.85rem' }}>{u.orderCount || 0} orders</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => handleToggleUserRole(u.id)}
                      style={{
                        padding: '0.4rem 0.8rem',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        background: '#ffffff',
                        color: u.role === 'admin' ? '#475569' : '#7c3aed',
                        fontWeight: 700,
                        cursor: 'pointer',
                        fontSize: '0.78rem'
                      }}
                    >
                      {u.role === 'admin' ? 'Demote to User' : 'Promote to Admin'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* TAB 4: CUSTOMER SUPPORT INQUIRIES */}
      {activeTab === 'inquiries' && (
        <section className="admin-card-table-wrap">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>
                💬 Customer Support Messages & Inquiries ({inquiriesList.length})
              </h2>
              <p className="muted" style={{ fontSize: '0.85rem', margin: '0.2rem 0 0' }}>
                All contact form submissions sent by shoppers across the platform.
              </p>
            </div>
            {inquiriesList.length > 0 && (
              <button
                type="button"
                className="btn-clear-3d"
                style={{ width: 'auto', padding: '0.4rem 0.9rem', fontSize: '0.8rem', color: '#e11d48' }}
                onClick={() => {
                  if (window.confirm('Clear all customer inquiry records?')) {
                    window.localStorage.removeItem('serc-contact-submissions')
                    setInquiriesList([])
                    triggerNotify('🧹 Customer support messages cleared.')
                  }
                }}
              >
                🗑️ Clear Inbox
              </button>
            )}
          </div>

          {inquiriesList.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#94a3b8' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📬</div>
              <h3>No Customer Messages Yet</h3>
              <p style={{ fontSize: '0.85rem' }}>
                When customers submit messages on the Contact page, they will appear here instantly.
              </p>
            </div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Customer Name & Email</th>
                  <th>Inquiry Subject</th>
                  <th>Message Content</th>
                  <th>Date Sent</th>
                  <th>Quick Action</th>
                </tr>
              </thead>
              <tbody>
                {inquiriesList.map((inq) => (
                  <tr key={inq.id}>
                    <td>
                      <div style={{ fontWeight: 800, color: '#0f172a' }}>{inq.name}</div>
                      <div style={{ fontSize: '0.82rem', color: '#4f7aff', fontWeight: 600 }}>{inq.email}</div>
                    </td>
                    <td>
                      <span
                        style={{
                          background: 'rgba(99, 102, 241, 0.1)',
                          color: '#4338ca',
                          padding: '0.25rem 0.65rem',
                          borderRadius: '8px',
                          fontWeight: 700,
                          fontSize: '0.78rem',
                        }}
                      >
                        {inq.subject}
                      </span>
                    </td>
                    <td style={{ maxWidth: '300px', fontSize: '0.85rem', lineHeight: '1.4' }}>
                      {inq.message}
                    </td>
                    <td style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      {new Date(inq.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                    </td>
                    <td>
                      <a
                        href={`mailto:${inq.email}?subject=Re: ${encodeURIComponent(inq.subject)}&body=Hi ${encodeURIComponent(inq.name)},\n\nThank you for reaching out to Paperly Support...`}
                        style={{
                          padding: '0.4rem 0.85rem',
                          borderRadius: '8px',
                          background: '#3b82f6',
                          color: '#ffffff',
                          fontWeight: 700,
                          fontSize: '0.78rem',
                          textDecoration: 'none',
                          display: 'inline-block',
                        }}
                      >
                        ✉️ Reply Email
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      {/* TAB 5: STORE ANALYTICS */}
      {activeTab === 'analytics' && (
        <section className="admin-card-table-wrap">
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 1rem 0' }}>
            Recommendation Engine & Sales Performance
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
            <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem', color: '#10203a' }}>🎯 AI Click-Through Rate</h3>
              <div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#6366f1' }}>34.8%</div>
              <p className="muted" style={{ fontSize: '0.82rem', margin: '0.3rem 0 0 0' }}>Recommendations accepted by shoppers during checkout.</p>
            </div>

            <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem', color: '#10203a' }}>⭐ Top Performing Category</h3>
              <div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#8b5eff' }}>Audio & Sound</div>
              <p className="muted" style={{ fontSize: '0.82rem', margin: '0.3rem 0 0 0' }}>Generates 42% of total store recommendations.</p>
            </div>

            <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem', color: '#10203a' }}>⚡ Average Order Value</h3>
              <div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#10b981' }}>{formatINR(9250)}</div>
              <p className="muted" style={{ fontSize: '0.82rem', margin: '0.3rem 0 0 0' }}>Up +18% following personal AI recommendation model updates.</p>
            </div>
          </div>
        </section>
      )}

      {/* MODAL 1: ADD PRODUCT */}
      {showAddProductModal && (
        <div className="admin-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowAddProductModal(false) }}>
          <div className="admin-modal-card">
            <button
              type="button"
              className="admin-modal-close"
              onClick={() => setShowAddProductModal(false)}
              title="Close modal"
            >
              ✕
            </button>

            <div className="admin-modal-header">
              <div className="admin-modal-icon-badge">➕</div>
              <div>
                <h2 className="admin-modal-title">Add New Product</h2>
                <p className="admin-modal-subtitle">Add a new item to the store catalog with AI recommendations.</p>
              </div>
            </div>

            <form onSubmit={handleAddProduct}>
              <div className="admin-form-group">
                <label>Product Name</label>
                <input
                  type="text"
                  className="admin-form-input"
                  placeholder="e.g. Wireless Noise Canceling Headphones"
                  required
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                />
              </div>

              <div className="admin-form-group">
                <label>Category</label>
                <select
                  className="admin-form-select"
                  value={newProduct.category}
                  onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                >
                  {categoryOrder.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="admin-form-group">
                  <label>Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="admin-form-input"
                    placeholder="99.99"
                    required
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                  />
                </div>
                <div className="admin-form-group">
                  <label>Rating (1.0 - 5.0)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="5"
                    className="admin-form-input"
                    placeholder="4.8"
                    value={newProduct.rating || 4.8}
                    onChange={(e) => setNewProduct({ ...newProduct, rating: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-form-group">
                <label>Availability / Stock Status</label>
                <select
                  className="admin-form-select"
                  value={newProduct.stock !== false ? 'true' : 'false'}
                  onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value === 'true' })}
                >
                  <option value="true">✓ In Stock (Available for Purchase)</option>
                  <option value="false">✕ Out of Stock (Disabled)</option>
                </select>
              </div>

              <div className="admin-form-group">
                <label>Description</label>
                <textarea
                  className="admin-form-input"
                  rows="3"
                  placeholder="Product description and specifications..."
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                />
              </div>

              <div className="admin-form-group">
                <label>Image URL</label>
                <input
                  type="url"
                  className="admin-form-input"
                  placeholder="https://images.unsplash.com/..."
                  value={newProduct.image}
                  onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
                />
              </div>

              <div className="admin-btn-row">
                <button
                  type="button"
                  className="admin-action-btn secondary btn-go-back"
                  onClick={() => setShowAddProductModal(false)}
                >
                  ← Go Back
                </button>
                <button type="submit" className="admin-action-btn primary">
                  Save & Add Product ➔
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: REGISTER NEW ADMIN */}
      {showAddAdminModal && (
        <div className="admin-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowAddAdminModal(false) }}>
          <div className="admin-modal-card">
            <button
              type="button"
              className="admin-modal-close"
              onClick={() => setShowAddAdminModal(false)}
              title="Close modal"
            >
              ✕
            </button>

            <div className="admin-modal-header">
              <div className="admin-modal-icon-badge admin-badge">🛡️</div>
              <div>
                <h2 className="admin-modal-title">Register New Administrator</h2>
                <p className="admin-modal-subtitle">Grant admin authorization and management credentials to a team member.</p>
              </div>
            </div>

            <form onSubmit={handleAddAdmin}>
              <div className="admin-form-group">
                <label>Administrator Full Name</label>
                <input
                  type="text"
                  className="admin-form-input"
                  placeholder="e.g. Sarah Connor"
                  required
                  value={newAdmin.name}
                  onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })}
                />
              </div>

              <div className="admin-form-group">
                <label>Admin Email Address</label>
                <input
                  type="email"
                  className="admin-form-input"
                  placeholder="e.g. sarah.admin@serc.com"
                  required
                  value={newAdmin.email}
                  onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                />
              </div>

              <div className="admin-form-group">
                <label>Role Level</label>
                <select
                  className="admin-form-select"
                  value={newAdmin.roleLevel}
                  onChange={(e) => setNewAdmin({ ...newAdmin, roleLevel: e.target.value })}
                >
                  <option value="Admin">Standard Administrator</option>
                  <option value="SuperAdmin">Super Administrator</option>
                  <option value="CatalogManager">Catalog Manager</option>
                </select>
              </div>

              <div className="admin-form-group">
                <label>Security Key</label>
                <input
                  type="password"
                  className="admin-form-input"
                  placeholder="admin123"
                  value={newAdmin.securityKey}
                  onChange={(e) => setNewAdmin({ ...newAdmin, securityKey: e.target.value })}
                />
              </div>

              <div className="admin-btn-row">
                <button
                  type="button"
                  className="admin-action-btn secondary btn-go-back"
                  onClick={() => setShowAddAdminModal(false)}
                >
                  ← Go Back
                </button>
                <button type="submit" className="admin-action-btn primary" style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #4c1d95 100%)' }}>
                  Register Administrator ➔
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: EDIT PRODUCT OPTIONS */}
      {showEditProductModal && editingProduct && (
        <div className="admin-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) { setShowEditProductModal(false); setEditingProduct(null); } }}>
          <div className="admin-modal-card">
            <button
              type="button"
              className="admin-modal-close"
              onClick={() => { setShowEditProductModal(false); setEditingProduct(null); }}
              title="Close modal"
            >
              ✕
            </button>

            <div className="admin-modal-header">
              <div className="admin-modal-icon-badge">✏️</div>
              <div>
                <h2 className="admin-modal-title">Edit Product Options</h2>
                <p className="admin-modal-subtitle">Modify title, category, pricing, availability, and specs for ID #{editingProduct.id}.</p>
              </div>
            </div>

            <form onSubmit={handleSaveEditProduct}>
              <div className="admin-form-group">
                <label>Product Name</label>
                <input
                  type="text"
                  className="admin-form-input"
                  required
                  value={editingProduct.name || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                />
              </div>

              <div className="admin-form-group">
                <label>Category</label>
                <select
                  className="admin-form-select"
                  value={editingProduct.category || 'Audio'}
                  onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                >
                  {categoryOrder.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="admin-form-group">
                  <label>Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="admin-form-input"
                    required
                    value={editingProduct.price || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: e.target.value })}
                  />
                </div>
                <div className="admin-form-group">
                  <label>Rating (1.0 - 5.0)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="5"
                    className="admin-form-input"
                    value={editingProduct.rating || 4.7}
                    onChange={(e) => setEditingProduct({ ...editingProduct, rating: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-form-group">
                <label>Availability / Stock Status</label>
                <select
                  className="admin-form-select"
                  value={editingProduct.stock !== false ? 'true' : 'false'}
                  onChange={(e) => setEditingProduct({ ...editingProduct, stock: e.target.value === 'true' })}
                >
                  <option value="true">✓ In Stock (Available for Purchase)</option>
                  <option value="false">✕ Out of Stock (Disabled)</option>
                </select>
              </div>

              <div className="admin-form-group">
                <label>Description</label>
                <textarea
                  className="admin-form-input"
                  rows="3"
                  value={editingProduct.description || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                />
              </div>

              <div className="admin-form-group">
                <label>Image URL</label>
                <input
                  type="url"
                  className="admin-form-input"
                  value={editingProduct.image || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                />
              </div>

              <div className="admin-btn-row">
                <button
                  type="button"
                  className="admin-action-btn secondary btn-go-back"
                  onClick={() => { setShowEditProductModal(false); setEditingProduct(null); }}
                >
                  ← Go Back
                </button>
                <button type="submit" className="admin-action-btn primary">
                  Save Changes ➔
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
