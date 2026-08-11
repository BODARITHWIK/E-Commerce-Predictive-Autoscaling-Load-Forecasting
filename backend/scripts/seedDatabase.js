/**
 * Database Seed Script
 * Idempotently populates default products and admin user into backend storage
 */

const db = require('../shared/db')

async function seedDatabase() {
  console.log('🌱 Starting database seeding...')
  try {
    // 1. Seed Products
    const products = await db.getProducts()
    console.log(`📦 Catalog items count: ${products.length}`)

    // 2. Seed Admin User
    const admin = await db.findUserByEmail('admin@ecommerce.com')
    if (!admin) {
      const createdAdmin = await db.createUser({
        name: 'Demo Admin User',
        email: 'admin@ecommerce.com',
        phone: '+91 9876543210',
        address: 'K L Deemed to be University, Green Fields, Vaddeswaram, Guntur, AP - 522502',
        passwordHash: 'admin123',
        role: 'admin'
      })
      console.log('👤 Admin user created:', createdAdmin.email)
    } else {
      console.log('👤 Admin user already exists:', admin.email)
    }

    console.log('✅ Database seeding completed successfully!')
  } catch (err) {
    console.error('❌ Seeding error:', err.message)
  }
}

seedDatabase()
