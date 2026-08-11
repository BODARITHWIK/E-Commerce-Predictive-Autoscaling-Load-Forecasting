import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  loadOrders,
  cancelOrder,
  deleteOrder,
  clearCancelledOrders,
  resetSampleOrders,
  getDynamicOrderStatus,
  loadNotifications,
  addOrderNotification,
  clearNotifications,
  isOrderNotificationEnabled,
  toggleOrderNotification,
  cancelAllOrdersByEmail,
} from '../data/orders'
import { useCartContext } from '../context/CartContext'
import { formatINR } from '../utils/currency'
import { orderService } from '../services/orderService'
import { realtimeService } from '../services/realtimeService'
import '../styles/CartAndOrders.css'

export default function Orders() {
  const [orders, setOrders] = useState(() => loadOrders())
  const [filter, setFilter] = useState('all') // 'all' | 'active' | 'past' | 'cancelled'
  const [notifications, setNotifications] = useState(() => loadNotifications())
  const [toastMessage, setToastMessage] = useState(null)
  const [selectedReceipt, setSelectedReceipt] = useState(null)
  const [fastDemo, setFastDemo] = useState(() => {
    return typeof window !== 'undefined' && window.localStorage.getItem('serc-fast-demo-tracking') === 'true'
  })
  const prevStatusesRef = useRef({})
  const [, setTick] = useState(0)

  const toggleTrackingSpeed = () => {
    const next = !fastDemo
    setFastDemo(next)
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('serc-fast-demo-tracking', next ? 'true' : 'false')
      window.dispatchEvent(new CustomEvent('serc-orders-updated'))
    }
    triggerToast(next ? '⚡ Switched to Fast Demo Simulation (7 Mins)!' : '📅 Switched to Real 7-Day Timeline Tracking!')
  }

  // Real-time synchronization & status transition tracker
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {})
    }

    const fetchBackendOrders = async () => {
      try {
        const res = await orderService.list()
        if (res?.success && Array.isArray(res.orders) && res.orders.length > 0) {
          const formatted = res.orders.map(o => ({
            id: o.id || `ORD-${Date.now()}`,
            orderNo: `#${(o.id || '').replace('ORD-', '')}`,
            placedAt: o.createdAt || new Date().toISOString(),
            status: o.status || 'Placed',
            paymentMethod: o.paymentMethod || 'UPI App',
            paymentStatus: o.paymentStatus || 'Paid ✅',
            upiId: o.upiId || 'merchant@upi',
            cardLast4: '',
            bankName: '',
            shippingAddress: o.shippingAddress || 'K L Deemed to be University, Green Fields, Vaddeswaram, Guntur, AP - 522502',
            customerPhone: o.customerPhone || '+91 63009933175',
            customerName: o.customerName || 'Customer',
            customerEmail: 'bodarithwik416@gmail.com',
            shippingMethod: 'Express Courier',
            total: o.totalAmount || o.total || 0,
            shippingCharge: o.shipping || 0,
            codFee: o.codFee || 0,
            items: (o.items || []).map(item => ({
              id: item.id || item.productId || 'prod-1',
              name: item.name || 'Product',
              price: item.price || 0,
              quantity: item.quantity || 1,
              image: item.image || 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=80'
            }))
          }))
          setOrders(formatted)
        }
      } catch (err) {
        // Fallback
      }
    }
    fetchBackendOrders()

    const unsubs = ['ORDER_CREATED', 'ORDER_UPDATED'].map(evt =>
      realtimeService.subscribe(evt, () => {
        fetchBackendOrders()
      })
    )

    const refresh = () => {
      setOrders(loadOrders())
      setNotifications(loadNotifications())
    }

    window.addEventListener('serc-orders-updated', refresh)
    window.addEventListener('serc-notifications-updated', refresh)
    window.addEventListener('storage', refresh)

    const interval = setInterval(() => {
      setTick((t) => t + 1)

      const currentOrders = loadOrders()
      currentOrders.forEach((ord) => {
        if (ord.status === 'Cancelled') return
        const current = getDynamicOrderStatus(ord)
        const previous = prevStatusesRef.current[ord.id]

        if (previous && previous !== current) {
          let notifTitle = ''
          let notifMsg = ''

          if (current === 'Shipped') {
            notifTitle = `Order ${ord.orderNo || ord.id} Shipped 🚚`
            notifMsg = `Package is handed over to courier service and on the way!`
          } else if (current === 'Out for Delivery') {
            notifTitle = `Order ${ord.orderNo || ord.id} Out for Delivery 📍`
            notifMsg = `Delivery executive is in your area and arriving soon!`
          } else if (current === 'Delivered') {
            notifTitle = `Order ${ord.orderNo || ord.id} Delivered 🎉`
            notifMsg = `Package delivered successfully. Moved to your Order History!`
          }

          if (notifTitle && isOrderNotificationEnabled(ord.id)) {
            addOrderNotification({
              title: notifTitle,
              message: notifMsg,
              type: 'status_change',
              orderId: ord.id,
            })
            triggerToast(`${notifTitle}: ${notifMsg}`)

            if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
              try {
                new Notification(notifTitle, { body: notifMsg, icon: ord.items?.[0]?.image || '/favicon.ico' })
              } catch {
                // Ignore
              }
            }
          }
        }
        prevStatusesRef.current[ord.id] = current
      })
    }, 1000)

    return () => {
      unsubs.forEach(unsub => unsub())
      window.removeEventListener('serc-orders-updated', refresh)
      window.removeEventListener('serc-notifications-updated', refresh)
      window.removeEventListener('storage', refresh)
      clearInterval(interval)
    }
  }, [])

  const triggerToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 4500)
  }

  const handleCancelOrder = (orderId) => {
    if (window.confirm('Are you sure you want to cancel this order? A refund will be initiated to your payment method.')) {
      const updated = cancelOrder(orderId)
      setOrders(updated)
      triggerToast('⚠️ Order cancelled. Refund initiated to your payment method.')
    }
  }

  const handleDeleteOrder = (orderId) => {
    const updated = deleteOrder(orderId)
    setOrders(updated)
    triggerToast('✓ Order record removed.')
  }

  const handleClearCancelled = () => {
    if (window.confirm('Clear all cancelled orders from history?')) {
      const updated = clearCancelledOrders()
      setOrders(updated)
      triggerToast('🧹 Cancelled order history cleared.')
    }
  }

  const handleResetSampleOrders = () => {
    const sample = resetSampleOrders()
    setOrders(sample)
    triggerToast('✨ Loaded sample demo orders (Active Tracking + Past History)!')
  }

  const handleCancelAllOrders = () => {
    if (window.confirm('Are you sure you want to cancel ALL orders for bodarithwik416@gmail.com? Full refunds will be initiated.')) {
      const updated = cancelAllOrdersByEmail('bodarithwik416@gmail.com')
      setOrders(updated)
      triggerToast('⚠️ All orders for bodarithwik416@gmail.com have been cancelled!')
    }
  }

  // Categorize orders into Active (New), Past (Delivered), and Cancelled
  const activeOrders = orders.filter((o) => o.status !== 'Cancelled' && getDynamicOrderStatus(o) !== 'Delivered')
  const pastOrders = orders.filter((o) => o.status !== 'Cancelled' && getDynamicOrderStatus(o) === 'Delivered')
  const cancelledOrders = orders.filter((o) => o.status === 'Cancelled')

  return (
    <div className="page page-grid">
      {/* Toast Notification Popup */}
      {toastMessage && (
        <div className="order-toast-notification">
          <div className="toast-icon">🔔</div>
          <div className="toast-body">{toastMessage}</div>
          <button type="button" className="toast-close" onClick={() => setToastMessage(null)}>✕</button>
        </div>
      )}

      {/* Itemized Printable Receipt Modal */}
      {selectedReceipt && (
        <ReceiptModal order={selectedReceipt} onClose={() => setSelectedReceipt(null)} />
      )}

      <div className="section-heading-row">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <h1 className="section-title">Your Orders</h1>
          <span
            style={{
              background: 'rgba(34, 197, 94, 0.15)',
              color: '#16a34a',
              padding: '0.35rem 0.85rem',
              borderRadius: '999px',
              fontWeight: 700,
              fontSize: '0.8rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22c55e', display: 'inline-block', animation: 'pulseDot 1.5s infinite' }}></span>
            Real-time Live Sync
          </span>

          <button
            type="button"
            onClick={toggleTrackingSpeed}
            style={{
              padding: '0.35rem 0.75rem',
              borderRadius: '999px',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer',
              border: fastDemo ? '1px solid #fde047' : '1px solid #93c5fd',
              background: fastDemo ? '#fef9c3' : '#eff6ff',
              color: fastDemo ? '#854d0e' : '#1e40af',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem'
            }}
            title="Toggle between Real 7-Day Timeline and Fast Demo Simulation"
          >
            {fastDemo ? '⚡ Fast Demo Mode (7 Mins)' : '📅 Real 7-Day Timeline (Default)'}
          </button>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <button
            type="button"
            className="category-pill-btn"
            onClick={handleResetSampleOrders}
            style={{ padding: '0.45rem 0.9rem', fontSize: '0.8rem', background: '#e0e7ff', color: '#3730a3', border: '1px solid #c7d2fe' }}
          >
            ✨ Load Demo Orders
          </button>
          <Link to="/products" className="section-link">Explore more products ➔</Link>
        </div>
      </div>

      <p className="muted">
        Active tracking is active exclusively for <strong>new & ongoing orders</strong>. Completed purchases are cleanly organized in your past order history below.
      </p>

      {/* Recent Order Activity Notification Alerts */}
      {notifications.length > 0 && (
        <section className="order-notif-banner-card">
          <div className="notif-banner-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800, color: '#10203a' }}>
              <span>🔔 Live Status Alerts & Delivery Updates ({notifications.length})</span>
            </div>
            <button
              type="button"
              className="notif-clear-btn"
              onClick={() => {
                clearNotifications()
                setNotifications([])
              }}
            >
              Clear Alerts
            </button>
          </div>
          <div className="notif-banner-scroll">
            {notifications.slice(0, 3).map((n) => (
              <div key={n.id} className="notif-banner-item">
                <div style={{ fontWeight: 700, color: '#0f172a' }}>{n.title}</div>
                <div style={{ fontSize: '0.82rem', color: '#475569', marginTop: '0.15rem' }}>{n.message}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Category Filter Pills */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="category-bar-wrap" style={{ margin: 0 }}>
          <button
            type="button"
            className={`category-pill-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Orders ({orders.length})
          </button>
          <button
            type="button"
            className={`category-pill-btn ${filter === 'active' ? 'active' : ''}`}
            onClick={() => setFilter('active')}
          >
            🚚 Active Tracking ({activeOrders.length})
          </button>
          <button
            type="button"
            className={`category-pill-btn ${filter === 'past' ? 'active' : ''}`}
            onClick={() => setFilter('past')}
          >
            📦 Past & Delivered ({pastOrders.length})
          </button>
          <button
            type="button"
            className={`category-pill-btn ${filter === 'cancelled' ? 'active' : ''}`}
            onClick={() => setFilter('cancelled')}
          >
            ❌ Cancelled ({cancelledOrders.length})
          </button>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {(activeOrders.length > 0 || pastOrders.length > 0) && (
            <button
              type="button"
              className="btn-clear-3d"
              style={{ width: 'auto', margin: 0, padding: '0.45rem 0.95rem', fontSize: '0.82rem', borderColor: 'rgba(225, 29, 72, 0.4)', color: '#dc2626', background: 'rgba(254, 226, 226, 0.4)' }}
              onClick={handleCancelAllOrders}
              title="Cancel all orders for bodarithwik416@gmail.com"
            >
              🚫 Cancel All Orders (bodarithwik416@gmail.com)
            </button>
          )}

          {cancelledOrders.length > 0 && (
            <button
              type="button"
              className="btn-clear-3d"
              style={{ width: 'auto', margin: 0, padding: '0.45rem 1rem', fontSize: '0.82rem', borderColor: 'rgba(225, 29, 72, 0.3)', color: '#e11d48' }}
              onClick={handleClearCancelled}
            >
              🗑️ Clear Cancelled History
            </button>
          )}
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="empty-cart-3d">
          <div className="empty-icon-3d">📦</div>
          <h2>No orders placed yet</h2>
          <p className="muted">When you place an order, live tracking for your new purchase will appear here.</p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.2rem' }}>
            <button
              type="button"
              className="btn-checkout-3d"
              onClick={handleResetSampleOrders}
              style={{ width: 'auto', padding: '0.8rem 1.6rem', background: 'linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)' }}
            >
              ✨ Load Sample Demo Orders
            </button>
            <Link to="/products" className="btn-checkout-3d" style={{ display: 'inline-block', width: 'auto', padding: '0.8rem 1.8rem' }}>
              Start Shopping ➔
            </Link>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>

          {/* SECTION 1: ACTIVE NEW ORDERS (LIVE TRACKING STEPPER) */}
          {(filter === 'all' || filter === 'active') && (
            <section className="orders-section-container active-section">
              <div className="orders-section-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span className="section-header-icon">🚚</span>
                  <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#10203a' }}>
                    Active Order Tracking ({activeOrders.length})
                  </h2>
                </div>
                <span className="live-tracking-badge">⚡ Tracking New Orders</span>
              </div>

              {activeOrders.length === 0 ? (
                <div className="empty-section-banner">
                  <span style={{ fontSize: '1.5rem' }}>📦</span>
                  <div>
                    <strong>No active ongoing deliveries currently in transit.</strong>
                    <div style={{ fontSize: '0.84rem', color: '#64748b', marginTop: '0.2rem' }}>
                      Newly placed orders will appear here automatically with live tracking progress.
                    </div>
                  </div>
                  <Link to="/products" className="section-link" style={{ marginLeft: 'auto', fontSize: '0.85rem' }}>
                    Shop Now ➔
                  </Link>
                </div>
              ) : (
                <div className="orders-list">
                  {activeOrders.map((order) => (
                    <ActiveOrderCard
                      key={order.id}
                      order={order}
                      onCancelOrder={handleCancelOrder}
                      onTriggerToast={triggerToast}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* SECTION 2: PAST / DELIVERED ORDERS (SEPARATE DEDICATED HISTORICAL AREA) */}
          {(filter === 'all' || filter === 'past') && (
            <section className="orders-section-container past-section">
              <div className="orders-section-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span className="section-header-icon">📜</span>
                  <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#10203a' }}>
                    Order History & Past Purchases ({pastOrders.length})
                  </h2>
                </div>
                <span className="past-history-badge">✅ Delivered & Completed</span>
              </div>

              {pastOrders.length === 0 ? (
                <div className="empty-section-banner">
                  <span style={{ fontSize: '1.5rem' }}>🗓️</span>
                  <div>
                    <strong>No delivered orders in your history yet.</strong>
                    <div style={{ fontSize: '0.84rem', color: '#64748b', marginTop: '0.2rem' }}>
                      Delivered orders move into this historical archive automatically.
                    </div>
                  </div>
                </div>
              ) : (
                <div className="past-orders-grid">
                  {pastOrders.map((order) => (
                    <PastOrderCard
                      key={order.id}
                      order={order}
                      onDeleteOrder={handleDeleteOrder}
                      onShowReceipt={(ord) => setSelectedReceipt(ord)}
                      onTriggerToast={triggerToast}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* SECTION 3: CANCELLED ORDERS */}
          {(filter === 'all' || filter === 'cancelled') && cancelledOrders.length > 0 && (
            <section className="orders-section-container cancelled-section">
              <div className="orders-section-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span className="section-header-icon">❌</span>
                  <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#991b1b' }}>
                    Cancelled Orders ({cancelledOrders.length})
                  </h2>
                </div>
              </div>

              <div className="orders-list">
                {cancelledOrders.map((order) => (
                  <CancelledOrderCard
                    key={order.id}
                    order={order}
                    onDeleteOrder={handleDeleteOrder}
                  />
                ))}
              </div>
            </section>
          )}

        </div>
      )}
    </div>
  )
}

/* ==========================================================================
   ACTIVE NEW ORDER CARD (WITH LIVE STEPPER TRACKING TIMELINE)
   ========================================================================== */
function ActiveOrderCard({ order, onCancelOrder, onTriggerToast }) {
  const cardRef = useRef(null)
  const [expandedTracking, setExpandedTracking] = useState(false)
  const [notifActive, setNotifActive] = useState(() => isOrderNotificationEnabled(order.id))

  const handleToggleNotif = () => {
    const updated = toggleOrderNotification(order.id)
    setNotifActive(updated)
    if (updated) {
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().catch(() => {})
      }
      onTriggerToast(`🔔 Notifications enabled for ${order.orderNo}! You will receive live delivery updates.`)
    } else {
      onTriggerToast(`🔕 Notifications muted for ${order.orderNo}.`)
    }
  }

  const currentStatus = getDynamicOrderStatus(order)
  const startDate = new Date(order.placedAt)
  const estDeliveryMin = new Date(startDate.getTime() + 6 * 24 * 60 * 60 * 1000)
  const estDeliveryMax = new Date(startDate.getTime() + 7 * 24 * 60 * 60 * 1000)

  const formatShort = (d) => {
    return d.toLocaleString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
  }

  const formatFull = (d) => {
    return d.toLocaleString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
  }

  const stepTimestamps = [
    formatShort(startDate),
    formatShort(new Date(startDate.getTime() + 1 * 24 * 60 * 60 * 1000)),
    formatShort(new Date(startDate.getTime() + 3 * 24 * 60 * 60 * 1000)),
    formatShort(new Date(startDate.getTime() + 6 * 24 * 60 * 60 * 1000)),
    formatShort(estDeliveryMax),
  ]

  const steps = [
    { label: 'Order Placed', icon: '✓', key: 'placed' },
    { label: 'Processing', icon: '⚡', key: 'processing' },
    { label: 'Shipped', icon: '🚚', key: 'shipped' },
    { label: 'Out for Delivery', icon: '📍', key: 'out_for_delivery' },
    { label: 'Delivered', icon: '🎉', key: 'delivered' },
  ]

  const getStepIndex = (status) => {
    const s = (status || '').toLowerCase()
    if (s.includes('delivered')) return 4
    if (s.includes('out')) return 3
    if (s.includes('shipped')) return 2
    if (s.includes('processing')) return 1
    return 0
  }

  const currentStep = getStepIndex(currentStatus)
  const progressPercent = (currentStep / (steps.length - 1)) * 100

  const handleMouseMove = (e) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const centerX = rect.width / 2
    const centerY = rect.height / 2

    const rotateX = ((y - centerY) / centerY) * -3
    const rotateY = ((x - centerX) / centerX) * 3

    cardRef.current.style.setProperty('--rotateX', `${rotateX}deg`)
    cardRef.current.style.setProperty('--rotateY', `${rotateY}deg`)
  }

  const handleMouseLeave = () => {
    if (!cardRef.current) return
    cardRef.current.style.setProperty('--rotateX', '0deg')
    cardRef.current.style.setProperty('--rotateY', '0deg')
  }

  return (
    <article
      ref={cardRef}
      className="order-card-3d active-tracking-card"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="order-header-row">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <strong style={{ fontSize: '1.2rem', color: '#10203a' }}>{order.orderNo}</strong>
            <span className="live-pill-tag">LIVE TRACKING</span>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#166534', background: '#dcfce7', padding: '0.2rem 0.65rem', borderRadius: '999px' }}>
              🇮🇳 Estimated Delivery: 6–7 Days ({formatShort(estDeliveryMin)} – {formatShort(estDeliveryMax)})
            </span>
          </div>
          <div className="muted" style={{ fontSize: '0.82rem', marginTop: '0.25rem' }}>
            Placed on: <strong>{formatFull(startDate)}</strong>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <button
            type="button"
            className={`order-notif-btn ${notifActive ? 'active' : ''}`}
            onClick={handleToggleNotif}
            title={notifActive ? 'Live notifications active. Click to mute' : 'Click to enable live notifications'}
          >
            {notifActive ? '🔔 Notifs On' : '🔕 Notify Me'}
          </button>

          <span className="order-status-pill active-pill">
            ⚡ {currentStatus}
          </span>
        </div>
      </div>

      {/* Items & Amount Summary */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0.85rem 0' }}>
        <div className="order-items-grid">
          {order.items.map((item, idx) => (
            <img
              key={idx}
              src={item.image}
              alt={item.name}
              className="order-item-thumb"
              title={`${item.name} (x${item.quantity})`}
            />
          ))}
        </div>

        <div style={{ textAlign: 'right' }}>
          <span className="muted" style={{ fontSize: '0.85rem' }}>{order.items.length} item(s) • {order.paymentMethod}</span>
          <div style={{ fontSize: '1.45rem', fontWeight: 900, marginTop: '0.2rem', color: '#10203a' }}>
            {formatINR(order.total)}
          </div>
        </div>
      </div>

      {/* 3D Visual Tracking Stepper Timeline */}
      <div className="order-tracking-section">
        <div className="tracking-stepper-timeline">
          <div className="tracking-stepper-line">
            <div className="tracking-stepper-line-progress" style={{ width: `${progressPercent}%` }}></div>
          </div>

          <div className="tracking-stepper-steps">
            {steps.map((step, idx) => {
              const isCompleted = idx < currentStep
              const isCurrent = idx === currentStep
              return (
                <div
                  key={step.key}
                  className={`tracking-step-node ${isCompleted ? 'completed' : ''} ${isCurrent ? 'active' : ''}`}
                >
                  <div className="step-circle">
                    {isCompleted ? '✓' : step.icon}
                  </div>
                  <div className="step-label">{step.label}</div>
                </div>
              )
            })}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.25rem' }}>
          <button
            type="button"
            className="btn-details-toggle"
            onClick={() => setExpandedTracking(!expandedTracking)}
          >
            {expandedTracking ? '▲ Hide Live Courier Log' : '▼ Live Courier Logs & Receipt'}
          </button>

          <button
            type="button"
            className="btn-clear-3d"
            style={{ width: 'auto', padding: '0.4rem 0.95rem', fontSize: '0.82rem', borderColor: 'rgba(225, 29, 72, 0.25)', color: '#e11d48' }}
            onClick={() => onCancelOrder(order.id)}
          >
            ✕ Cancel Order
          </button>
        </div>

        {expandedTracking && (
          <div className="tracking-expanded-box">
            <div style={{ fontWeight: 800, fontSize: '0.9rem', marginBottom: '0.5rem', color: '#10203a' }}>
              📦 Carrier Live Log (BlueDart Express #BD-{order.id.replace('ORD-', '')})
            </div>
            <ul className="tracking-log-list">
              <li className="log-item done">
                <span className="log-dot">✓</span>
                <div>
                  <strong>Order Confirmed & Payment Verified</strong>
                  <div className="muted" style={{ fontSize: '0.78rem' }}>{stepTimestamps[0]}</div>
                </div>
              </li>
              <li className={`log-item ${currentStep >= 1 ? 'done' : ''}`}>
                <span className="log-dot">{currentStep >= 1 ? '✓' : '•'}</span>
                <div>
                  <strong>Packed at Fulfillment Warehouse (Hyderabad Hub)</strong>
                  <div className="muted" style={{ fontSize: '0.78rem' }}>{stepTimestamps[1]}</div>
                </div>
              </li>
              <li className={`log-item ${currentStep >= 2 ? 'done' : ''}`}>
                <span className="log-dot">{currentStep >= 2 ? '✓' : '•'}</span>
                <div>
                  <strong>In Transit with Courier Air Cargo</strong>
                  <div className="muted" style={{ fontSize: '0.78rem' }}>{stepTimestamps[2]}</div>
                </div>
              </li>
              <li className={`log-item ${currentStep >= 3 ? 'done' : ''}`}>
                <span className="log-dot">{currentStep >= 3 ? '✓' : '•'}</span>
                <div>
                  <strong>Out for Delivery — Driver Assigned</strong>
                  <div className="muted" style={{ fontSize: '0.78rem' }}>{stepTimestamps[3]}</div>
                </div>
              </li>
              <li className={`log-item ${currentStep >= 4 ? 'done' : ''}`}>
                <span className="log-dot">{currentStep >= 4 ? '✓' : '•'}</span>
                <div>
                  <strong>Delivered to Customer</strong>
                  <div className="muted" style={{ fontSize: '0.78rem' }}>{stepTimestamps[4]}</div>
                </div>
              </li>
            </ul>
          </div>
        )}
      </div>
    </article>
  )
}

/* ==========================================================================
   PAST / OLD DELIVERED ORDER CARD (COMPACT DEDICATED HISTORICAL LAYOUT)
   ========================================================================== */
function PastOrderCard({ order, onDeleteOrder, onShowReceipt, onTriggerToast }) {
  const cart = useCartContext()
  const [showPastLogs, setShowPastLogs] = useState(false)

  const handleBuyAgain = () => {
    order.items.forEach((item) => {
      cart.addToCart({
        id: item.id,
        name: item.name,
        price: item.price,
        image: item.image,
        stock: true,
      })
    })
    onTriggerToast(`🛒 Re-added ${order.items.length} item(s) from order ${order.orderNo} to your cart!`)
  }

  const deliveredDate = new Date(new Date(order.placedAt).getTime() + 7 * 24 * 60 * 60 * 1000)
  const deliveredFormatted = deliveredDate.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  return (
    <article className="past-order-card-compact">
      <div className="past-card-top-row">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <strong className="past-order-number">{order.orderNo}</strong>
            <span className="past-delivered-badge">✅ Delivered {deliveredFormatted}</span>
          </div>
          <div className="muted" style={{ fontSize: '0.8rem', marginTop: '0.2rem' }}>
            Payment: <strong>{order.paymentMethod}</strong> • {order.items.length} item(s)
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#10203a' }}>
            {formatINR(order.total)}
          </div>
        </div>
      </div>

      {/* Item Thumbnails & Titles */}
      <div className="past-card-items-wrap">
        {order.items.map((item, idx) => (
          <div key={idx} className="past-item-row">
            <img src={item.image} alt={item.name} className="past-item-thumb" />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="past-item-name">{item.name}</div>
              <div className="muted" style={{ fontSize: '0.78rem' }}>
                Qty: {item.quantity} • {formatINR(item.price)} each
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Actions Toolbar */}
      <div className="past-card-actions-bar">
        <button
          type="button"
          className="btn-buy-again"
          onClick={handleBuyAgain}
        >
          🔄 Buy Again
        </button>

        <button
          type="button"
          className="btn-view-receipt"
          onClick={() => onShowReceipt(order)}
        >
          📄 View Receipt
        </button>

        <button
          type="button"
          className="btn-toggle-subtle"
          onClick={() => setShowPastLogs(!showPastLogs)}
        >
          {showPastLogs ? '▲ Hide Delivery History' : '▼ Delivery History'}
        </button>

        <button
          type="button"
          className="btn-delete-subtle"
          onClick={() => onDeleteOrder(order.id)}
          title="Delete this past order record"
        >
          🗑️
        </button>
      </div>

      {/* Collapsible Past Delivery Logs Drawer */}
      {showPastLogs && (
        <div className="past-logs-drawer">
          <div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: '0.4rem', color: '#475569' }}>
            📦 Delivery Archive (Courier: BlueDart #BD-{order.id.replace('ORD-', '')})
          </div>
          <ul className="past-log-simple-list">
            <li>✅ <strong>Order Placed:</strong> {new Date(order.placedAt).toLocaleString('en-IN')}</li>
            <li>✅ <strong>Packed & Dispatched:</strong> Hyderabad Hub</li>
            <li>✅ <strong>Out for Delivery & Delivered:</strong> {deliveredFormatted}</li>
          </ul>
        </div>
      )}
    </article>
  )
}

/* ==========================================================================
   CANCELLED ORDER CARD
   ========================================================================== */
function CancelledOrderCard({ order, onDeleteOrder }) {
  return (
    <article className="order-card-3d cancelled-card">
      <div className="order-header-row">
        <div>
          <strong style={{ fontSize: '1.15rem' }}>{order.orderNo}</strong>
          <div className="muted" style={{ fontSize: '0.82rem', marginTop: '0.15rem' }}>
            Placed: {new Date(order.placedAt).toLocaleString('en-IN')}
          </div>
        </div>
        <span className="order-status-pill cancelled">❌ Cancelled</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0.75rem 0' }}>
        <div className="order-items-grid">
          {order.items.map((item, idx) => (
            <img key={idx} src={item.image} alt={item.name} className="order-item-thumb" />
          ))}
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>{formatINR(order.total)}</div>
        </div>
      </div>

      <div className="order-cancelled-box">
        <span>❌ Order has been cancelled. Full refund of {formatINR(order.total)} will be credited back to your {order.paymentMethod} account within 2-3 business days.</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.75rem' }}>
        <button
          type="button"
          className="btn-clear-3d"
          style={{ width: 'auto', padding: '0.35rem 0.85rem', fontSize: '0.8rem', color: '#e11d48' }}
          onClick={() => onDeleteOrder(order.id)}
        >
          🗑️ Delete Record
        </button>
      </div>
    </article>
  )
}

/* ==========================================================================
   ITEMIZED RECEIPT MODAL COMPONENT
   ========================================================================== */
function ReceiptModal({ order, onClose }) {
  const handlePrint = () => {
    window.print()
  }

  const subtotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <div className="receipt-modal-backdrop" onClick={onClose}>
      <div className="receipt-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="receipt-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '1.5rem' }}>🧾</span>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#10203a' }}>Tax Invoice & Order Receipt</h3>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Order ID: {order.orderNo}</div>
            </div>
          </div>
          <button type="button" className="toast-close" style={{ color: '#0f172a' }} onClick={onClose}>✕</button>
        </div>

        <div className="receipt-modal-body">
          <div className="receipt-info-grid">
            <div>
              <div className="receipt-label">Customer Details:</div>
              <strong style={{ color: '#0f172a' }}>{order.customerName}</strong>
              <div style={{ fontSize: '0.82rem', color: '#475569' }}>{order.customerPhone}</div>
              <div style={{ fontSize: '0.82rem', color: '#475569', marginTop: '0.2rem' }}>{order.shippingAddress}</div>
            </div>
            <div>
              <div className="receipt-label">Order Details:</div>
              <div style={{ fontSize: '0.82rem', color: '#475569' }}>Date: {new Date(order.placedAt).toLocaleDateString('en-IN')}</div>
              <div style={{ fontSize: '0.82rem', color: '#475569' }}>Payment: {order.paymentMethod}</div>
              <div style={{ fontSize: '0.82rem', color: '#16a34a', fontWeight: 700, marginTop: '0.2rem' }}>Status: {order.paymentStatus}</div>
            </div>
          </div>

          <table className="receipt-table">
            <thead>
              <tr>
                <th>Item Description</th>
                <th style={{ textAlign: 'center' }}>Qty</th>
                <th style={{ textAlign: 'right' }}>Price</th>
                <th style={{ textAlign: 'right' }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, idx) => (
                <tr key={idx}>
                  <td>{item.name}</td>
                  <td style={{ textAlign: 'center' }}>{item.quantity}</td>
                  <td style={{ textAlign: 'right' }}>{formatINR(item.price)}</td>
                  <td style={{ textAlign: 'right' }}>{formatINR(item.price * item.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="receipt-summary-box">
            <div className="receipt-summary-row">
              <span>Subtotal:</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="receipt-summary-row">
              <span>Shipping Fee:</span>
              <span>{order.shippingCharge === 0 ? 'FREE' : formatINR(order.shippingCharge)}</span>
            </div>
            {order.codFee > 0 && (
              <div className="receipt-summary-row">
                <span>COD Handling Fee:</span>
                <span>{formatINR(order.codFee)}</span>
              </div>
            )}
            <div className="receipt-summary-row grand-total">
              <span>Grand Total Paid:</span>
              <span>{formatINR(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="receipt-modal-footer">
          <button type="button" className="btn-print-receipt" onClick={handlePrint}>
            🖨️ Print / Save Receipt
          </button>
          <button type="button" className="btn-close-receipt" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
