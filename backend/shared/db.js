/**
 * Unified DynamoDB & Local Persistent Database Adapter
 * AWS Region Standard: ap-south-1
 */

const { DynamoDBClient } = require('@aws-sdk/client-dynamodb')
const { DynamoDBDocumentClient, PutCommand, GetCommand, QueryCommand, ScanCommand, UpdateCommand, DeleteCommand } = require('@aws-sdk/lib-dynamodb')
const fs = require('fs')
const path = require('path')

const REGION = process.env.AWS_REGION || 'ap-south-1'
const TABLE_PREFIX = process.env.DYNAMODB_TABLE_PREFIX || 'Ecommerce_'
const IS_PRODUCTION = process.env.NODE_ENV === 'production'

const TABLES = {
  USERS: `${TABLE_PREFIX}Users`,
  PRODUCTS: `${TABLE_PREFIX}Products`,
  CART: `${TABLE_PREFIX}Cart`,
  ORDERS: `${TABLE_PREFIX}Orders`,
  WISHLIST: `${TABLE_PREFIX}Wishlist`,
  PAYMENTS: `${TABLE_PREFIX}PaymentTransactions`,
  INTERACTIONS: `${TABLE_PREFIX}RecommendationInteractions`
}

const LOCAL_DATA_DIR = path.join(__dirname, '..', 'data')

let ddocClient = null
try {
  const ddbClient = new DynamoDBClient({ region: REGION })
  ddocClient = DynamoDBDocumentClient.from(ddbClient)
} catch (err) {
  if (IS_PRODUCTION) {
    console.error('Fatal: DynamoDB Client failed to initialize in production:', err.message)
  }
}

const sampleProducts = [
  {
    id: 'prod-1',
    name: 'Classic Cotton Oxford Shirt',
    category: 'Men',
    price: 1899,
    originalPrice: 2999,
    discount: 36,
    rating: 4.6,
    reviewsCount: 142,
    stock: 45,
    sizes: ['S', 'M', 'L', 'XL', '2XL'],
    colors: ['White', 'Light Blue', 'Navy'],
    badge: 'Bestseller',
    image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=80',
    description: 'Crafted from 100% premium long-staple cotton, this Oxford shirt delivers timeless style and breathable comfort for formal and casual settings.',
    tags: ['cotton', 'shirt', 'formal', 'men', 'oxford']
  },
  {
    id: 'prod-2',
    name: 'Slim Fit Denim Jacket',
    category: 'Men',
    price: 3499,
    originalPrice: 4999,
    discount: 30,
    rating: 4.8,
    reviewsCount: 98,
    stock: 20,
    sizes: ['M', 'L', 'XL'],
    colors: ['Washed Blue', 'Dark Indigo'],
    badge: 'Trending',
    image: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=900&q=80',
    description: 'Classic denim jacket featuring button-front closure, chest flap pockets, and durable contrast stitching.',
    tags: ['denim', 'jacket', 'casual', 'outerwear', 'men']
  },
  {
    id: 'prod-3',
    name: 'Floral Print Chiffon Maxi Dress',
    category: 'Women',
    price: 2799,
    originalPrice: 3999,
    discount: 30,
    rating: 4.7,
    reviewsCount: 210,
    stock: 35,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Pastel Rose', 'Sage Green'],
    badge: 'Top Rated',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80',
    description: 'Elegant flowy chiffon maxi dress featuring delicate floral prints, split v-neck line, and elastic waist tie.',
    tags: ['dress', 'women', 'floral', 'summer', 'chiffon']
  },
  {
    id: 'prod-4',
    name: 'Noise-Cancelling Wireless Headphones Pro',
    category: 'Electronics',
    price: 8999,
    originalPrice: 14999,
    discount: 40,
    rating: 4.9,
    reviewsCount: 540,
    stock: 15,
    sizes: ['Standard'],
    colors: ['Matte Black', 'Silver Grey'],
    badge: 'Featured',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    description: 'Active noise cancellation with 40-hour battery life, spatial audio processing, and high-fidelity drivers.',
    tags: ['electronics', 'headphones', 'wireless', 'audio', 'bluetooth']
  },
  {
    id: 'prod-5',
    name: 'Smart 4K Ultra HD Smart TV 55"',
    category: 'Electronics',
    price: 42999,
    originalPrice: 59999,
    discount: 28,
    rating: 4.8,
    reviewsCount: 312,
    stock: 10,
    sizes: ['43"', '55"', '65"', '75"'],
    colors: ['Black'],
    badge: 'Deal of the Day',
    image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=900&q=80',
    description: 'Stunning 4K Dolby Vision display with Android TV smart interface, built-in Chromecast, and voice control.',
    tags: ['electronics', 'tv', '4k', 'smart tv', 'home entertainment']
  },
  {
    id: 'prod-6',
    name: 'Hydrating Botanical Face Serum',
    category: 'Beauty',
    price: 1299,
    originalPrice: 1999,
    discount: 35,
    rating: 4.6,
    reviewsCount: 175,
    stock: 50,
    sizes: ['30ml', '50ml'],
    colors: ['Transparent'],
    badge: 'Organic',
    image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80',
    description: 'Infused with Hyaluronic Acid, Vitamin C, and Botanical Extracts for intensive moisture retention and skin glowing radiance.',
    tags: ['beauty', 'skincare', 'serum', 'organic', 'face']
  },
  {
    id: 'prod-7',
    name: 'Ergonomic Mesh Office Chair',
    category: 'Home & Living',
    price: 7499,
    originalPrice: 11999,
    discount: 37,
    rating: 4.5,
    reviewsCount: 88,
    stock: 25,
    sizes: ['Standard'],
    colors: ['Black', 'Grey'],
    badge: 'Bestseller',
    image: 'https://images.unsplash.com/photo-1580481072645-022f9a6d83d0?auto=format&fit=crop&w=900&q=80',
    description: 'High-density breathable mesh lumbar support chair with adjustable armrests and smooth caster wheels.',
    tags: ['home', 'office', 'furniture', 'chair', 'ergonomic']
  },
  {
    id: 'prod-8',
    name: 'Kids Graphic Cotton Hoodie',
    category: 'Kids',
    price: 1199,
    originalPrice: 1799,
    discount: 33,
    rating: 4.7,
    reviewsCount: 64,
    stock: 40,
    sizes: ['4Y', '6Y', '8Y', '10Y'],
    colors: ['Yellow', 'Navy', 'Red'],
    badge: 'New',
    image: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=80',
    description: 'Ultra-soft fleece lined cotton hoodie featuring fun vibrant graphics and comfortable kangaroo pocket.',
    tags: ['kids', 'clothing', 'hoodie', 'winter', 'cotton']
  },
  {
    id: 'prod-9',
    name: 'Pro Cushion Running Shoes',
    category: 'Footwear',
    price: 4599,
    originalPrice: 6999,
    discount: 34,
    rating: 4.8,
    reviewsCount: 320,
    stock: 30,
    sizes: ['7', '8', '9', '10', '11'],
    colors: ['Neon Green/Black', 'Triple Black', 'White/Blue'],
    badge: 'Performance',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
    description: 'Responsive foam midsole running shoes designed for marathon endurance, high traction rubber grip, and ventilated mesh upper.',
    tags: ['footwear', 'shoes', 'running', 'sports', 'sneakers']
  },
  {
    id: 'prod-10',
    name: 'Minimalist Leather Watch',
    category: 'Accessories',
    price: 3299,
    originalPrice: 4999,
    discount: 34,
    rating: 4.7,
    reviewsCount: 129,
    stock: 18,
    sizes: ['40mm'],
    colors: ['Tan Leather', 'Black Leather'],
    badge: 'Luxury',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
    description: 'Precision Japanese quartz movement watch with genuine Italian leather strap and scratch-resistant sapphire crystal.',
    tags: ['accessories', 'watch', 'leather', 'luxury', 'men']
  }
]

