const SimulationPaymentProvider = require('./simulationPaymentProvider')
const { buildResponse, parseBody, getUserFromEvent } = require('../shared/utils')

// Instantiate Payment Provider (Simulation Mode default)
const paymentProvider = new SimulationPaymentProvider()

/**
 * AWS Lambda Handler for Payment Microservice
 */
exports.handler = async (event, context) => {
  const httpMethod = event.httpMethod || event.requestContext?.http?.method || 'POST'
  const path = event.path || event.requestContext?.http?.path || '/payment/create-intent'
  const user = getUserFromEvent(event)
  const userId = user?.id || 'default-user'
  const customerName = user?.name || 'Valued Customer'

  if (httpMethod === 'OPTIONS') {
    return buildResponse(200, { status: 'OK' }, {}, event)
  }

  try {
    // 1. POST /payment/create-intent
    if (httpMethod === 'POST' && path.includes('/create-intent')) {
      const { amount, currency = 'INR', paymentMethod = 'UPI' } = parseBody(event)

      try {
        const result = await paymentProvider.createPayment({
          amount,
          currency,
          paymentMethod,
          userId,
          customerName
        })
        return buildResponse(200, result, {}, event)
      } catch (err) {
        return buildResponse(err.statusCode || 400, { success: false, message: err.message }, {}, event)
      }
    }

    // 2. POST /payment/verify
    if (httpMethod === 'POST' && path.includes('/verify')) {
      const { paymentIntentId, transactionId, amount } = parseBody(event)
      const targetId = transactionId || paymentIntentId

      if (!targetId) {
        return buildResponse(400, { success: false, message: 'Transaction ID or payment intent ID is required' }, {}, event)
      }

      try {
        const result = await paymentProvider.verifyPayment({
          transactionId: targetId,
          paymentIntentId: targetId,
          userId,
          amount
        })
        return buildResponse(200, result, {}, event)
      } catch (err) {
        return buildResponse(err.statusCode || 400, { success: false, message: err.message }, {}, event)
      }
    }

    // 3. POST /payment/process (Legacy / Mock Direct Process)
    if (httpMethod === 'POST' && (path.includes('/process') || path === '/payment')) {
      const { amount, paymentMethod = 'UPI' } = parseBody(event)

      try {
        const intentResult = await paymentProvider.createPayment({
          amount,
          paymentMethod,
          userId,
          customerName
        })

        const verifyResult = await paymentProvider.verifyPayment({
          transactionId: intentResult.paymentIntent.transactionId,
          userId,
          amount: Number(amount)
        })

        return buildResponse(200, {
          success: true,
          mode: 'simulation',
          message: 'Demo payment processed successfully',
          transactionId: verifyResult.transactionId,
          amount: verifyResult.amount,
          paymentMethod,
          status: verifyResult.status,
          timestamp: verifyResult.verifiedAt
        }, {}, event)
      } catch (err) {
        return buildResponse(err.statusCode || 400, { success: false, message: err.message }, {}, event)
      }
    }

    return buildResponse(404, { success: false, message: 'Route not found in payment microservice' }, {}, event)
  } catch (err) {
    return buildResponse(500, { success: false, message: 'Internal Server Error', error: err.message }, {}, event)
  }
}
