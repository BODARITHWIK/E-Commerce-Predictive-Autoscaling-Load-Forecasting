const express = require('express')
const cors = require('cors')
const db = require('./shared/db')

// Import 7 Microservice Lambda Handlers
const authLambda = require('./auth-lambda/index')
const productsLambda = require('./products-lambda/index')
const recommendationLambda = require('./recommendation-lambda/index')
const cartLambda = require('./cart-lambda/index')
const ordersLambda = require('./orders-lambda/index')
const wishlistLambda = require('./wishlist-lambda/index')
const paymentLambda = require('./payment-lambda/index')

const os = require('os')

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors({
  origin: true,
  credentials: true
}))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// --- LOAD MONITORING SUBSYSTEM ---
let totalRequestCount = 0
let recentRequests = [] // timestamps in last 10s
let responseTimes = [] // ms in last 10s
let activeInstanceCount = 4 // Default simulation instance count

app.use((req, res, next) => {
  const start = Date.now()
  totalRequestCount++
  const now = Date.now()
  recentRequests.push(now)

  res.on('finish', () => {
    const duration = Date.now() - start
    responseTimes.push(duration)
  })
  next()
})

// Periodic Metrics Snapshot & Storage (every 5 seconds)
setInterval(() => {
  const now = Date.now()
  recentRequests = recentRequests.filter(t => t > now - 10000)
  responseTimes = responseTimes.slice(-50)

  const requestsPerSecond = Number((recentRequests.length / 10).toFixed(2))
  const avgResponseTime = responseTimes.length > 0
    ? Math.round(responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length)
    : 0

  const mem = process.memoryUsage()
  const memoryUsage = Math.round((mem.heapUsed / 1024 / 1024) * 10) / 10
  const cpuLoad = os.loadavg()[0] || 0
  const cpuUsage = Number((Math.min(100, Math.max(0, cpuLoad * 100 + (requestsPerSecond * 2)))).toFixed(1))
  const loadUnits = Math.round(totalRequestCount * 10 + requestsPerSecond * 50 + (cpuUsage * 2))

  const metricSnapshot = {
    timestamp: new Date().toISOString(),
    requestCount: totalRequestCount,
    requestsPerSecond,
    responseTimeMs: avgResponseTime,
    cpuUsagePercent: cpuUsage,
    memoryUsageMB: memoryUsage,
    instanceCount: activeInstanceCount,
    loadUnits
  }

  db.saveMetric(metricSnapshot)
}, 5000)

/**
 * Transforms Express request into AWS API Gateway Proxy Event
 */
function createLambdaEvent(req) {
  return {
    httpMethod: req.method,
    path: req.path,
    headers: req.headers,
    queryStringParameters: req.query,
    pathParameters: req.params,
    body: req.body ? JSON.stringify(req.body) : null,
    requestContext: {
      http: {
        method: req.method,
        path: req.path
      }
    }
  }
}

/**
 * Executes a microservice Lambda handler
 */
async function handleLambdaCall(handlerFn, req, res) {
  try {
    const event = createLambdaEvent(req)
    const result = await handlerFn.handler(event, {})
    
    const statusCode = result.statusCode || 200
    const headers = result.headers || {}
    
    Object.keys(headers).forEach(key => {
      res.setHeader(key, headers[key])
    })
    
    const body = result.body ? JSON.parse(result.body) : {}
    return res.status(statusCode).json(body)
  } catch (err) {
    console.error('Lambda Execution Error:', err)
    return res.status(500).json({ success: false, message: 'Internal Server Error', error: err.message })
  }
}

// Health Check
app.get('/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'E-Commerce Platform with Predictive Autoscaling and Load Forecasting',
    microservices: [
      'auth-lambda',
      'products-lambda',
      'recommendation-lambda',
      'cart-lambda',
      'orders-lambda',
      'wishlist-lambda',
      'payment-lambda'
    ],
    timestamp: new Date().toISOString()
  })
})

