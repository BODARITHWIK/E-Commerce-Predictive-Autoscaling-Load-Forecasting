const db = require('../shared/db')
const { buildResponse, parseBody, getUserFromEvent } = require('../shared/utils')

/**
 * AWS Lambda Handler for Cart Microservice
 */
exports.handler = async (event, context) => {
  const httpMethod = event.httpMethod || event.requestContext?.http?.method || 'GET'
  const path = event.path || event.requestContext?.http?.path || '/cart'
  const user = getUserFromEvent(event)
  const userId = user?.id || 'default-user'

  if (httpMethod === 'OPTIONS') {
    return buildResponse(200, { status: 'OK' }, {}, event)
  }

  try {
    // 1. GET /cart
    if (httpMethod === 'GET') {
      const items = await db.getCart(userId)
      const subtotal = items.reduce((sum, i) => sum + (Number(i.price) * Number(i.quantity)), 0)
      const itemCount = items.reduce((sum, i) => sum + Number(i.quantity), 0)

      return buildResponse(200, {
        success: true,
        userId,
        items,
        itemCount,
        subtotal
      }, {}, event)
    }

    // 2. PUT /cart (Sync complete cart array)
    if (httpMethod === 'PUT') {
      const body = parseBody(event)
      const items = Array.isArray(body) ? body : (body.items || [])
      const synced = await db.syncCart(userId, items)
      const subtotal = synced.reduce((sum, i) => sum + (Number(i.price) * Number(i.quantity)), 0)
      const itemCount = synced.reduce((sum, i) => sum + Number(i.quantity), 0)

      return buildResponse(200, {
        success: true,
        message: 'Cart synced successfully',
        items: synced,
        itemCount,
        subtotal
      }, {}, event)
    }

    // 3. POST /cart/item (Add or increase item)
    if (httpMethod === 'POST' && (path.includes('/item') || path === '/cart')) {
      const item = parseBody(event)
      if (!item.id && !item.productId) {
        return buildResponse(400, { success: false, message: 'Product item details are required' }, {}, event)
      }

      const currentItems = await db.getCart(userId)
      const targetKey = item.cartItemId || item.id || item.productId
      const idx = currentItems.findIndex(i => (i.cartItemId || i.id || i.productId) === targetKey)

      if (idx > -1) {
        currentItems[idx].quantity += Number(item.quantity || 1)
      } else {
        currentItems.push({
          cartItemId: targetKey,
          id: item.id || item.productId,
          name: item.name || 'Product',
          price: Number(item.price || 0),
          quantity: Number(item.quantity || 1),
          image: item.image || ''
        })
      }

      const updated = await db.syncCart(userId, currentItems)
      return buildResponse(200, {
        success: true,
        message: 'Item added to cart',
        items: updated
      }, {}, event)
    }

    // 4. DELETE /cart (Clear cart)
    if (httpMethod === 'DELETE') {
      const cleared = await db.clearCart(userId)
      return buildResponse(200, {
        success: true,
        message: 'Cart cleared successfully',
        items: cleared
      }, {}, event)
    }

    return buildResponse(404, { success: false, message: 'Route not found in cart microservice' }, {}, event)
  } catch (err) {
    return buildResponse(500, { success: false, message: 'Internal Server Error', error: err.message }, {}, event)
  }
}
