const db = require('../shared/db')
const { buildResponse, getPathParams, getQueryParams, getUserFromEvent } = require('../shared/utils')

/**
 * AWS Lambda Handler for Recommendation Microservice
 */
exports.handler = async (event, context) => {
  const httpMethod = event.httpMethod || event.requestContext?.http?.method || 'GET'
  const path = event.path || event.requestContext?.http?.path || '/recommendations/trending'
  const pathParams = getPathParams(event)
  const queryParams = getQueryParams(event)
  const user = getUserFromEvent(event)
  const userId = user?.id || 'default-user'

  if (httpMethod === 'OPTIONS') {
    return buildResponse(200, { status: 'OK' }, {}, event)
  }

  try {
    // 1. GET /recommendations/trending
    if (httpMethod === 'GET' && path.includes('/trending')) {
      const limit = Number(queryParams.limit || 6)
      const list = await db.getTrendingRecommendations(limit)
      return buildResponse(200, {
        success: true,
        type: 'trending',
        recommendations: list
      }, {}, event)
    }

    // 2. GET /recommendations/{productId}
    const productId = pathParams.productId || path.split('/recommendations/')[1]
    if (httpMethod === 'GET' && productId && !productId.includes('user') && !productId.includes('trending')) {
      // Record view interaction
      await db.recordInteraction(userId, productId, 'VIEW')

      const limit = Number(queryParams.limit || 4)
      const list = await db.getRecommendationsForProduct(productId, limit)
      return buildResponse(200, {
        success: true,
        type: 'item-based-content-similarity',
        targetProductId: productId,
        recommendations: list
      }, {}, event)
    }

    // 3. GET /recommendations/user/{userId}
    if (httpMethod === 'GET' && path.includes('/user')) {
      const targetUserId = path.split('/user/')[1] || userId
      const list = await db.getTrendingRecommendations(6)
      return buildResponse(200, {
        success: true,
        type: 'user-personalized-history',
        userId: targetUserId,
        recommendations: list
      }, {}, event)
    }

    return buildResponse(404, { success: false, message: 'Route not found in recommendation microservice' }, {}, event)
  } catch (err) {
    return buildResponse(500, { success: false, message: 'Internal Server Error', error: err.message }, {}, event)
  }
}
