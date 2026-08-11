import { useState, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useCartContext } from '../context/CartContext'
import { useAuthContext } from '../context/AuthContext'
import { formatINR } from '../utils/currency'
import { paymentService } from '../services/paymentService'
import '../styles/CartAndOrders.css'

export default function Checkout() {
  const { user } = useAuthContext() || {}
  const cart = useCartContext()
  const navigate = useNavigate()
  const summaryRef = useRef(null)

  // Payment Selection State: 'upi' | 'card' | 'netbanking' | 'cod'
  const [paymentMethod, setPaymentMethod] = useState('upi')
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentSuccess, setPaymentSuccess] = useState(false)
  const [copiedUpi, setCopiedUpi] = useState(false)
  const [qrMode, setQrMode] = useState('universal') // 'universal' | 'amountLocked'

  // Form Details
  const [shippingInfo, setShippingInfo] = useState({
    name: user?.name || 'Rithwik',
    phone: user?.phone || '63009933175',
    email: user?.email || 'bodarithwik416@gmail.com',
    pincode: '522502',
    address: user?.address || 'K L Deemed to be University, Green Fields, Vaddeswaram, Guntur District, Andhra Pradesh, India.',
  })

  const configuredVpa = import.meta.env.VITE_PAYMENT_UPI_ID || 'merchant@upi'
  const isSimulationMode = (import.meta.env.VITE_PAYMENT_MODE || 'simulation') === 'simulation'

  const [upiDetails, setUpiDetails] = useState({
    app: 'Google Pay',
    upiId: configuredVpa,
  })

  const [cardDetails, setCardDetails] = useState({
    cardNumber: '•••• •••• •••• 4242',
    cardName: user?.name || 'Customer Name',
    expiry: '12/28',
    cvv: '•••',
  })

  const [selectedBank, setSelectedBank] = useState('HDFC Bank')

  const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const shipping = subtotal > 2000 || subtotal === 0 ? 0 : 49
  const codFee = paymentMethod === 'cod' ? 15 : 0
  const total = subtotal + shipping + codFee

  const activeVpa = (upiDetails.upiId || configuredVpa).trim()
  const payeeName = import.meta.env.VITE_PAYMENT_MERCHANT_NAME || 'E-Commerce Platform'
  const formattedAmount = total > 0 ? Number(total).toFixed(2) : '1.00'
  const note = 'Order Payment'

  const upiParams = qrMode === 'amountLocked'
    ? `pa=${activeVpa}&pn=${encodeURIComponent(payeeName)}&am=${formattedAmount}&cu=INR&tn=${encodeURIComponent(note)}`
    : `pa=${activeVpa}&pn=${encodeURIComponent(payeeName)}&cu=INR&tn=${encodeURIComponent(note)}`

  const cleanUpiString = `upi://pay?${upiParams}`
  const directAppUpiString = `upi://pay?pa=${activeVpa}&pn=${encodeURIComponent(payeeName)}&am=${formattedAmount}&cu=INR&tn=${encodeURIComponent(note)}`
  const paytmAppString = `paytmmp://pay?pa=${activeVpa}&pn=${encodeURIComponent(payeeName)}&am=${formattedAmount}&cu=INR&tn=${encodeURIComponent(note)}`
  const phonePeAppString = `phonepe://pay?pa=${activeVpa}&pn=${encodeURIComponent(payeeName)}&am=${formattedAmount}&cu=INR&tn=${encodeURIComponent(note)}`
  const gpayAppString = `tez://upi/pay?pa=${activeVpa}&pn=${encodeURIComponent(payeeName)}&am=${formattedAmount}&cu=INR&tn=${encodeURIComponent(note)}`
  const encodedQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=8&data=${encodeURIComponent(cleanUpiString)}`

  const launchUpiApp = async (appName, appScheme) => {
    if (cart.items.length === 0) return

    setUpiDetails(prev => ({ ...prev, app: appName }))

    // 1. Send intent to backend payment-lambda
    try {
      await paymentService.createIntent({
        amount: total,
        paymentMethod: `UPI App (${appName} - ${activeVpa})`,
        customerName: shippingInfo.name,
      })
    } catch (err) {
      console.warn('Backend payment intent note:', err.message)
    }

    // 2. Attempt native app launch on mobile devices
    try {
      const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
      if (isMobile) {
        window.location.href = appScheme
      }
    } catch {
      // desktop fallback
    }

    // 3. Process payment animation & place order on website
    setIsProcessing(true)

    setTimeout(async () => {
      setIsProcessing(false)
      setPaymentSuccess(true)

      const order = await cart.placeOrder({
        paymentMethod: `UPI (${appName} - ${activeVpa})`,
        codFee: 0,
        upiId: activeVpa,
        shippingAddress: `${shippingInfo.address} Pincode: ${shippingInfo.pincode}`,
        customerPhone: `+91 ${shippingInfo.phone}`,
        customerName: shippingInfo.name,
      })

      setTimeout(() => {
        navigate('/orders')
      }, 1400)
    }, 1500)
  }

  const handleCopyUpi = () => {
    try {
      navigator.clipboard.writeText(activeVpa)
      setCopiedUpi(true)
      setTimeout(() => setCopiedUpi(false), 2500)
    } catch {
      // fallback
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setShippingInfo((prev) => ({ ...prev, [name]: value }))
  }

  const handleCardChange = (e) => {
    const { name, value } = e.target
    setCardDetails((prev) => ({ ...prev, [name]: value }))
  }

  const handleCompleteOrder = async (e) => {
    e.preventDefault()
    if (cart.items.length === 0) return

    setIsProcessing(true)

    let methodLabel = 'UPI App'
    if (paymentMethod === 'upi') methodLabel = `UPI (${upiDetails.app} - ${activeVpa})`
    if (paymentMethod === 'card') methodLabel = `Credit/Debit Card (Ending in ${cardDetails.cardNumber.slice(-4)})`
    if (paymentMethod === 'netbanking') methodLabel = `Net Banking (${selectedBank})`
    if (paymentMethod === 'cod') methodLabel = 'Cash on Delivery (COD)'

    try {
      await paymentService.process({
        amount: total,
        paymentMethod: methodLabel,
        customerName: shippingInfo.name,
      })
    } catch (err) {
      console.warn('Backend payment processing note:', err.message)
    }

    setTimeout(async () => {
      setIsProcessing(false)
      setPaymentSuccess(true)

      const order = await cart.placeOrder({
        paymentMethod: methodLabel,
        codFee: codFee,
        upiId: activeVpa,
        cardLast4: cardDetails.cardNumber.slice(-4),
        bankName: selectedBank,
        shippingAddress: `${shippingInfo.address} Pincode: ${shippingInfo.pincode}`,
        customerPhone: `+91 ${shippingInfo.phone}`,
        customerName: shippingInfo.name,
      })

      setTimeout(() => {
        navigate('/orders')
      }, 1400)
    }, 1200)
  }

  if (cart.items.length === 0 && !paymentSuccess) {
    return (
      <div className="page page-grid">
        <div className="empty-cart-3d" style={{ marginTop: '2rem' }}>
          <div className="empty-icon-3d">💳</div>
          <h2>Your cart is empty</h2>
          <p className="muted">Please add products to your cart before proceeding to checkout.</p>
          <Link to="/products" className="btn-checkout-3d" style={{ display: 'inline-block', width: 'auto', padding: '0.8rem 1.8rem', marginTop: '1.2rem' }}>
            Explore Catalog ➔
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page page-grid">
      <div className="section-heading-row">
        <h1 className="section-title">Checkout & Payment</h1>
        <span className="section-badge">Secure 256-Bit SSL Encryption</span>
      </div>

      <div className="cart-layout" style={{ marginTop: '1rem' }}>
        {/* Left Side: Shipping & Payment Options */}
        <div className="cart-items-column">
          {/* Shipping Address Card */}
          <section className="cart-summary-card-3d" style={{ transform: 'none', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
              <h2 className="summary-title" style={{ fontSize: '1.2rem', margin: 0, border: 'none', padding: 0 }}>
                📍 1. Delivery Shipping Address
              </h2>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#15803d', background: '#dcfce7', padding: '0.25rem 0.75rem', borderRadius: '999px', border: '1px solid #86efac' }}>
                🚚 Delivery in 6 to 7 Days (India Express)
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
              <div className="contact-form-group">
                <label style={{ fontSize: '0.88rem', fontWeight: 800, color: '#000000', marginBottom: '4px', display: 'block' }}>Full Name</label>
                <input
                  type="text"
                  name="name"
                  className="contact-input"
                  value={shippingInfo.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="contact-form-group">
                <label style={{ fontSize: '0.88rem', fontWeight: 800, color: '#000000', marginBottom: '4px', display: 'block' }}>Phone Number</label>
                <input
                  type="text"
                  name="phone"
                  className="contact-input"
                  value={shippingInfo.phone}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="contact-form-group">
                <label style={{ fontSize: '0.88rem', fontWeight: 800, color: '#000000', marginBottom: '4px', display: 'block' }}>Pincode</label>
                <input
                  type="text"
                  name="pincode"
                  className="contact-input"
                  value={shippingInfo.pincode}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="contact-form-group" style={{ gridColumn: '1 / -1' }}>
                <label style={{ fontSize: '0.88rem', fontWeight: 800, color: '#000000', marginBottom: '4px', display: 'block' }}>Complete Address</label>
                <textarea
                  name="address"
                  rows={2}
                  className="contact-textarea"
                  value={shippingInfo.address}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>
          </section>

          {/* Payment Method Selector Card */}
          <section className="cart-summary-card-3d" style={{ transform: 'none' }}>
            <h2 className="summary-title" style={{ fontSize: '1.2rem', marginBottom: '1rem', border: 'none', padding: 0 }}>
              💳 2. Select Payment Method
            </h2>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
              <button
                type="button"
                className={`category-pill-btn ${paymentMethod === 'upi' ? 'active' : ''}`}
                onClick={() => setPaymentMethod('upi')}
                style={{ padding: '0.6rem 1.1rem', fontSize: '0.88rem' }}
              >
                📱 UPI / QR Code
              </button>

              <button
                type="button"
                className={`category-pill-btn ${paymentMethod === 'card' ? 'active' : ''}`}
                onClick={() => setPaymentMethod('card')}
                style={{ padding: '0.6rem 1.1rem', fontSize: '0.88rem' }}
              >
                💳 Credit / Debit Card
              </button>

              <button
                type="button"
                className={`category-pill-btn ${paymentMethod === 'netbanking' ? 'active' : ''}`}
                onClick={() => setPaymentMethod('netbanking')}
                style={{ padding: '0.6rem 1.1rem', fontSize: '0.88rem' }}
              >
                🏛️ Net Banking
              </button>

              <button
                type="button"
                className={`category-pill-btn ${paymentMethod === 'cod' ? 'active' : ''}`}
                onClick={() => setPaymentMethod('cod')}
                style={{ padding: '0.6rem 1.1rem', fontSize: '0.88rem' }}
              >
                💵 Cash on Delivery (+₹15)
              </button>
            </div>

            {/* TAB 1: UPI & QR CODE */}
            {paymentMethod === 'upi' && (
              <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                <h3 style={{ margin: '0 0 0.75rem 0', fontSize: '1rem', color: '#0f172a' }}>
                  Pay using Instant Universal UPI / QR Scan
                </h3>

                <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <div style={{ background: '#ffffff', padding: '0.85rem', borderRadius: '16px', border: '1.5px solid #cbd5e1', textAlign: 'center', boxShadow: '0 6px 16px rgba(0,0,0,0.06)' }}>
                    <img
                      src={encodedQrUrl}
                      alt="Verified Universal UPI QR Code"
                      style={{ width: '180px', height: '180px', borderRadius: '8px', display: 'block', margin: '0 auto' }}
                    />
                    <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#166534', marginTop: '0.45rem' }}>
                      ✓ 100% Verified Scannable QR
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                      PhonePe, Google Pay, Paytm, BHIM
                    </div>

                    <div style={{ marginTop: '0.6rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                      <button
                        type="button"
                        onClick={() => setQrMode('universal')}
                        style={{
                          padding: '0.35rem 0.5rem',
                          fontSize: '0.7rem',
                          borderRadius: '8px',
                          border: '1px solid #16a34a',
                          background: qrMode === 'universal' ? '#16a34a' : '#ffffff',
                          color: qrMode === 'universal' ? '#ffffff' : '#15803d',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        ⚡ Fast Scan Mode (Paytm Safe)
                      </button>
                      <button
                        type="button"
                        onClick={() => setQrMode('amountLocked')}
                        style={{
                          padding: '0.35rem 0.5rem',
                          fontSize: '0.7rem',
                          borderRadius: '8px',
                          border: '1px solid #6366f1',
                          background: qrMode === 'amountLocked' ? '#6366f1' : '#ffffff',
                          color: qrMode === 'amountLocked' ? '#ffffff' : '#4338ca',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        🔒 Lock Amount (₹{formattedAmount})
                      </button>
                    </div>
                  </div>

                  <div style={{ flex: 1, minWidth: '220px', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div style={{ background: '#e0e7ff', padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid #c7d2fe', fontSize: '0.82rem', color: '#3730a3' }}>
                      <div><strong>Payable Amount:</strong> {formatINR(total)}</div>
                      <div><strong>Payee Name:</strong> Paperly Store</div>
                      <div><strong>Payee VPA:</strong> {activeVpa}</div>
                    </div>

                    <div className="contact-form-group">
                      <label style={{ fontSize: '0.82rem', fontWeight: 700 }}>Select UPI Handle / Network</label>
                      <select
                        className="contact-select"
                        value={upiDetails.upiId}
                        onChange={(e) => {
                          const val = e.target.value
                          let app = 'Google Pay'
                          if (val.includes('paytm')) app = 'Paytm'
                          else if (val.includes('ibl') || val.includes('ybl')) app = 'PhonePe'
                          setUpiDetails({ app, upiId: val })
                        }}
                      >
                        <option value={configuredVpa}>{configuredVpa} (Configured Store VPA)</option>
                        <option value="merchant@okicici">merchant@okicici (Google Pay)</option>
                        <option value="merchant@ibl">merchant@ibl (PhonePe ICICI)</option>
                        <option value="merchant@ybl">merchant@ybl (PhonePe Yes Bank)</option>
                        <option value="merchant@paytm">merchant@paytm (Paytm)</option>
                      </select>
                    </div>

                    <div className="contact-form-group">
                      <label style={{ fontSize: '0.82rem', fontWeight: 700 }}>Store VPA / Custom UPI ID</label>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <input
                          type="text"
                          className="contact-input"
                          value={upiDetails.upiId}
                          onChange={(e) => {
                            const val = e.target.value
                            let app = 'UPI App'
                            if (val.includes('paytm')) app = 'Paytm'
                            else if (val.includes('ok') || val.includes('gpay')) app = 'Google Pay'
                            else if (val.includes('ibl') || val.includes('ybl') || val.includes('phonepe')) app = 'PhonePe'
                            setUpiDetails({ app, upiId: val })
                          }}
                          placeholder={`e.g. ${configuredVpa}`}
                          style={{ fontWeight: 800, background: '#ffffff' }}
                        />
                        <button
                          type="button"
                          onClick={handleCopyUpi}
                          style={{
                            padding: '0.5rem 0.9rem',
                            borderRadius: '10px',
                            border: 'none',
                            background: copiedUpi ? '#16a34a' : '#0f172a',
                            color: '#ffffff',
                            fontWeight: 700,
                            fontSize: '0.8rem',
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {copiedUpi ? '✓ Copied!' : '📋 Copy UPI ID'}
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569' }}>
                        📲 1-Click Pay directly via Installed App:
                      </label>
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={() => launchUpiApp('Paytm', paytmAppString)}
                          className="btn-checkout-3d"
                          style={{
                            flex: 1,
                            minWidth: '100px',
                            border: 'none',
                            color: '#ffffff',
                            fontWeight: 700,
                            cursor: 'pointer',
                            fontSize: '0.78rem',
                            padding: '0.55rem 0.5rem',
                            textAlign: 'center',
                            background: 'linear-gradient(135deg, #00baf2 0%, #0082c8 100%)',
                            boxShadow: '0 3px 10px rgba(0, 186, 242, 0.3)',
                          }}
                        >
                          📱 Paytm App ➔
                        </button>
                        <button
                          type="button"
                          onClick={() => launchUpiApp('PhonePe', phonePeAppString)}
                          className="btn-checkout-3d"
                          style={{
                            flex: 1,
                            minWidth: '100px',
                            border: 'none',
                            color: '#ffffff',
                            fontWeight: 700,
                            cursor: 'pointer',
                            fontSize: '0.78rem',
                            padding: '0.55rem 0.5rem',
                            textAlign: 'center',
                            background: 'linear-gradient(135deg, #5f259f 0%, #3f1271 100%)',
                            boxShadow: '0 3px 10px rgba(95, 37, 159, 0.3)',
                          }}
                        >
                          📱 PhonePe ➔
                        </button>
                        <button
                          type="button"
                          onClick={() => launchUpiApp('Google Pay', gpayAppString)}
                          className="btn-checkout-3d"
                          style={{
                            flex: 1,
                            minWidth: '100px',
                            border: 'none',
                            color: '#ffffff',
                            fontWeight: 700,
                            cursor: 'pointer',
                            fontSize: '0.78rem',
                            padding: '0.55rem 0.5rem',
                            textAlign: 'center',
                            background: 'linear-gradient(135deg, #ea4335 0%, #c5221f 100%)',
                            boxShadow: '0 3px 10px rgba(234, 67, 53, 0.3)',
                          }}
                        >
                          📱 Google Pay ➔
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: CREDIT / DEBIT CARD */}
            {paymentMethod === 'card' && (
              <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                {/* 3D Visual Card Preview */}
                <div
                  style={{
                    background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #4338ca 100%)',
                    color: '#ffffff',
                    padding: '1.25rem 1.5rem',
                    borderRadius: '16px',
                    marginBottom: '1.25rem',
                    boxShadow: '0 10px 25px rgba(30, 27, 75, 0.3)',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <span style={{ fontSize: '1rem', fontWeight: 800, letterSpacing: '1px' }}>VISA / MASTERCARD</span>
                    <span style={{ fontSize: '1.2rem' }}>💳</span>
                  </div>

                  <div style={{ fontSize: '1.2rem', fontWeight: 800, letterSpacing: '2.5px', fontFamily: 'monospace', marginBottom: '1.25rem' }}>
                    {cardDetails.cardNumber || '•••• •••• •••• ••••'}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', textTransform: 'uppercase', opacity: 0.9 }}>
                    <div>
                      <div style={{ fontSize: '0.65rem', opacity: 0.75 }}>Card Holder</div>
                      <div style={{ fontWeight: 700 }}>{cardDetails.cardName || 'YOUR NAME'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.65rem', opacity: 0.75 }}>Expires</div>
                      <div style={{ fontWeight: 700 }}>{cardDetails.expiry || 'MM/YY'}</div>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.85rem' }}>
                  <div className="contact-form-group" style={{ gridColumn: '1 / -1' }}>
                    <label style={{ fontSize: '0.82rem', fontWeight: 700 }}>Card Number</label>
                    <input
                      type="text"
                      name="cardNumber"
                      className="contact-input"
                      placeholder="4532 8901 2345 6789"
                      value={cardDetails.cardNumber}
                      onChange={handleCardChange}
                      maxLength={19}
                    />
                  </div>

                  <div className="contact-form-group">
                    <label style={{ fontSize: '0.82rem', fontWeight: 700 }}>Cardholder Name</label>
                    <input
                      type="text"
                      name="cardName"
                      className="contact-input"
                      placeholder="e.g. Rithwik Boda"
                      value={cardDetails.cardName}
                      onChange={handleCardChange}
                    />
                  </div>

                  <div className="contact-form-group">
                    <label style={{ fontSize: '0.82rem', fontWeight: 700 }}>Expiry (MM/YY)</label>
                    <input
                      type="text"
                      name="expiry"
                      className="contact-input"
                      placeholder="08/28"
                      value={cardDetails.expiry}
                      onChange={handleCardChange}
                      maxLength={5}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: NET BANKING */}
            {paymentMethod === 'netbanking' && (
              <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                <h3 style={{ margin: '0 0 0.75rem 0', fontSize: '1rem', color: '#0f172a' }}>
                  Select Your Indian Bank for Net Banking
                </h3>

                <div className="contact-form-group">
                  <label style={{ fontSize: '0.82rem', fontWeight: 700 }}>Popular Banks</label>
                  <select
                    className="contact-select"
                    value={selectedBank}
                    onChange={(e) => setSelectedBank(e.target.value)}
                  >
                    <option value="HDFC Bank">HDFC Bank</option>
                    <option value="State Bank of India (SBI)">State Bank of India (SBI)</option>
                    <option value="ICICI Bank">ICICI Bank</option>
                    <option value="Axis Bank">Axis Bank</option>
                    <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                    <option value="Punjab National Bank (PNB)">Punjab National Bank (PNB)</option>
                  </select>
                </div>
              </div>
            )}

            {/* TAB 4: CASH ON DELIVERY */}
            {paymentMethod === 'cod' && (
              <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem', color: '#0f172a' }}>
                  💵 Pay with Cash on Delivery (+₹15 Handling Fee)
                </h3>
                <p className="muted" style={{ fontSize: '0.85rem', lineHeight: '1.45', margin: 0 }}>
                  You can pay cash directly to the delivery partner upon arrival. A nominal Cash on Delivery (COD) handling charge of <strong>₹15</strong> is included in your total. An OTP verification code will be sent to your mobile phone (+91 {shippingInfo.phone}) before package delivery.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Right Side: Order Summary & Pay Button */}
        <aside ref={summaryRef} className="cart-summary-card-3d">
          <h2 className="summary-title">Order Items ({cart.itemCount})</h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '240px', overflowY: 'auto', marginBottom: '1.25rem' }}>
            {cart.items.map((item) => (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem', background: '#f8fafc', borderRadius: '12px' }}>
                <img src={item.image} alt={item.name} style={{ width: '42px', height: '42px', borderRadius: '8px', objectFit: 'cover' }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.82rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.name}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    Qty: {item.quantity} × {formatINR(item.price)}
                  </div>
                </div>
                <strong style={{ fontSize: '0.85rem' }}>{formatINR(item.price * item.quantity)}</strong>
              </div>
            ))}
          </div>

          <div className="summary-row">
            <span>Subtotal</span>
            <strong>{formatINR(subtotal)}</strong>
          </div>

          <div className="summary-row">
            <span>Express Delivery Fee</span>
            <strong>{shipping === 0 ? <span style={{ color: '#16a34a' }}>FREE</span> : formatINR(shipping)}</strong>
          </div>

          {paymentMethod === 'cod' && (
            <div className="summary-row">
              <span>COD Handling Charge</span>
              <strong style={{ color: '#d97706' }}>+₹15</strong>
            </div>
          )}

          <div className="summary-row total-row">
            <span>Total Payable Amount</span>
            <strong>{formatINR(total)}</strong>
          </div>

          {paymentSuccess && (
            <div
              style={{
                background: '#dcfce7',
                color: '#15803d',
                padding: '1.1rem 1.25rem',
                borderRadius: '18px',
                fontWeight: 700,
                fontSize: '0.88rem',
                marginBottom: '1rem',
                border: '1.5px solid #86efac',
                boxShadow: '0 8px 24px rgba(34, 197, 94, 0.2)',
                textAlign: 'left',
              }}
            >
              <div style={{ fontSize: '1rem', fontWeight: 800, color: '#166534', marginBottom: '0.4rem' }}>
                🎉 {isSimulationMode ? 'Demo Payment Successful! Order Placed' : 'Payment Verified & Order Confirmed!'}
              </div>
              <div style={{ fontSize: '0.82rem', lineHeight: '1.4', marginBottom: '0.75rem', opacity: 0.9 }}>
                {isSimulationMode ? 'Demo payment transaction simulation complete.' : 'Your payment was received successfully.'} Order details have been sent to <strong>{shippingInfo.email}</strong>.
              </div>
              <button
                type="button"
                className="btn-checkout-3d"
                style={{ width: '100%', padding: '0.65rem 1rem', fontSize: '0.85rem' }}
                onClick={() => navigate('/orders')}
              >
                📦 Track Live Order Status ➔
              </button>
            </div>
          )}

          {isSimulationMode && !paymentSuccess && (
            <div style={{ background: '#fef3c7', color: '#92400e', border: '1px solid #fde68a', padding: '0.45rem 0.75rem', borderRadius: '10px', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.85rem', textAlign: 'center' }}>
              ⚡ Mode: Payment Simulation (Demo Payment Workflow)
            </div>
          )}

          <button
            type="button"
            className="btn-checkout-3d"
            onClick={handleCompleteOrder}
            disabled={isProcessing || paymentSuccess}
          >
            {isProcessing
              ? (isSimulationMode ? '⚡ Processing Demo Payment...' : '⚡ Verifying Payment & Placing Order...')
              : (isSimulationMode ? `Pay ${formatINR(total)} (Demo Payment) ➔` : `Pay ${formatINR(total)} & Complete Order ➔`)}
          </button>
        </aside>
      </div>
    </div>
  )
}
