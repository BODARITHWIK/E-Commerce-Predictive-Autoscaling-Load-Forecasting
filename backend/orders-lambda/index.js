const db = require('../shared/db')
const { buildResponse, parseBody, getPathParams, getUserFromEvent } = require('../shared/utils')

/**
 * AWS Lambda Handler for Orders Microservice
 */
exports.handler = async (event, context) => {
  const httpMethod = event.httpMethod || event.requestContext?.http?.method || 'GET'
  const path = event.path || event.requestContext?.http?.path || '/orders'
  const pathParams = getPathParams(event)
  const user = getUserFromEvent(event)
  const userId = user?.id || 'default-user'

  if (httpMethod === 'OPTIONS') {
    return buildResponse(200, { status: 'OK' }, {}, event)
  }

  try {
    // 1. GET /orders/{id}
    const orderId = pathParams.id || (path.split('/orders/')[1] ? path.split('/orders/')[1].split('/')[0] : null)
    if (httpMethod === 'GET' && orderId && orderId !== 'status') {
      const order = await db.getOrderById(orderId)
      if (!order) {
        return buildResponse(404, { success: false, message: 'Order not found' }, {}, event)
      }
      return buildResponse(200, { success: true, order }, {}, event)
    }

    // 2. GET /orders
    if (httpMethod === 'GET' && (!orderId || orderId === '')) {
      const orders = await db.getOrders(userId)
      return buildResponse(200, {
        success: true,
        count: orders.length,
        orders
      }, {}, event)
    }

    // 3. POST /orders (Create Order)
    if (httpMethod === 'POST' && (!orderId || orderId === '')) {
      const body = parseBody(event)
      if (!body.items || body.items.length === 0) {
        return buildResponse(400, { success: false, message: 'Order items cannot be empty' }, {}, event)
      }

      const newOrder = await db.createOrder(userId, body)
      return buildResponse(201, {
        success: true,
        message: 'Order created successfully',
        order: newOrder
      }, {}, event)
    }

    // 4. PUT /orders/{id}/status
    if ((httpMethod === 'PUT' || httpMethod === 'PATCH') && path.includes('/status')) {
      const targetId = path.split('/orders/')[1].split('/status')[0]
      const { status } = parseBody(event)

      const updated = await db.updateOrderStatus(targetId, status)
      if (!updated) {
        return buildResponse(404, { success: false, message: 'Order not found' }, {}, event)
      }
      return buildResponse(200, {
        success: true,
        message: `Order status updated to ${status}`,
        order: updated
      }, {}, event)
    }

    // 5. POST /orders/{id}/cancel
    if (httpMethod === 'POST' && path.includes('/cancel')) {
      const targetId = path.split('/orders/')[1].split('/cancel')[0]
      const updated = await db.updateOrderStatus(targetId, 'Cancelled')
      if (!updated) {
        return buildResponse(404, { success: false, message: 'Order not found' }, {}, event)
      }
      return buildResponse(200, {
        success: true,
        message: 'Order cancelled successfully',
        order: updated
      }, {}, event)
    }

    return buildResponse(404, { success: false, message: 'Route not found in orders microservice' }, {}, event)
  } catch (err) {
    return buildResponse(500, { success: false, message: 'Internal Server Error', error: err.message }, {}, event)
  }
}
