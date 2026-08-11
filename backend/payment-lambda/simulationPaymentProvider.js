const PaymentProvider = require('./paymentProvider')
const db = require('../shared/db')

/**
 * Simulation Payment Provider
 * Handles demo payment workflows for UPI, Cards, Net Banking, and Cash on Delivery (COD)
 */
class SimulationPaymentProvider extends PaymentProvider {
  constructor() {
    super()
    this.merchantUpiId = process.env.PAYMENT_UPI_ID || 'merchant@upi'
    this.merchantName = process.env.PAYMENT_MERCHANT_NAME || 'E-Commerce Platform'
    this.mode = 'simulation'
  }

  /**
   * Creates a payment intent session in simulation mode.
   */
  async createPayment({ amount, currency = 'INR', paymentMethod = 'UPI', userId = 'default-user', customerName = 'Valued Customer' }) {
    const numericAmount = Number(amount)

    if (isNaN(numericAmount) || numericAmount <= 0) {
      const err = new Error('Payment amount must be greater than zero.')
      err.statusCode = 400
      throw err
    }

    const isCod = String(paymentMethod).toLowerCase().includes('cod') || String(paymentMethod).toLowerCase().includes('cash')
    const txnId = `TXN-SIM-${Math.floor(10000000 + Math.random() * 90000000)}`
    const intentId = `pi_sim_${Math.random().toString(36).substring(2, 12)}`

    const transactionRecord = {
      transactionId: txnId,
      intentId,
      userId,
      customerName,
      amount: numericAmount,
      currency,
      method: paymentMethod,
      upiId: this.merchantUpiId,
      merchantName: this.merchantName,
      status: isCod ? 'COD_PENDING' : 'PENDING',
      mode: this.mode,
      verified: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    // Persist to DynamoDB store
    db.savePaymentTransaction(transactionRecord)

    return {
      success: true,
      mode: this.mode,
      message: 'Demo Payment Intent Created',
      paymentIntent: {
        id: intentId,
        transactionId: txnId,
        amount: numericAmount,
        currency,
        merchantUpiId: this.merchantUpiId,
        merchantName: this.merchantName,
        status: transactionRecord.status,
        mode: this.mode
      }
    }
  }

  /**
   * Verifies an existing simulation payment session.
   */
  async verifyPayment({ transactionId, paymentIntentId, userId = 'default-user', amount }) {
    const record = db.getPaymentTransaction(transactionId || paymentIntentId)

    if (!record) {
      const err = new Error('Payment transaction record not found.')
      err.statusCode = 404
      throw err
    }

    // Security Check 1: User ownership
    if (record.userId && record.userId !== userId && userId !== 'admin' && record.userId !== 'default-user') {
      const err = new Error('Unauthorized payment verification attempt.')
      err.statusCode = 403
      throw err
    }

    // Security Check 2: Single-use verification (prevent duplicate verification)
    if (record.verified || record.status === 'SUCCEEDED') {
      const err = new Error('Payment transaction has already been verified.')
      err.statusCode = 400
      throw err
    }

    // Security Check 3: Amount match check (if amount provided)
    if (amount && Number(amount) !== record.amount) {
      const err = new Error(`Payment amount mismatch. Expected: ${record.amount}, Received: ${amount}`)
      err.statusCode = 400
      throw err
    }

    // Update status in DynamoDB store
    record.status = record.status === 'COD_PENDING' ? 'COD_CONFIRMED' : 'SUCCEEDED'
    record.verified = true
    record.updatedAt = new Date().toISOString()

    db.savePaymentTransaction(record)

    return {
      success: true,
      mode: this.mode,
      message: 'Demo payment verified successfully',
      status: record.status,
      transactionId: record.transactionId,
      amount: record.amount,
      method: record.method,
      verifiedAt: record.updatedAt
    }
  }

  /**
   * Refunds a simulation payment transaction.
   */
  async refundPayment({ transactionId, amount, reason = 'Customer request' }) {
    const record = db.getPaymentTransaction(transactionId)

    if (!record) {
      const err = new Error('Payment transaction not found for refund.')
      err.statusCode = 404
      throw err
    }

    record.status = 'REFUNDED'
    record.refundedAmount = Number(amount) || record.amount
    record.refundReason = reason
    record.updatedAt = new Date().toISOString()

    db.savePaymentTransaction(record)

    return {
      success: true,
      mode: this.mode,
      message: 'Demo refund processed successfully',
      refundId: `RFD-SIM-${Math.floor(100000 + Math.random() * 900000)}`,
      transactionId: record.transactionId,
      amount: record.refundedAmount
    }
  }
}

module.exports = SimulationPaymentProvider
