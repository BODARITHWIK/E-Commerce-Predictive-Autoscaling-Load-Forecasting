/**
 * Payment Provider Abstract Interface
 * Enables modular switching between Simulation Mode and Real Payment Gateways (e.g. Razorpay, Stripe, PhonePe PG)
 */
class PaymentProvider {
  /**
   * Creates a payment transaction intent session.
   * @param {Object} params - { amount, currency, paymentMethod, userId, customerName }
   * @returns {Promise<Object>} Created payment transaction record
   */
  async createPayment(params) {
    throw new Error('createPayment method must be implemented by payment provider')
  }

  /**
   * Verifies an existing payment transaction session.
   * @param {Object} params - { transactionId, paymentIntentId, userId, amount }
   * @returns {Promise<Object>} Verification status record
   */
  async verifyPayment(params) {
    throw new Error('verifyPayment method must be implemented by payment provider')
  }

  /**
   * Refunds a payment transaction.
   * @param {Object} params - { transactionId, amount, reason }
   * @returns {Promise<Object>} Refund record
   */
  async refundPayment(params) {
    throw new Error('refundPayment method must be implemented by payment provider')
  }
}

module.exports = PaymentProvider
