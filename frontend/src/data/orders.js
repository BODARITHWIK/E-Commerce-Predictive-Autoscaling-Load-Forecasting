const STORAGE_KEY = 'serc-orders'

export const SAMPLE_ORDERS = [
  {
    id: 'ORD-17218990000',
    orderNo: '#579130',
    placedAt: new Date(Date.now() - 25 * 1000).toISOString(),
    status: 'Cancelled',
    paymentMethod: 'Cash on Delivery (COD)',
    paymentStatus: 'Cancelled (No Payment Collected)',
    upiId: '',
    cardLast4: '',
    bankName: '',
    shippingAddress: 'K L Deemed to be University, Green Fields, Vaddeswaram, Guntur, AP - 522502',
    customerPhone: '+91 63009933175',
    customerName: 'Rithwik',
    customerEmail: 'bodarithwik416@gmail.com',
    shippingMethod: 'Express Courier',
    total: 863,
    shippingCharge: 0,
    codFee: 15,
    items: [
      {
        id: 70,
        name: 'Carrier 1.5 Ton 5 Star Smart AI Flexicool AC',
        price: 848,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1581094288338-2314dddb7ece?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    id: 'ORD-17218540001',
    orderNo: '#638421',
    placedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'Cancelled',
    paymentMethod: 'UPI (Paytm - 63009933175@paytm)',
    paymentStatus: 'Refunded to UPI ✅',
    upiId: '63009933175@paytm',
    cardLast4: '',
    bankName: '',
    shippingAddress: 'K L Deemed to be University, Green Fields, Vaddeswaram, Guntur, AP - 522502',
    customerPhone: '+91 63009933175',
    customerName: 'Rithwik',
    customerEmail: 'bodarithwik416@gmail.com',
    shippingMethod: 'Express Courier',
    total: 1199,
    shippingCharge: 0,
    codFee: 0,
    items: [
      {
        id: 6,
        name: 'Galaxy S24 Ultra 5G Smartphone',
        price: 1199,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    id: 'ORD-17218690002',
    orderNo: '#491028',
    placedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'Cancelled',
    paymentMethod: 'Credit Card (Ending in 6789)',
    paymentStatus: 'Refund Processing 🔄',
    upiId: '',
    cardLast4: '6789',
    bankName: 'HDFC Bank',
    shippingAddress: 'K L Deemed to be University, Green Fields, Vaddeswaram, Guntur, AP - 522502',
    customerPhone: '+91 63009933175',
    customerName: 'Rithwik',
    customerEmail: 'bodarithwik416@gmail.com',
    shippingMethod: 'Express Courier',
    total: 326,
    shippingCharge: 0,
    codFee: 0,
    items: [
      {
        id: 1,
        name: 'Urban Leather Biker Jacket',
        price: 189,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80',
      },
      {
        id: 76,
        name: 'AirFlex Lightweight Running Shoes',
        price: 137,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    id: 'ORD-17218820003',
    orderNo: '#812903',
    placedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    status: 'Cancelled',
    paymentMethod: 'Cash on Delivery (COD)',
    paymentStatus: 'Cancelled (No Payment Collected)',
    upiId: '',
    cardLast4: '',
    bankName: '',
    shippingAddress: 'K L Deemed to be University, Green Fields, Vaddeswaram, Guntur, AP - 522502',
    customerPhone: '+91 63009933175',
    customerName: 'Rithwik',
    customerEmail: 'bodarithwik416@gmail.com',
    shippingMethod: 'Express Courier',
    total: 465,
    shippingCharge: 0,
    codFee: 15,
    items: [
      {
        id: 70,
        name: 'Carrier 1.5 Ton 5 Star Smart AI Flexicool AC',
        price: 450,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1581094288338-2314dddb7ece?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    id: 'ORD-17218310004',
    orderNo: '#109248',
    placedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'Cancelled',
    paymentMethod: 'Net Banking (HDFC Bank)',
    paymentStatus: 'Refund Processing 🔄',
    upiId: '',
    cardLast4: '',
    bankName: 'HDFC Bank',
    shippingAddress: 'K L Deemed to be University, Green Fields, Vaddeswaram, Guntur, AP - 522502',
    customerPhone: '+91 63009933175',
    customerName: 'Rithwik',
    customerEmail: 'bodarithwik416@gmail.com',
    shippingMethod: 'Express Courier',
    total: 104,
    shippingCharge: 49,
    codFee: 0,
    items: [
      {
        id: 21,
        name: 'Minimalist Ceramic Vase Set (3-Piece)',
        price: 55,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1612196808214-b7e239e5f6b7?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    id: 'ORD-17218150005',
    orderNo: '#294015',
    placedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'Cancelled',
    paymentMethod: 'UPI (Google Pay - merchant@okicici)',
    paymentStatus: 'Refunded to UPI ✅',
    upiId: 'merchant@okicici',
    cardLast4: '',
    bankName: '',
    shippingAddress: 'K L Deemed to be University, Green Fields, Vaddeswaram, Guntur, AP - 522502',
    customerPhone: '+91 63009933175',
    customerName: 'Rithwik',
    customerEmail: 'bodarithwik416@gmail.com',
    shippingMethod: 'Express Courier',
    total: 85,
    shippingCharge: 0,
    codFee: 0,
    items: [
      {
        id: 3,
        name: 'Premium Cotton Oversized Hoodie',
        price: 85,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    id: 'ORD-17218010006',
    orderNo: '#771824',
    placedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'Cancelled',
    paymentMethod: 'Credit Card (Ending in 6789)',
    paymentStatus: 'Refund Processing 🔄',
    upiId: '',
    cardLast4: '6789',
    bankName: 'HDFC Bank',
    shippingAddress: 'K L Deemed to be University, Green Fields, Vaddeswaram, Guntur, AP - 522502',
    customerPhone: '+91 63009933175',
    customerName: 'Rithwik',
    customerEmail: 'bodarithwik416@gmail.com',
    shippingMethod: 'Express Courier',
    total: 149,
    shippingCharge: 0,
    codFee: 0,
    items: [
      {
        id: 14,
        name: 'Smart AI Touch Home Hub',
        price: 149,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1558089687-f282ffcbc126?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
]

function canUseStorage() {
  return typeof window !== 'undefined' && Boolean(window.localStorage)
}

export function loadOrders() {
  if (!canUseStorage()) {
    return SAMPLE_ORDERS
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_ORDERS))
      return SAMPLE_ORDERS
    }
    const parsed = JSON.parse(raw)
    // If stored array is empty or lacks sample orders, seed default sample orders
    if (!Array.isArray(parsed) || parsed.length === 0) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_ORDERS))
      return SAMPLE_ORDERS
    }
    
    // Automatically convert legacy delivery strings to 6 to 7 Days standard delivery
    return parsed.map((ord) => {
      if (ord.estimatedDelivery && (ord.estimatedDelivery.includes('5 to 10') || ord.estimatedDelivery.includes('5–10'))) {
        return { ...ord, estimatedDelivery: '6 to 7 Days (India Standard Express)' }
      }
      return ord
    })
  } catch {
    return SAMPLE_ORDERS
  }
}

export function resetSampleOrders() {
  saveOrders(SAMPLE_ORDERS)
  addOrderNotification({
    title: 'Sample Order History Loaded ✨',
    message: 'Loaded 6 demo orders (Active + Cancelled) with live tracking & refund status.',
    type: 'system',
  })
  return SAMPLE_ORDERS
}

export function saveOrders(orders) {
  if (!canUseStorage()) {
    return
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders))
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('serc-orders-updated'))
  }
}

export function getDynamicOrderStatus(order) {
  if (!order) return 'Processing'
  if (order.status === 'Cancelled') return 'Cancelled'
  if (order.status === 'Delivered') return 'Delivered'

  // Respect explicitly set statuses on sample orders
  if (order.status === 'Shipped' || order.status === 'Out for Delivery') {
    return order.status
  }

  const elapsedMs = Date.now() - new Date(order.placedAt).getTime()
  const elapsedDays = elapsedMs / (1000 * 60 * 60 * 24)

  // Check if Fast Demo Simulation mode is toggled in localStorage
  const isFastDemo = typeof window !== 'undefined' && window.localStorage.getItem('serc-fast-demo-tracking') === 'true'

  if (isFastDemo) {
    const elapsedSec = elapsedMs / 1000
    if (elapsedSec < 15) return 'Processing'
    if (elapsedSec < 45) return 'Shipped'
    if (elapsedSec < 90) return 'Out for Delivery'
    return 'Delivered'
  }

  // Real 7-Day Timeline Progression (Standard India Express):
  // Day 0 – Day 1.5: Order Placed & Warehouse Processing
  // Day 1.5 – Day 4.5: In Transit with Air/Surface Courier (Shipped)
  // Day 4.5 – Day 6.5: Local Hub Delivery Executive Assigned (Out for Delivery)
  // Day 6.5+: Delivered (Moved to History)
  if (elapsedDays < 1.5) return 'Processing'
  if (elapsedDays < 4.5) return 'Shipped'
  if (elapsedDays < 6.5) return 'Out for Delivery'
  return 'Delivered'
}

export function isOrderNotificationEnabled(orderId) {
  if (!canUseStorage()) return true
  return window.localStorage.getItem(`serc-notif-pref-${orderId}`) !== 'false'
}

export function toggleOrderNotification(orderId) {
  if (!canUseStorage()) return false
  const current = isOrderNotificationEnabled(orderId)
  window.localStorage.setItem(`serc-notif-pref-${orderId}`, current ? 'false' : 'true')
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('serc-notifications-updated'))
  }
  return !current
}

const NOTIF_KEY = 'serc-order-notifications'

export function loadNotifications() {
  if (!canUseStorage()) return []
  try {
    const raw = window.localStorage.getItem(NOTIF_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveNotifications(notifs) {
  if (!canUseStorage()) return
  window.localStorage.setItem(NOTIF_KEY, JSON.stringify(notifs))
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('serc-notifications-updated'))
  }
}

export function addOrderNotification(notif) {
  const existing = loadNotifications()
  const item = {
    id: Date.now() + Math.floor(Math.random() * 1000),
    timestamp: new Date().toISOString(),
    read: false,
    ...notif
  }
  const updated = [item, ...existing].slice(0, 20)
  saveNotifications(updated)
  return updated
}

export function markNotificationsAsRead() {
  const existing = loadNotifications()
  const updated = existing.map((n) => ({ ...n, read: true }))
  saveNotifications(updated)
  return updated
}

export function clearNotifications() {
  saveNotifications([])
  return []
}

export function createOrderFromCart(items, details = {}) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const shippingFee = subtotal > 2000 ? 0 : 49
  const codFee = details.codFee !== undefined ? details.codFee : (details.paymentMethod && details.paymentMethod.includes('Cash on Delivery') ? 15 : 0)
  const orderNo = `#${String(Math.floor(Math.random() * 900000) + 100000)}`

  const order = {
    id: `ORD-${Date.now()}`,
    orderNo: orderNo,
    placedAt: new Date().toISOString(),
    status: 'Processing',
    paymentMethod: details.paymentMethod || 'UPI App',
    paymentStatus: details.paymentMethod && details.paymentMethod.includes('Cash on Delivery') ? 'Pending COD' : 'Paid ✅',
    upiId: details.upiId || '',
    cardLast4: details.cardLast4 || '',
    bankName: details.bankName || '',
    shippingAddress: details.shippingAddress || 'K L Deemed to be University, Green Fields, Vaddeswaram, Guntur District, AP (522502)',
    customerPhone: details.customerPhone || '+91 63009933175',
    customerName: details.customerName || 'Rithwik',
    customerEmail: details.customerEmail || 'bodarithwik416@gmail.com',
    shippingMethod: 'Express Courier',
    estimatedDelivery: '6 to 7 Days (India Standard Express)',
    total: subtotal > 0 ? subtotal + shippingFee + codFee : 0,
    shippingCharge: shippingFee,
    codFee: codFee,
    items: items.map((item) => ({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      image: item.image,
    })),
  }

  const orders = [order, ...loadOrders()]
  saveOrders(orders)

  // Trigger Order Notification
  addOrderNotification({
    title: `Order ${orderNo} Placed 🎉`,
    message: `Payment via ${order.paymentMethod} confirmed! Total ₹${order.total}. Live tracking enabled!`,
    type: 'order_placed',
    orderId: order.id,
  })

  return order
}

export function cancelOrder(orderId) {
  const orders = loadOrders()
  const target = orders.find((o) => o.id === orderId)
  const updated = orders.map((ord) => (ord.id === orderId ? { ...ord, status: 'Cancelled' } : ord))
  saveOrders(updated)

  if (target) {
    addOrderNotification({
      title: `Order ${target.orderNo || target.id} Cancelled ⚠️`,
      message: `Refund of ₹${target.total} has been initiated to your ${target.paymentMethod} account.`,
      type: 'order_cancelled',
      orderId: target.id,
    })
  }

  return updated
}

export function deleteOrder(orderId) {
  const orders = loadOrders()
  const updated = orders.filter((ord) => ord.id !== orderId)
  saveOrders(updated)
  return updated
}

export function clearCancelledOrders() {
  const orders = loadOrders()
  const updated = orders.filter((ord) => ord.status !== 'Cancelled')
  saveOrders(updated)

  addOrderNotification({
    title: 'Order History Cleaned 🧹',
    message: 'Cancelled order records have been cleared from your history.',
    type: 'system',
  })

  return updated
}

export function cancelAllOrdersByEmail(email = 'bodarithwik416@gmail.com') {
  const orders = loadOrders()
  let count = 0
  const updated = orders.map((ord) => {
    const ordEmail = (ord.customerEmail || 'bodarithwik416@gmail.com').toLowerCase()
    if ((ordEmail === email.toLowerCase() || email === '*') && ord.status !== 'Cancelled') {
      count++
      return {
        ...ord,
        status: 'Cancelled',
        paymentStatus: ord.paymentMethod.includes('Cash on Delivery')
          ? 'Cancelled (No Payment Collected)'
          : 'Refund Processing 🔄',
      }
    }
    return ord
  })

  saveOrders(updated)

  addOrderNotification({
    title: `All Orders Cancelled ⚠️`,
    message: `All ${count > 0 ? count : 'existing'} orders for ${email} have been cancelled. Refund initiated!`,
    type: 'order_cancelled',
  })

  return updated
}