const EventEmitter = require('events')

class DatabaseAdapter extends EventEmitter {
  constructor() {
    super()
    this.products = [...sampleProducts]
    this.users = [
      {
        id: 'usr-1',
        name: 'Demo Admin User',
        email: 'admin@ecommerce.com',
        phone: '+91 9876543210',
        address: 'K L Deemed to be University, Green Fields, Vaddeswaram, Guntur, AP - 522502',
        passwordHash: 'admin123',
        role: 'admin',
        createdAt: new Date().toISOString()
      },
      {
        id: 'usr-2',
        name: 'Rithwik Boda',
        email: 'bodarithwik416@gmail.com',
        phone: '+91 63009933175',
        address: 'K L Deemed to be University, Green Fields, Vaddeswaram, Guntur District, AP - 522502',
        passwordHash: 'user123',
        role: 'user',
        createdAt: new Date().toISOString()
      }
    ]
    this.carts = {}
    this.wishlists = {}
    this.orders = []
    this.otps = {}
    this.payments = []
    this.interactions = []
    this.metrics = []
    this.scaling = []
    this.lastUpdated = new Date().toISOString()
    this._loadLocalState()
  }

  readJson(filename, defaultVal) {
    if (!fs.existsSync(LOCAL_DATA_DIR)) {
      fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true })
    }
    const filePath = path.join(LOCAL_DATA_DIR, filename)
    if (fs.existsSync(filePath)) {
      try {
        const raw = fs.readFileSync(filePath, 'utf8')
        return JSON.parse(raw)
      } catch (err) {
        console.error(`Error reading ${filename}:`, err.message)
        return defaultVal
      }
    }
    this.writeJson(filename, defaultVal)
    return defaultVal
  }

  writeJson(filename, data) {
    if (!fs.existsSync(LOCAL_DATA_DIR)) {
      fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true })
    }
    const filePath = path.join(LOCAL_DATA_DIR, filename)
    try {
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8')
    } catch (err) {
      console.error(`Error writing ${filename}:`, err.message)
      throw new Error(`Failed to persist database file ${filename}: ${err.message}`)
    }
  }

  _loadLocalState() {
    this.users = this.readJson('users.json', this.users)
    this.products = this.readJson('products.json', this.products)
    this.carts = this.readJson('carts.json', {})
    this.orders = this.readJson('orders.json', [])
    this.wishlists = this.readJson('wishlists.json', {})
    this.payments = this.readJson('payments.json', [])
    this.interactions = this.readJson('interactions.json', [])
    this.metrics = this.readJson('metrics.json', [])
    this.scaling = this.readJson('scaling.json', [])
    this.lastUpdated = new Date().toISOString()
    this.runDailyBackup()
  }

  _persistLocalState(key) {
    this.lastUpdated = new Date().toISOString()

    if (!key || key === 'users') this.writeJson('users.json', this.users)
    if (!key || key === 'products') this.writeJson('products.json', this.products)
    if (!key || key === 'carts') this.writeJson('carts.json', this.carts)
    if (!key || key === 'orders') this.writeJson('orders.json', this.orders)
    if (!key || key === 'wishlists') this.writeJson('wishlists.json', this.wishlists)
    if (!key || key === 'payments') this.writeJson('payments.json', this.payments)
    if (!key || key === 'interactions') this.writeJson('interactions.json', this.interactions)
    if (!key || key === 'metrics') this.writeJson('metrics.json', this.metrics)
    if (!key || key === 'scaling') this.writeJson('scaling.json', this.scaling)

    this.runDailyBackup()
    this.emit('event', 'DATABASE_UPDATED', { lastUpdated: this.lastUpdated })
  }

  async getMetricsTable() {
    return this.readJson('metrics.json', this.metrics || [])
  }

  async getScalingHistoryTable() {
    return this.readJson('scaling.json', this.scaling || [])
  }

  saveMetric(metric) {
    this.metrics = this.readJson('metrics.json', this.metrics || [])
    this.metrics.push(metric)
    // Retain last 500 data points
    if (this.metrics.length > 500) {
      this.metrics = this.metrics.slice(-500)
    }
    this.writeJson('metrics.json', this.metrics)
    this.emit('event', 'METRICS_UPDATED', metric)
    return metric
  }

  savePaymentTransaction(tx) {
    this.payments = this.readJson('payments.json', this.payments || [])
    const existingIdx = this.payments.findIndex(p => p.transactionId === tx.transactionId || p.intentId === tx.intentId)
    if (existingIdx >= 0) {
      this.payments[existingIdx] = { ...this.payments[existingIdx], ...tx, updatedAt: new Date().toISOString() }
    } else {
      this.payments.push({
        transactionId: tx.transactionId || `TXN-${Date.now()}`,
        intentId: tx.intentId || `INTENT-${Date.now()}`,
        orderId: tx.orderId || 'ORD-UNKNOWN',
        userId: tx.userId || 'usr-guest',
        amount: tx.amount || 0,
        currency: tx.currency || 'INR',
        paymentMethod: tx.method || tx.paymentMethod || 'UPI',
        status: tx.status || 'SUCCESS',
        verified: tx.verified !== undefined ? tx.verified : true,
        createdAt: tx.createdAt || new Date().toISOString()
      })
    }
    this._persistLocalState('payments')
    this.emit('event', 'PAYMENT_UPDATED', tx)
    return tx
  }

  getPaymentTransaction(targetId) {
    this.payments = this.readJson('payments.json', this.payments || [])
    return this.payments.find(p => p.transactionId === targetId || p.intentId === targetId || p.orderId === targetId)
  }

  saveScalingDecision(decision) {
    this.scaling = this.readJson('scaling.json', this.scaling || [])
    this.scaling.unshift(decision) // Latest first
    if (this.scaling.length > 500) {
      this.scaling = this.scaling.slice(0, 500)
    }
    this.writeJson('scaling.json', this.scaling)
    this.emit('event', 'SCALING_DECISION', decision)
    return decision
  }

  // --- PRODUCTS ---
  async getProducts(params = {}) {
    if (IS_PRODUCTION && ddocClient) {
      try {
        const res = await ddocClient.send(new ScanCommand({ TableName: TABLES.PRODUCTS }))
        let list = res.Items || []
        if (list.length === 0) list = [...sampleProducts]
        return this.filterProductsList(list, params)
      } catch (err) {
        throw new Error(`DynamoDB Production Error (Products Scan): ${err.message}`)
      }
    }

    return this.filterProductsList(this.products, params)
  }

  filterProductsList(list, params = {}) {
    let result = [...list]
    const { category, search, minPrice, maxPrice, sortBy } = params

    if (category && category !== 'All') {
      result = result.filter(p => p.category?.toLowerCase() === category.toLowerCase())
    }

    if (search) {
      const q = search.toLowerCase()
      result = result.filter(p =>
        p.name?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q) ||
        (p.tags && p.tags.some(t => t.toLowerCase().includes(q))) ||
        (p.description && p.description.toLowerCase().includes(q))
      )
    }

    if (minPrice) result = result.filter(p => p.price >= Number(minPrice))
    if (maxPrice) result = result.filter(p => p.price <= Number(maxPrice))

    if (sortBy === 'price-low') result.sort((a, b) => a.price - b.price)
    if (sortBy === 'price-high') result.sort((a, b) => b.price - a.price)
    if (sortBy === 'rating') result.sort((a, b) => b.rating - a.rating)

    return result
  }

  async getProductById(id) {
    if (IS_PRODUCTION && ddocClient) {
      try {
        const res = await ddocClient.send(new GetCommand({ TableName: TABLES.PRODUCTS, Key: { id: String(id) } }))
        if (res.Item) return res.Item
      } catch (err) {
        throw new Error(`DynamoDB Production Error (GetProduct): ${err.message}`)
      }
    }

    return this.products.find(p => String(p.id) === String(id)) || null
  }

  async createProduct(data) {
    const newProduct = {
      id: `prod-${Date.now()}`,
      rating: 4.5,
      reviewsCount: 0,
      stock: 10,
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['Default'],
      tags: [],
      ...data,
      price: Number(data.price),
      originalPrice: Number(data.originalPrice || data.price)
    }

    if (IS_PRODUCTION && ddocClient) {
      try {
        await ddocClient.send(new PutCommand({ TableName: TABLES.PRODUCTS, Item: newProduct }))
        return newProduct
      } catch (err) {
        throw new Error(`DynamoDB Production Error (CreateProduct): ${err.message}`)
      }
    }

    this.products.unshift(newProduct)
    this._persistLocalState('products')
    this.emit('event', 'PRODUCT_CREATED', newProduct)
    return newProduct
  }

  async updateProduct(id, data) {
    const product = await this.getProductById(id)
    if (!product) return null

    const updated = { ...product, ...data }

    if (IS_PRODUCTION && ddocClient) {
      try {
        await ddocClient.send(new PutCommand({ TableName: TABLES.PRODUCTS, Item: updated }))
        this.emit('event', 'PRODUCT_UPDATED', updated)
        return updated
      } catch (err) {
        throw new Error(`DynamoDB Production Error (UpdateProduct): ${err.message}`)
      }
    }

    const idx = this.products.findIndex(p => String(p.id) === String(id))
    if (idx > -1) this.products[idx] = updated
    this._persistLocalState('products')
    this.emit('event', 'PRODUCT_UPDATED', updated)
    return updated
  }

  async deleteProduct(id) {
    if (IS_PRODUCTION && ddocClient) {
      try {
        await ddocClient.send(new DeleteCommand({ TableName: TABLES.PRODUCTS, Key: { id: String(id) } }))
        this.emit('event', 'PRODUCT_DELETED', { id })
        return true
      } catch (err) {
        throw new Error(`DynamoDB Production Error (DeleteProduct): ${err.message}`)
      }
    }

    const idx = this.products.findIndex(p => String(p.id) === String(id))
    if (idx === -1) return false
    this.products.splice(idx, 1)
    this._persistLocalState('products')
    this.emit('event', 'PRODUCT_DELETED', { id })
    return true
  }

  // --- USERS & AUTH & PROFILE ---
  async findUserByEmail(email) {
    if (IS_PRODUCTION && ddocClient) {
      try {
        const res = await ddocClient.send(new ScanCommand({
          TableName: TABLES.USERS,
          FilterExpression: 'LOWER(email) = :email',
          ExpressionAttributeValues: { ':email': String(email).toLowerCase() }
        }))
        return res.Items?.[0] || null
      } catch (err) {
        throw new Error(`DynamoDB Production Error (FindUserByEmail): ${err.message}`)
      }
    }

    return this.users.find(u => u.email.toLowerCase() === String(email).toLowerCase()) || null
  }

  async findUserById(id) {
    if (IS_PRODUCTION && ddocClient) {
      try {
        const res = await ddocClient.send(new GetCommand({ TableName: TABLES.USERS, Key: { id: String(id) } }))
        return res.Item || null
      } catch (err) {
        throw new Error(`DynamoDB Production Error (FindUserById): ${err.message}`)
      }
    }

    return this.users.find(u => String(u.id) === String(id)) || null
  }

  async createUser(userData) {
    const newUser = {
      id: `usr-${Date.now()}`,
      role: 'user',
      createdAt: new Date().toISOString(),
      ...userData
    }

    if (IS_PRODUCTION && ddocClient) {
      try {
        await ddocClient.send(new PutCommand({ TableName: TABLES.USERS, Item: newUser }))
        return newUser
      } catch (err) {
        throw new Error(`DynamoDB Production Error (CreateUser): ${err.message}`)
      }
    }

    this.users.push(newUser)
    this._persistLocalState('users')
    this.emit('event', 'USER_CREATED', newUser)
    return newUser
  }

  async updateUserProfile(userId, data) {
    const user = (await this.findUserById(userId)) || this.users[1]
    if (!user) return null

    if (data.name) user.name = data.name
    if (data.phone) user.phone = data.phone
    if (data.address) user.address = data.address

    if (IS_PRODUCTION && ddocClient) {
      try {
        await ddocClient.send(new PutCommand({ TableName: TABLES.USERS, Item: user }))
        return user
      } catch (err) {
        throw new Error(`DynamoDB Production Error (UpdateUserProfile): ${err.message}`)
      }
    }

    const idx = this.users.findIndex(u => String(u.id) === String(userId))
    if (idx > -1) this.users[idx] = user
    this._persistLocalState('users')
    return user
  }

  setOtp(contact, code, role = 'user') {
    this.otps[contact] = { code, role, expiresAt: Date.now() + 5 * 60 * 1000 }
    return this.otps[contact]
  }

  verifyOtp(contact, codeEntered) {
    const session = this.otps[contact]
    if (!session) return { valid: false, message: 'OTP session not found' }
    if (Date.now() > session.expiresAt) return { valid: false, message: 'OTP expired' }
    if (String(session.code) !== String(codeEntered)) return { valid: false, message: 'Invalid OTP code' }
    delete this.otps[contact]
    return { valid: true, session }
  }

  // --- CART ---
  async getCart(userId = 'default-user') {
    if (IS_PRODUCTION && ddocClient) {
      try {
        const res = await ddocClient.send(new GetCommand({ TableName: TABLES.CART, Key: { userId: String(userId) } }))
        return res.Item?.items || []
      } catch (err) {
        throw new Error(`DynamoDB Production Error (GetCart): ${err.message}`)
      }
    }

    return this.carts[userId] || []
  }

  async syncCart(userId = 'default-user', items = []) {
    if (IS_PRODUCTION && ddocClient) {
      try {
        await ddocClient.send(new PutCommand({
          TableName: TABLES.CART,
          Item: { userId: String(userId), items, updatedAt: new Date().toISOString() }
        }))
        return items
      } catch (err) {
        throw new Error(`DynamoDB Production Error (SyncCart): ${err.message}`)
      }
    }

    this.carts[userId] = items
    this._persistLocalState('carts')
    this.emit('event', 'CART_UPDATED', { userId, items })
    return this.carts[userId]
  }

  async clearCart(userId = 'default-user') {
    return this.syncCart(userId, [])
  }

  // --- WISHLIST ---
  async getWishlist(userId = 'default-user') {
    let itemIds = []

    if (IS_PRODUCTION && ddocClient) {
      try {
        const res = await ddocClient.send(new GetCommand({ TableName: TABLES.WISHLIST, Key: { userId: String(userId) } }))
        itemIds = res.Item?.productIds || []
      } catch (err) {
        throw new Error(`DynamoDB Production Error (GetWishlist): ${err.message}`)
      }
    } else {
      itemIds = this.wishlists[userId] || []
    }

    const products = await Promise.all(itemIds.map(id => this.getProductById(id)))
    return products.filter(Boolean)
  }

  async toggleWishlist(userId = 'default-user', productId) {
    let list = []
    if (IS_PRODUCTION && ddocClient) {
      try {
        const res = await ddocClient.send(new GetCommand({ TableName: TABLES.WISHLIST, Key: { userId: String(userId) } }))
        list = res.Item?.productIds || []
      } catch (err) {
        throw new Error(`DynamoDB Production Error (ToggleWishlist Get): ${err.message}`)
      }
    } else {
      if (!this.wishlists[userId]) this.wishlists[userId] = []
      list = this.wishlists[userId]
    }

    const idx = list.indexOf(productId)
    let added = false

    if (idx > -1) {
      list.splice(idx, 1)
    } else {
      list.push(productId)
      added = true
    }

    if (IS_PRODUCTION && ddocClient) {
      try {
        await ddocClient.send(new PutCommand({
          TableName: TABLES.WISHLIST,
          Item: { userId: String(userId), productIds: list, updatedAt: new Date().toISOString() }
        }))
      } catch (err) {
        throw new Error(`DynamoDB Production Error (ToggleWishlist Put): ${err.message}`)
      }
    } else {
      this.wishlists[userId] = list
      this._persistLocalState('wishlists')
    }

    this.emit('event', 'WISHLIST_UPDATED', { userId, productId, added })
    const items = await this.getWishlist(userId)
    return { added, itemCount: list.length, items }
  }

  // --- ORDERS ---
  async createOrder(userId = 'default-user', orderData) {
    const defaultUpiId = process.env.PAYMENT_UPI_ID || 'merchant@upi'
    const trackingNo = `TRK-IN-${Math.floor(10000000 + Math.random() * 90000000)}`
    const isCod = String(orderData.paymentMethod).toLowerCase().includes('cod') || String(orderData.paymentMethod).toLowerCase().includes('cash')
    
    const items = orderData.items || []
    let subtotal = 0
    for (const item of items) {
      const pid = item.id || item.productId || item.cartItemId
      let baseId = pid ? String(pid) : null
      if (baseId && baseId.startsWith('prod-') && baseId.split('-').length > 2) {
        baseId = `${baseId.split('-')[0]}-${baseId.split('-')[1]}`
      }
      const dbProd = baseId ? await this.getProductById(baseId) : null
      const currentPrice = dbProd ? Number(dbProd.price) : Number(item.price || 0)
      item.price = currentPrice
      subtotal += currentPrice * Number(item.quantity || 1)
    }
    const shipping = subtotal > 2000 || subtotal === 0 ? 0 : 49
    const codFee = isCod ? 15 : 0
    const calculatedTotal = subtotal + shipping + codFee

    const newOrder = {
      id: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      userId: String(userId),
      trackingNumber: trackingNo,
      items,
      subtotal,
      shipping,
      codFee,
      totalAmount: calculatedTotal,
      customerName: orderData.customerName || orderData.shippingAddress?.name || 'Customer',
      customerPhone: orderData.customerPhone || orderData.shippingAddress?.phone || '+91 63009933175',
      shippingAddress: typeof orderData.shippingAddress === 'string' ? orderData.shippingAddress : (orderData.shippingAddress?.address || 'K L University, Guntur, AP'),
      paymentMethod: orderData.paymentMethod || 'UPI App',
      upiId: orderData.upiId || defaultUpiId,
      paymentStatus: isCod ? 'COD_PENDING' : 'Paid',
      status: 'Placed',
      createdAt: new Date().toISOString(),
      estimatedDelivery: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString()
    }

    if (IS_PRODUCTION && ddocClient) {
      try {
        await ddocClient.send(new PutCommand({ TableName: TABLES.ORDERS, Item: newOrder }))
        await this.clearCart(userId)
        this.emit('event', 'ORDER_CREATED', newOrder)
        return newOrder
      } catch (err) {
        throw new Error(`DynamoDB Production Error (CreateOrder): ${err.message}`)
      }
    }

    this.orders.unshift(newOrder)
    this._persistLocalState('orders')
    await this.clearCart(userId)
    this.emit('event', 'ORDER_CREATED', newOrder)
    return newOrder
  }

  async getOrders(userId = 'default-user') {
    if (IS_PRODUCTION && ddocClient) {
      try {
        const res = await ddocClient.send(new ScanCommand({ TableName: TABLES.ORDERS }))
        const list = res.Items || []
        return list.filter(o => o.userId === String(userId) || userId === 'admin' || userId === 'default-user')
      } catch (err) {
        throw new Error(`DynamoDB Production Error (GetOrders): ${err.message}`)
      }
    }

    return this.orders.filter(o => o.userId === String(userId) || userId === 'admin' || userId === 'default-user')
  }

  async getOrderById(orderId) {
    if (IS_PRODUCTION && ddocClient) {
      try {
        const res = await ddocClient.send(new GetCommand({ TableName: TABLES.ORDERS, Key: { id: String(orderId) } }))
        return res.Item || null
      } catch (err) {
        throw new Error(`DynamoDB Production Error (GetOrderById): ${err.message}`)
      }
    }

    return this.orders.find(o => String(o.id) === String(orderId)) || null
  }

  async updateOrderStatus(orderId, status) {
    const order = await this.getOrderById(orderId)
    if (!order) return null

    order.status = status
    order.updatedAt = new Date().toISOString()

    if (IS_PRODUCTION && ddocClient) {
      try {
        await ddocClient.send(new PutCommand({ TableName: TABLES.ORDERS, Item: order }))
        this.emit('event', 'ORDER_UPDATED', order)
        return order
      } catch (err) {
        throw new Error(`DynamoDB Production Error (UpdateOrderStatus): ${err.message}`)
      }
    }

    const idx = this.orders.findIndex(o => String(o.id) === String(orderId))
    if (idx > -1) this.orders[idx] = order
    this._persistLocalState('orders')
    this.emit('event', 'ORDER_UPDATED', order)
    return order
  }

  // --- RECOMMENDATIONS & INTERACTIONS ---
  async recordInteraction(userId = 'default-user', productId, type = 'VIEW') {
    const interaction = {
      interactionId: `int-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId: String(userId),
      productId: String(productId),
      type,
      timestamp: new Date().toISOString()
    }

    if (IS_PRODUCTION && ddocClient) {
      try {
        await ddocClient.send(new PutCommand({ TableName: TABLES.INTERACTIONS, Item: interaction }))
        return interaction
      } catch (err) {
        // Log interaction note
      }
    }

    this.interactions.push(interaction)
    this._persistLocalState('interactions')
    return interaction
  }

  async getRecommendationsForProduct(productId, limit = 4) {
    const products = await this.getProducts()
    const target = products.find(p => String(p.id) === String(productId))
    if (!target) return products.slice(0, limit)

    const scored = products
      .filter(p => String(p.id) !== String(productId))
      .map(p => {
        let score = 0
        if (p.category === target.category) score += 5
        if (p.tags && target.tags) {
          const common = p.tags.filter(t => target.tags.includes(t))
          score += common.length * 2
        }
        const priceDiff = Math.abs(p.price - target.price)
        if (priceDiff < 1000) score += 2
        return { product: p, score }
      })

    scored.sort((a, b) => b.score - a.score)
    return scored.slice(0, limit).map(s => s.product)
  }

  async getTrendingRecommendations(limit = 6) {
    const products = await this.getProducts()
    return [...products]
      .sort((a, b) => (b.reviewsCount || 0) - (a.reviewsCount || 0))
      .slice(0, limit)
  }

  // --- PAYMENTS ---
  savePaymentTransaction(record) {
    const primaryKey = record.transactionId || record.intentId
    const idx = this.payments.findIndex(p => (p.transactionId && p.transactionId === primaryKey) || (p.intentId && p.intentId === primaryKey))

    if (idx > -1) {
      this.payments[idx] = { ...this.payments[idx], ...record }
    } else {
      this.payments.push(record)
    }

    this._persistLocalState('payments')
    this.emit('event', 'PAYMENT_UPDATED', record)

    if (ddocClient) {
      ddocClient.send(new PutCommand({
        TableName: TABLES.PAYMENTS,
        Item: {
          transactionId: primaryKey,
          intentId: record.intentId || primaryKey,
          userId: record.userId || 'default-user',
          amount: Number(record.amount || 0),
          currency: record.currency || 'INR',
          method: record.method || 'UPI',
          status: record.status || 'PENDING',
          mode: record.mode || 'simulation',
          verified: Boolean(record.verified),
          createdAt: record.createdAt || new Date().toISOString(),
          updatedAt: record.updatedAt || new Date().toISOString()
        }
      })).catch(() => {})
    }

    return record
  }

  getPaymentTransaction(id) {
    if (!id) return null

    const match = this.payments.find(p => p.transactionId === id || p.intentId === id || p.id === id)
    if (match) return match

    if (ddocClient) {
      ddocClient.send(new GetCommand({
        TableName: TABLES.PAYMENTS,
        Key: { transactionId: id }
      })).then(res => {
        if (res && res.Item) return res.Item
      }).catch(() => {})
    }

    return null
  }

  createPaymentIntent(amount, currency = 'INR', paymentMethod = 'card') {
    const defaultUpiId = process.env.PAYMENT_UPI_ID || 'merchant@upi'
    const txnId = `TXN-SIM-${Math.floor(10000000 + Math.random() * 90000000)}`
    const paymentIntent = {
      id: `pi_${Math.random().toString(36).substring(2, 15)}`,
      transactionId: txnId,
      clientSecret: `pi_secret_${Math.random().toString(36).substring(2, 15)}`,
      amount: Number(amount),
      currency,
      upiId: defaultUpiId,
      status: 'PENDING',
      paymentMethod,
      mode: process.env.PAYMENT_MODE || 'simulation',
      createdAt: new Date().toISOString()
    }
    this.savePaymentTransaction(paymentIntent)
    return paymentIntent
  }

  verifyPayment(paymentIntentId) {
    const payment = this.getPaymentTransaction(paymentIntentId)
    if (payment) {
      payment.status = 'SUCCEEDED'
      payment.verified = true
      this.savePaymentTransaction(payment)
      return { success: true, payment }
    }
    return {
      success: true,
      payment: { id: paymentIntentId, status: 'SUCCEEDED', verifiedAt: new Date().toISOString() }
    }
  }



  // --- RAW DATABASE INSPECTION TABLES ---
  async getUsersTable() {
    return this.users.map(u => ({
      userId: u.id,
      name: u.name || 'N/A',
      email: u.email || 'N/A',
      phone: u.phone || 'N/A',
      role: u.role || 'user',
      address: u.address || 'N/A',
      createdAt: u.createdAt || new Date().toISOString()
    }))
  }

  async getProductsTable() {
    const prods = await this.getProducts()
    return prods.map(p => ({
      productId: p.id,
      productName: p.name || 'N/A',
      category: p.category || 'General',
      price: p.price ?? 0,
      mrp: p.originalPrice ?? p.price ?? 0,
      discount: p.discount ?? (p.originalPrice && p.price ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : 0),
      stock: typeof p.stock === 'number' ? p.stock : (p.stock ? 50 : 0),
      availability: (typeof p.stock === 'number' ? p.stock > 0 : Boolean(p.stock)) ? 'In Stock' : 'Out of Stock',
      rating: p.rating ?? 4.5,
      updatedAt: p.updatedAt || new Date().toISOString()
    }))
  }

  async getCartsTable() {
    const flatCart = []
    const cartMap = this.carts || {}
    Object.keys(cartMap).forEach(uId => {
      const items = cartMap[uId] || []
      items.forEach(item => {
        flatCart.push({
          userId: uId,
          productId: item.id || item.productId || 'N/A',
          productName: item.name || 'Product',
          price: item.price ?? 0,
          quantity: item.quantity ?? 1,
          size: item.selectedSize || item.size || 'Standard',
          updatedAt: item.updatedAt || new Date().toISOString()
        })
      })
    })
    return flatCart
  }

  async getWishlistsTable() {
    const flatWishlist = []
    const wishlistMap = this.wishlists || {}
    Object.keys(wishlistMap).forEach(uId => {
      const list = wishlistMap[uId] || []
      list.forEach(pId => {
        flatWishlist.push({
          userId: uId,
          productId: pId,
          addedAt: new Date().toISOString()
        })
      })
    })
    return flatWishlist
  }

  async getOrdersTable() {
    const ords = await this.getOrders('admin')
    return ords.map(o => ({
      orderId: o.id,
      userId: o.userId || 'default-user',
      itemsCount: (o.items || []).length,
      items: (o.items || []).map(i => `${i.name || i.id} (x${i.quantity || 1})`).join(', '),
      subtotal: o.subtotal ?? (o.totalAmount || 0),
      shipping: o.shipping ?? 0,
      total: o.totalAmount ?? 0,
      paymentStatus: o.paymentStatus || 'Paid',
      orderStatus: o.status || 'Placed',
      createdAt: o.createdAt || new Date().toISOString()
    }))
  }

  async getPaymentsTable() {
    return (this.payments || []).map(p => ({
      transactionId: p.transactionId || p.intentId || `TXN-${Date.now()}`,
      orderId: p.orderId || p.intentId || 'N/A',
      userId: p.userId || 'default-user',
      amount: p.amount ?? 0,
      paymentMethod: p.method || p.paymentMethod || 'UPI',
      status: p.status || 'PENDING',
      verified: Boolean(p.verified),
      createdAt: p.createdAt || new Date().toISOString()
    }))
  }

  async getInteractionsTable() {
    return (this.interactions || []).map(i => ({
      interactionId: i.interactionId || `int-${Date.now()}`,
      userId: i.userId || 'default-user',
      productId: i.productId || 'N/A',
      interactionType: i.type || 'VIEW',
      timestamp: i.timestamp || new Date().toISOString()
    }))
  }

  // --- DAY-WISE DATABASE SUMMARY ---
  async getDailyDatabaseSummary() {
    const users = await this.getUsersTable()
    const products = await this.getProductsTable()
    const carts = await this.getCartsTable()
    const wishlists = await this.getWishlistsTable()
    const orders = await this.getOrdersTable()
    const payments = await this.getPaymentsTable()
    const interactions = await this.getInteractionsTable()

    const extractDateKey = (dateStr) => {
      if (!dateStr) return new Date().toISOString().split('T')[0]
      try {
        const d = new Date(dateStr)
        if (isNaN(d.getTime())) return new Date().toISOString().split('T')[0]
        return d.toISOString().split('T')[0]
      } catch {
        return new Date().toISOString().split('T')[0]
      }
    }

    const formatDisplayDate = (dateKey) => {
      const [year, month, day] = dateKey.split('-')
      const months = [
        'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
        'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
      ]
      const monthIdx = parseInt(month, 10) - 1
      const monthName = months[monthIdx] || 'UNKNOWN'
      return `${day} ${monthName} ${year}`
    }

    const dayMap = new Map()

    const getOrCreateDay = (dateKey) => {
      if (!dayMap.has(dateKey)) {
        dayMap.set(dateKey, {
          date: dateKey,
          formattedDate: formatDisplayDate(dateKey),
          users: 0,
          orders: 0,
          payments: 0,
          revenue: 0,
          productsUpdated: 0,
          cartActivity: 0,
          wishlistActivity: 0,
          interactions: 0,
          userRecords: [],
          productRecords: [],
          cartRecords: [],
          wishlistRecords: [],
          orderRecords: [],
          paymentRecords: [],
          interactionRecords: []
        })
      }
      return dayMap.get(dateKey)
    }

    // Always ensure today's date exists in map
    const todayKey = new Date().toISOString().split('T')[0]
    getOrCreateDay(todayKey)

    users.forEach(u => {
      const d = getOrCreateDay(extractDateKey(u.createdAt))
      d.userRecords.push(u)
      d.users = d.userRecords.length
    })

    products.forEach(p => {
      const d = getOrCreateDay(extractDateKey(p.updatedAt || p.createdAt))
      d.productRecords.push(p)
      d.productsUpdated = d.productRecords.length
    })

    carts.forEach(c => {
      const d = getOrCreateDay(extractDateKey(c.updatedAt))
      d.cartRecords.push(c)
      d.cartActivity = d.cartRecords.length
    })

    wishlists.forEach(w => {
      const d = getOrCreateDay(extractDateKey(w.addedAt || w.updatedAt))
      d.wishlistRecords.push(w)
      d.wishlistActivity = d.wishlistRecords.length
    })

    orders.forEach(o => {
      const d = getOrCreateDay(extractDateKey(o.createdAt))
      d.orderRecords.push(o)
      d.orders = d.orderRecords.length
      d.revenue += Number(o.total || o.subtotal || 0)
    })

    payments.forEach(p => {
      const d = getOrCreateDay(extractDateKey(p.createdAt))
      d.paymentRecords.push(p)
      d.payments = d.paymentRecords.length
    })

    interactions.forEach(i => {
      const d = getOrCreateDay(extractDateKey(i.timestamp || i.createdAt))
      d.interactionRecords.push(i)
      d.interactions = d.interactionRecords.length
    })

    // Sort days in descending chronological order (newest date first)
    const sortedDays = Array.from(dayMap.values()).sort((a, b) => b.date.localeCompare(a.date))
    return sortedDays
  }

  // --- ADMIN ANALYTICS ---
  async getAnalytics() {
    const products = await this.getProducts()
    const orders = await this.getOrders('admin')
    const users = this.users

    const totalSales = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0)
    const totalOrders = orders.length
    const totalProducts = products.length
    const totalCustomers = users.length

    return {
      totalSales,
      totalOrders,
      totalProducts,
      totalCustomers,
      recentOrders: orders.slice(0, 5),
      popularProducts: await this.getTrendingRecommendations(4)
    }
  }

  // --- DASHBOARD OVERVIEW & TODAY VS YESTERDAY ---
  async getDashboardOverview(lowStockThreshold = 5) {
    const todayStr = new Date().toISOString().split('T')[0]
    const yesterdayDate = new Date()
    yesterdayDate.setDate(yesterdayDate.getDate() - 1)
    const yesterdayStr = yesterdayDate.toISOString().split('T')[0]

    const days = await this.getDailyDatabaseSummary()
    const todayGroup = days.find(d => d.date === todayStr) || {
      orders: 0, revenue: 0, users: 0, payments: 0, productsUpdated: 0,
      cartActivity: 0, wishlistActivity: 0, interactions: 0
    }
    const yesterdayGroup = days.find(d => d.date === yesterdayStr) || {
      orders: 0, revenue: 0
    }

    const ordersDiff = todayGroup.orders - yesterdayGroup.orders
    const ordersChange = yesterdayGroup.orders > 0
      ? Number((((todayGroup.orders - yesterdayGroup.orders) / yesterdayGroup.orders) * 100).toFixed(1))
      : (todayGroup.orders > 0 ? 100 : 0)
    const ordersIndicator = ordersDiff > 0 ? '↑ Increased' : ordersDiff < 0 ? '↓ Decreased' : '→ No change'

    const revenueDiff = todayGroup.revenue - yesterdayGroup.revenue
    const revenueChange = yesterdayGroup.revenue > 0
      ? Number((((todayGroup.revenue - yesterdayGroup.revenue) / yesterdayGroup.revenue) * 100).toFixed(1))
      : (todayGroup.revenue > 0 ? 100 : 0)
    const revenueIndicator = revenueDiff > 0 ? '↑ Increased' : revenueDiff < 0 ? '↓ Decreased' : '→ No change'

    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    let weeklyRevenue = 0
    let monthlyRevenue = 0
    let totalRevenue = 0

    days.forEach(d => {
      const dDate = new Date(d.date)
      totalRevenue += d.revenue || 0
      if (dDate >= sevenDaysAgo) weeklyRevenue += d.revenue || 0
      if (dDate >= thirtyDaysAgo) monthlyRevenue += d.revenue || 0
    })

    const orders = await this.getOrdersTable()
    const orderStatusMap = {
      PLACED: 0,
      PROCESSING: 0,
      SHIPPED: 0,
      'OUT FOR DELIVERY': 0,
      DELIVERED: 0,
      CANCELLED: 0
    }

    orders.forEach(o => {
      const st = (o.orderStatus || 'PLACED').toUpperCase()
      if (orderStatusMap[st] !== undefined) {
        orderStatusMap[st]++
      } else {
        orderStatusMap[st] = 1
      }
    })

    const products = await this.getProductsTable()
    const lowStockProducts = products
      .filter(p => Number(p.stock) <= Number(lowStockThreshold))
      .map(p => ({
        productId: p.productId,
        productName: p.productName,
        category: p.category,
        price: p.price,
        stock: p.stock,
        status: p.stock === 0 ? 'OUT_OF_STOCK' : 'LOW_STOCK'
      }))

    return {
      today: {
        orders: todayGroup.orders,
        revenue: todayGroup.revenue,
        users: todayGroup.users,
        payments: todayGroup.payments,
        productUpdates: todayGroup.productsUpdated,
        cartActivity: todayGroup.cartActivity,
        wishlistActivity: todayGroup.wishlistActivity,
        interactions: todayGroup.interactions,
        lowStock: lowStockProducts.length
      },
      yesterday: {
        orders: yesterdayGroup.orders,
        revenue: yesterdayGroup.revenue
      },
      comparison: {
        orders: {
          today: todayGroup.orders,
          yesterday: yesterdayGroup.orders,
          diff: ordersDiff,
          percent: ordersChange,
          indicator: ordersIndicator,
          formatted: `${ordersDiff >= 0 ? '+' : ''}${ordersDiff} (${ordersChange >= 0 ? '+' : ''}${ordersChange}%)`
        },
        revenue: {
          today: todayGroup.revenue,
          yesterday: yesterdayGroup.revenue,
          diff: revenueDiff,
          percent: revenueChange,
          indicator: revenueIndicator,
          formatted: `${revenueDiff >= 0 ? '+₹' : '-₹'}${Math.abs(revenueDiff)} (${revenueChange >= 0 ? '+' : ''}${revenueChange}%)`
        }
      },
      change: {
        ordersPercent: ordersChange,
        revenuePercent: revenueChange
      },
      revenueSummary: {
        today: todayGroup.revenue,
        yesterday: yesterdayGroup.revenue,
        weekly: weeklyRevenue,
        monthly: monthlyRevenue,
        total: totalRevenue
      },
      orderStatus: orderStatusMap,
      lowStockProducts,
      lowStockThreshold: Number(lowStockThreshold),
      serverStatus: {
        backend: 'ONLINE',
        database: 'CONNECTED',
        sse: 'CONNECTED'
      },
      lastUpdated: this.lastUpdated || new Date().toISOString()
    }
  }

  // --- DATE RANGE SUMMARY ---
  async getDateRangeSummary(fromDateStr, toDateStr) {
    const days = await this.getDailyDatabaseSummary()
    if (!fromDateStr || !toDateStr) return { success: true, count: days.length, days }

    const fromDate = new Date(fromDateStr)
    const toDate = new Date(toDateStr)
    toDate.setHours(23, 59, 59, 999)

    const filtered = days.filter(d => {
      const dayDate = new Date(d.date)
      return dayDate >= fromDate && dayDate <= toDate
    })

    return {
      success: true,
      fromDate: fromDateStr,
      toDate: toDateStr,
      count: filtered.length,
      days: filtered
    }
  }

  // --- ANALYTICS SERIES (7-DAY / 30-DAY GRAPHS) ---
  async getAnalyticsSeries(daysCount = 7) {
    const dailySummary = await this.getDailyDatabaseSummary()
    const resultSeries = []

    const numDays = Number(daysCount) || 7
    const today = new Date()

    for (let i = numDays - 1; i >= 0; i--) {
      const targetDate = new Date(today)
      targetDate.setDate(targetDate.getDate() - i)
      const dateKey = targetDate.toISOString().split('T')[0]

      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      const formattedLabel = `${monthNames[targetDate.getMonth()]} ${String(targetDate.getDate()).padStart(2, '0')}`

      const dayGroup = dailySummary.find(d => d.date === dateKey)
      resultSeries.push({
        date: dateKey,
        label: formattedLabel,
        orders: dayGroup ? dayGroup.orders : 0,
        revenue: dayGroup ? dayGroup.revenue : 0
      })
    }

    return resultSeries
  }

  // --- GLOBAL DATABASE SEARCH ---
  async searchDatabase(query = '') {
    if (!query || !query.trim()) {
      return {
        success: true,
        query: '',
        results: { users: [], products: [], orders: [], payments: [] }
      }
    }

    const q = query.toLowerCase().trim()

    const users = await this.getUsersTable()
    const products = await this.getProductsTable()
    const orders = await this.getOrdersTable()
    const payments = await this.getPaymentsTable()

    const matchedUsers = users.filter(u =>
      (u.userId && u.userId.toLowerCase().includes(q)) ||
      (u.name && u.name.toLowerCase().includes(q)) ||
      (u.email && u.email.toLowerCase().includes(q)) ||
      (u.phone && u.phone.toLowerCase().includes(q))
    )

    const matchedProducts = products.filter(p =>
      (p.productId && p.productId.toLowerCase().includes(q)) ||
      (p.productName && p.productName.toLowerCase().includes(q)) ||
      (p.category && p.category.toLowerCase().includes(q))
    )

    const matchedOrders = orders.filter(o =>
      (o.orderId && o.orderId.toLowerCase().includes(q)) ||
      (o.userId && o.userId.toLowerCase().includes(q)) ||
      (o.items && o.items.toLowerCase().includes(q)) ||
      (o.orderStatus && o.orderStatus.toLowerCase().includes(q)) ||
      (o.createdAt && o.createdAt.toLowerCase().includes(q))
    )

    const matchedPayments = payments.filter(p =>
      (p.transactionId && p.transactionId.toLowerCase().includes(q)) ||
      (p.orderId && p.orderId.toLowerCase().includes(q)) ||
      (p.userId && p.userId.toLowerCase().includes(q)) ||
      (p.paymentMethod && p.paymentMethod.toLowerCase().includes(q))
    )

    return {
      success: true,
      query,
      results: {
        users: matchedUsers,
        products: matchedProducts,
        orders: matchedOrders,
        payments: matchedPayments
      }
    }
  }

  // --- AUTOMATIC 30-DAY BACKUP SYSTEM ---
  runDailyBackup() {
    try {
      const backupsDir = path.join(LOCAL_DATA_DIR, 'backups')
      if (!fs.existsSync(backupsDir)) {
        fs.mkdirSync(backupsDir, { recursive: true })
      }

      const todayKey = new Date().toISOString().split('T')[0]
      const todayBackupDir = path.join(backupsDir, todayKey)

      if (!fs.existsSync(todayBackupDir)) {
        fs.mkdirSync(todayBackupDir, { recursive: true })
      }

      const tablesToBackup = ['users.json', 'products.json', 'carts.json', 'wishlists.json', 'orders.json', 'payments.json', 'interactions.json']
      tablesToBackup.forEach(filename => {
        const srcPath = path.join(LOCAL_DATA_DIR, filename)
        const destPath = path.join(todayBackupDir, filename)
        if (fs.existsSync(srcPath)) {
          fs.copyFileSync(srcPath, destPath)
        }
      })

      // Prune backups older than 30 days
      const existingBackups = fs.readdirSync(backupsDir).filter(f => {
        try {
          return fs.statSync(path.join(backupsDir, f)).isDirectory()
        } catch {
          return false
        }
      })

      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      existingBackups.forEach(folderName => {
        try {
          const folderDate = new Date(folderName)
          if (!isNaN(folderDate.getTime()) && folderDate < thirtyDaysAgo) {
            fs.rmSync(path.join(backupsDir, folderName), { recursive: true, force: true })
          }
        } catch {
          // ignore error
        }
      })
    } catch (err) {
      console.error('Error during daily database backup:', err.message)
    }
  }

  getBackupsInfo() {
    try {
      const backupsDir = path.join(LOCAL_DATA_DIR, 'backups')
      if (!fs.existsSync(backupsDir)) {
        return { success: true, count: 0, backups: [] }
      }
      const existingBackups = fs.readdirSync(backupsDir)
        .filter(f => {
          try {
            return fs.statSync(path.join(backupsDir, f)).isDirectory()
          } catch {
            return false
          }
        })
        .sort((a, b) => b.localeCompare(a))

      return {
        success: true,
        count: existingBackups.length,
        backups: existingBackups.map(folder => ({
          date: folder,
          path: `backend/data/backups/${folder}/`
        }))
      }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }
}

const db = new DatabaseAdapter()

module.exports = db
