const db = require('../shared/db')
const { buildResponse, parseBody, getQueryParams, getPathParams, getUserFromEvent } = require('../shared/utils')

/**
 * AWS Lambda Handler for Products Microservice
 */
exports.handler = async (event, context) => {
  const httpMethod = event.httpMethod || event.requestContext?.http?.method || 'GET'
  const path = event.path || event.requestContext?.http?.path || '/products'
  const queryParams = getQueryParams(event)
  const pathParams = getPathParams(event)
  const user = getUserFromEvent(event)

  if (httpMethod === 'OPTIONS') {
    return buildResponse(200, { status: 'OK' }, {}, event)
  }

  try {
    // 1. GET /products/search
    if (httpMethod === 'GET' && path.includes('/products/search')) {
      const q = queryParams.q || queryParams.search || ''
      const results = await db.getProducts({ search: q })
      return buildResponse(200, {
        success: true,
        count: results.length,
        query: q,
        products: results
      }, {}, event)
    }

    // 2. GET /products/{id}
    const productId = pathParams.id || (path.split('/products/')[1] ? path.split('/products/')[1].split('/')[0] : null)
    if (httpMethod === 'GET' && productId && productId !== 'search' && productId !== '') {
      const product = await db.getProductById(productId)
      if (!product) {
        return buildResponse(404, { success: false, message: 'Product not found' }, {}, event)
      }
      return buildResponse(200, { success: true, product }, {}, event)
    }

    // 3. GET /products (List with filters)
    if (httpMethod === 'GET' && (!productId || productId === 'search' || productId === '')) {
      const category = queryParams.category || queryParams.cat
      const search = queryParams.q || queryParams.search
      const minPrice = queryParams.minPrice
      const maxPrice = queryParams.maxPrice
      const sortBy = queryParams.sortBy

      const products = await db.getProducts({ category, search, minPrice, maxPrice, sortBy })
      return buildResponse(200, {
        success: true,
        count: products.length,
        products
      }, {}, event)
    }

    // Admin Role Check for Mutating Operations (POST, PUT, DELETE)
    if (httpMethod === 'POST' || httpMethod === 'PUT' || httpMethod === 'DELETE') {
      const isUserAdmin = user && (user.role === 'admin' || user.email === 'admin@ecommerce.com' || user.id === 'usr-1')
      if (!isUserAdmin) {
        return buildResponse(403, { success: false, message: 'Forbidden: Admin access required' }, {}, event)
      }
    }

    // 4. POST /products (Create product - Admin)
    if (httpMethod === 'POST') {
      const body = parseBody(event)
      if (!body.name || !body.price || !body.category) {
        return buildResponse(400, { success: false, message: 'Name, price, and category are required' }, {}, event)
      }
      const created = await db.createProduct(body)
      return buildResponse(201, { success: true, message: 'Product created successfully', product: created }, {}, event)
    }

    // 5. PUT /products/{id} (Update product - Admin)
    if (httpMethod === 'PUT' && productId) {
      const body = parseBody(event)
      const updated = await db.updateProduct(productId, body)
      if (!updated) {
        return buildResponse(404, { success: false, message: 'Product not found' }, {}, event)
      }
      return buildResponse(200, { success: true, message: 'Product updated successfully', product: updated }, {}, event)
    }

    // 6. DELETE /products/{id} (Delete product - Admin)
    if (httpMethod === 'DELETE' && productId) {
      const deleted = await db.deleteProduct(productId)
      if (!deleted) {
        return buildResponse(404, { success: false, message: 'Product not found' }, {}, event)
      }
      return buildResponse(200, { success: true, message: 'Product deleted successfully' }, {}, event)
    }

    return buildResponse(404, { success: false, message: 'Route not found in products microservice' }, {}, event)
  } catch (err) {
    return buildResponse(500, { success: false, message: 'Internal Server Error', error: err.message }, {}, event)
  }
}