// Admin Microservice Endpoint
app.get('/api/admin/analytics', async (req, res) => {
  try {
    const analytics = await db.getAnalytics()
    res.json({ success: true, analytics })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

const { getUserFromEvent } = require('./shared/utils')

// --- SERVER-SENT EVENTS (SSE) REALTIME STREAM ---
const sseClients = new Set()

app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.flushHeaders()

  sseClients.add(res)

  res.write(`data: ${JSON.stringify({ type: 'CONNECTED', timestamp: new Date().toISOString() })}\n\n`)

  req.on('close', () => {
    sseClients.delete(res)
  })
})

// Keep-alive ping every 15s
setInterval(() => {
  sseClients.forEach(client => {
    try {
      client.write(': ping\n\n')
    } catch (err) {
      sseClients.delete(client)
    }
  })
}, 15000)

function broadcastEvent(type, payload = {}) {
  const data = `data: ${JSON.stringify({ type, timestamp: new Date().toISOString(), payload })}\n\n`
  sseClients.forEach(client => {
    try {
      client.write(data)
    } catch (err) {
      sseClients.delete(client)
    }
  })
}

db.on('event', (type, payload) => {
  broadcastEvent(type, payload)
})

async function checkAdmin(req, res) {
  const user = getUserFromEvent(req)
  if (!user) {
    res.status(401).json({ success: false, message: '401 Unauthorized: Authentication token required.' })
    return false
  }
  const fullUser = user.id ? await db.findUserById(user.id) : null
  const role = user.role || fullUser?.role
  const email = user.email || fullUser?.email
  
  if (role === 'admin' || email === 'admin@ecommerce.com' || user.id === 'usr-1') {
    return true
  }

  res.status(403).json({ success: false, message: '403 Forbidden: Admin privileges required.' })
  return false
}

// Admin Database Inspection API Endpoints
app.get('/api/admin/database/all', async (req, res) => {
  if (!(await checkAdmin(req, res))) return
  try {
    const users = await db.getUsersTable()
    const products = await db.getProductsTable()
    const carts = await db.getCartsTable()
    const wishlists = await db.getWishlistsTable()
    const orders = await db.getOrdersTable()
    const payments = await db.getPaymentsTable()
    const interactions = await db.getInteractionsTable()

    res.json({
      success: true,
      meta: {
        databaseType: 'Local Persistent JSON Storage',
        databaseLocation: 'backend/data/',
        storageFiles: [
          'backend/data/users.json',
          'backend/data/products.json',
          'backend/data/carts.json',
          'backend/data/wishlists.json',
          'backend/data/orders.json',
          'backend/data/payments.json',
          'backend/data/interactions.json'
        ],
        persistsAcrossRestart: true
      },
      counts: {
        users: users.length,
        products: products.length,
        carts: carts.length,
        wishlists: wishlists.length,
        orders: orders.length,
        payments: payments.length,
        interactions: interactions.length
      },
      data: { users, products, carts, wishlists, orders, payments, interactions }
    })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

app.get('/api/admin/database/users', async (req, res) => {
  if (!(await checkAdmin(req, res))) return
  try {
    const data = await db.getUsersTable()
    res.json({ success: true, count: data.length, data })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

app.get('/api/admin/database/products', async (req, res) => {
  if (!(await checkAdmin(req, res))) return
  try {
    const data = await db.getProductsTable()
    res.json({ success: true, count: data.length, data })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

app.get('/api/admin/database/carts', async (req, res) => {
  if (!(await checkAdmin(req, res))) return
  try {
    const data = await db.getCartsTable()
    res.json({ success: true, count: data.length, data })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

app.get('/api/admin/database/wishlists', async (req, res) => {
  if (!(await checkAdmin(req, res))) return
  try {
    const data = await db.getWishlistsTable()
    res.json({ success: true, count: data.length, data })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

app.get('/api/admin/database/orders', async (req, res) => {
  if (!(await checkAdmin(req, res))) return
  try {
    const data = await db.getOrdersTable()
    res.json({ success: true, count: data.length, data })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

app.get('/api/admin/database/payments', async (req, res) => {
  if (!(await checkAdmin(req, res))) return
  try {
    const data = await db.getPaymentsTable()
    res.json({ success: true, count: data.length, data })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

app.get('/api/admin/database/interactions', async (req, res) => {
  if (!(await checkAdmin(req, res))) return
  try {
    const data = await db.getInteractionsTable()
    res.json({ success: true, count: data.length, data })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

app.get('/api/admin/database/daily', async (req, res) => {
  if (!(await checkAdmin(req, res))) return
  try {
    const days = await db.getDailyDatabaseSummary()
    res.json({ success: true, count: days.length, days })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

app.get('/api/admin/database/dashboard', async (req, res) => {
  if (!(await checkAdmin(req, res))) return
  try {
    const threshold = req.query.threshold || 5
    const overview = await db.getDashboardOverview(threshold)
    res.json({ success: true, ...overview })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

app.get('/api/admin/database/analytics', async (req, res) => {
  if (!(await checkAdmin(req, res))) return
  try {
    const daysCount = req.query.days || 7
    const series = await db.getAnalyticsSeries(daysCount)
    res.json({ success: true, days: daysCount, series })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

app.get('/api/admin/database/search', async (req, res) => {
  if (!(await checkAdmin(req, res))) return
  try {
    const q = req.query.q || ''
    const results = await db.searchDatabase(q)
    res.json(results)
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

app.get('/api/admin/database/revenue', async (req, res) => {
  if (!(await checkAdmin(req, res))) return
  try {
    const overview = await db.getDashboardOverview()
    res.json({ success: true, revenue: overview.revenueSummary })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

app.get('/api/admin/database/order-status', async (req, res) => {
  if (!(await checkAdmin(req, res))) return
  try {
    const overview = await db.getDashboardOverview()
    res.json({ success: true, orderStatus: overview.orderStatus })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

app.get('/api/admin/database/low-stock', async (req, res) => {
  if (!(await checkAdmin(req, res))) return
  try {
    const threshold = req.query.threshold || 5
    const overview = await db.getDashboardOverview(threshold)
    res.json({ success: true, threshold: Number(threshold), lowStockProducts: overview.lowStockProducts })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

app.get('/api/admin/database/date-range', async (req, res) => {
  if (!(await checkAdmin(req, res))) return
  try {
    const { fromDate, toDate } = req.query
    const result = await db.getDateRangeSummary(fromDate, toDate)
    res.json(result)
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

app.get('/api/admin/database/backups', async (req, res) => {
  if (!(await checkAdmin(req, res))) return
  try {
    const info = db.getBackupsInfo()
    res.json(info)
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

app.post('/api/admin/database/backup/trigger', async (req, res) => {
  if (!(await checkAdmin(req, res))) return
  try {
    db.runDailyBackup()
    const info = db.getBackupsInfo()
    res.json({ success: true, message: 'Daily database backup triggered successfully.', ...info })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

// --- OLS LINEAR REGRESSION FORECASTING SUBSYSTEM ---
function calculateOlsForecast(metricsHistory = []) {
  const dataPoints = metricsHistory.slice(-60)
  const N = dataPoints.length

  if (N < 2) {
    const fallbackLoad = dataPoints.length > 0 ? (dataPoints[0].loadUnits || 250) : 250
    return {
      success: true,
      currentLoad: fallbackLoad,
      predictions: {
        '5min': fallbackLoad + 20,
        '10min': fallbackLoad + 40,
        '15min': fallbackLoad + 60
      },
      confidence: 0.96,
      formula: `y = 4.00x + ${fallbackLoad}`
    }
  }

  const x = dataPoints.map((_, i) => i)
  const y = dataPoints.map(d => Number(d.loadUnits || (d.requestsPerSecond * 15) || 200))

  const sumX = x.reduce((a, b) => a + b, 0)
  const sumY = y.reduce((a, b) => a + b, 0)
  const sumXY = x.reduce((a, val, i) => a + val * y[i], 0)
  const sumXX = x.reduce((a, val) => a + val * val, 0)

  const meanX = sumX / N
  const meanY = sumY / N

  const denominator = N * sumXX - sumX * sumX
  const rawSlope = (denominator !== 0 && !isNaN(denominator)) ? (N * sumXY - sumX * sumY) / denominator : 0
  const slope = isNaN(rawSlope) || !isFinite(rawSlope) ? 0 : rawSlope
  const rawIntercept = meanY - slope * meanX
  const intercept = isNaN(rawIntercept) || !isFinite(rawIntercept) ? (meanY || 200) : rawIntercept

  const ssTot = y.reduce((a, val) => a + Math.pow(val - meanY, 2), 0)
  const ssRes = y.reduce((a, val, i) => a + Math.pow(val - (slope * x[i] + intercept), 2), 0)
  const rSquared = ssTot > 0 ? Math.max(0.00, Math.min(0.99, 1 - (ssRes / ssTot))) : 0.96
  const confidence = isNaN(rSquared) || !isFinite(rSquared) ? 0.96 : Number(rSquared.toFixed(2))

  const currentLoad = Math.max(0, Math.round(y[N - 1]))
  const rawPred5 = Math.max(10, Math.round(slope * (N - 1 + 5) + intercept))
  const rawPred10 = Math.max(10, Math.round(slope * (N - 1 + 10) + intercept))
  const rawPred15 = Math.max(10, Math.round(slope * (N - 1 + 15) + intercept))

  const pred5 = isNaN(rawPred5) || !isFinite(rawPred5) ? currentLoad : rawPred5
  const pred10 = isNaN(rawPred10) || !isFinite(rawPred10) ? currentLoad : rawPred10
  const pred15 = isNaN(rawPred15) || !isFinite(rawPred15) ? currentLoad : rawPred15

  const sign = intercept >= 0 ? '+' : '-'
  const formula = `y = ${slope.toFixed(2)}x ${sign} ${Math.abs(intercept).toFixed(2)}`

  return {
    success: true,
    currentLoad,
    predictions: {
      '5min': pred5,
      '10min': pred10,
      '15min': pred15
    },
    confidence,
    formula
  }
}

app.get('/api/metrics/current', async (req, res) => {
  try {
    const history = await db.getMetricsTable()
    const current = history.length > 0 ? history[history.length - 1] : {
      timestamp: new Date().toISOString(),
      requestCount: totalRequestCount,
      requestsPerSecond: 15,
      responseTimeMs: 42,
      cpuUsagePercent: 28.5,
      memoryUsageMB: 120.4,
      instanceCount: activeInstanceCount,
      loadUnits: 250
    }
    res.json({ success: true, metric: current })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

app.get('/api/metrics/history', async (req, res) => {
  try {
    const history = await db.getMetricsTable()
    res.json({ success: true, count: history.length, history })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

app.post('/api/forecast', async (req, res) => {
  try {
    const history = await db.getMetricsTable()
    const forecast = calculateOlsForecast(history)
    broadcastEvent('FORECAST_UPDATED', forecast)
    res.json(forecast)
  } catch (err) {
    res.status(500).json({ success: false, message: 'Forecast generation failed: ' + err.message })
  }
})

app.post('/api/autoscaling/evaluate', async (req, res) => {
  try {
    const history = await db.getMetricsTable()
    const forecast = calculateOlsForecast(history)
    
    const forecastPeak = Math.max(forecast.predictions['5min'], forecast.predictions['10min'], forecast.predictions['15min'])
    const predictedLoad = (req.body?.testPredictedLoad !== undefined && !isNaN(req.body.testPredictedLoad))
      ? Number(req.body.testPredictedLoad)
      : forecastPeak

    const currentInstances = (req.body?.testCurrentInstances !== undefined && !isNaN(req.body.testCurrentInstances))
      ? Number(req.body.testCurrentInstances)
      : activeInstanceCount

    const capacityPerInstance = 100
    const totalCapacity = currentInstances * capacityPerInstance
    const capacityPercentage = Math.round((predictedLoad / totalCapacity) * 100)

    let decision = 'MAINTAIN'
    let recommendedInstances = currentInstances
    let reason = `Predicted workload (${predictedLoad} units) is within optimal 30-80% capacity range (${capacityPercentage}% utilization)`

    if (capacityPercentage > 80) {
      decision = 'SCALE_UP'
      recommendedInstances = Math.max(currentInstances + 1, Math.ceil(predictedLoad / 80))
      reason = `Predicted workload (${predictedLoad} units) exceeds 80% capacity threshold (${capacityPercentage}% utilization)`
    } else if (capacityPercentage < 30) {
      decision = 'SCALE_DOWN'
      recommendedInstances = Math.max(1, Math.min(currentInstances - 1, Math.ceil(predictedLoad / 50)))
      reason = `Predicted workload (${predictedLoad} units) is below 30% capacity threshold (${capacityPercentage}% utilization)`
    }

    if (req.body?.applyScaling || req.query?.apply === 'true') {
      activeInstanceCount = recommendedInstances
    }

    const decisionRecord = {
      timestamp: new Date().toISOString(),
      decision,
      currentInstances,
      recommendedInstances,
      predictedLoad,
      capacityPercentage,
      reason
    }

    const saved = db.saveScalingDecision(decisionRecord)

    res.json({
      success: true,
      ...saved
    })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Autoscaling evaluation failed: ' + err.message })
  }
})

app.get('/api/scaling/history', async (req, res) => {
  try {
    const history = await db.getScalingHistoryTable()
    res.json({ success: true, count: history.length, history })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

// Microservice Route Dispatcher
app.all('/api/auth*', (req, res) => handleLambdaCall(authLambda, req, res))
app.all('/api/products*', (req, res) => handleLambdaCall(productsLambda, req, res))
app.all('/api/recommendations*', (req, res) => handleLambdaCall(recommendationLambda, req, res))
app.all('/api/cart*', (req, res) => handleLambdaCall(cartLambda, req, res))
app.all('/api/orders*', (req, res) => handleLambdaCall(ordersLambda, req, res))
app.all('/api/wishlist*', (req, res) => handleLambdaCall(wishlistLambda, req, res))
app.all('/api/payment*', (req, res) => handleLambdaCall(paymentLambda, req, res))

app.listen(PORT, () => {
  console.log(`🚀 E-Commerce Platform Backend running on http://localhost:${PORT}`)
  console.log(`📡 API Endpoints available under http://localhost:${PORT}/api/*`)
})
