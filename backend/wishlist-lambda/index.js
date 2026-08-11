const db = require('../shared/db')
const { buildResponse, parseBody, getPathParams, getUserFromEvent } = require('../shared/utils')

/**
 * AWS Lambda Handler for Wishlist Microservice
 */
exports.handler = async (event, context) => {
  const httpMethod = event.httpMethod || event.requestContext?.http?.method || 'GET'
  const path = event.path || event.requestContext?.http?.path || '/wishlist'
  const pathParams = getPathParams(event)
  const user = getUserFromEvent(event)
  const userId = user?.id || 'default-user'

  if (httpMethod === 'OPTIONS') {
    return buildResponse(200, { status: 'OK' }, {}, event)
  }

  try {
    // 1. GET /wishlist
    if (httpMethod === 'GET') {
      const items = await db.getWishlist(userId)
      return buildResponse(200, {
        success: true,
        userId,
        itemCount: items.length,
        items
      }, {}, event)
    }

    // 2. POST /wishlist/toggle
    if (httpMethod === 'POST' && (path.includes('/toggle') || path === '/wishlist')) {
      const { productId, id } = parseBody(event)
      const targetId = productId || id

      if (!targetId) {
        return buildResponse(400, { success: false, message: 'productId is required' }, {}, event)
      }

      const res = await db.toggleWishlist(userId, String(targetId))
      return buildResponse(200, {
        success: true,
        message: res.added ? 'Added to wishlist' : 'Removed from wishlist',
        added: res.added,
        itemCount: res.itemCount,
        items: res.items
      }, {}, event)
    }

    // 3. DELETE /wishlist/item/{id}
    if (httpMethod === 'DELETE' && path.includes('/item')) {
      const targetId = pathParams.id || path.split('/wishlist/item/')[1]
      const res = await db.toggleWishlist(userId, String(targetId))
      return buildResponse(200, {
        success: true,
        message: 'Item removed from wishlist',
        items: res.items
      }, {}, event)
    }

    return buildResponse(404, { success: false, message: 'Route not found in wishlist microservice' }, {}, event)
  } catch (err) {
    return buildResponse(500, { success: false, message: 'Internal Server Error', error: err.message }, {}, event)
  }
}
