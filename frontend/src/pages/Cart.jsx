import { useState } from 'react'
import { useCartContext } from '../context/CartContext'
import { useWishlistContext } from '../context/WishlistContext'
import { formatINR } from '../utils/currency'
import { Link, useNavigate } from 'react-router-dom'
import '../styles/CartAndOrders.css'

export default function Cart() {
  const cart = useCartContext()
  const wishlist = useWishlistContext()
  const navigate = useNavigate()
  const [couponCode, setCouponCode] = useState('')
  const [discountApplied, setDiscountApplied] = useState(0)
  const [couponMsg, setCouponMsg] = useState('')

  const totalMRP = cart.items.reduce((sum, item) => {
    const original = item.originalPrice || Math.round(item.price * 2.1)
    return sum + original * item.quantity
  }, 0)

  const currentTotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const discountOnMRP = totalMRP - currentTotal
  const finalAmount = Math.max(0, currentTotal - discountApplied)

  const handleApplyCoupon = (e) => {
    e.preventDefault()
    if (couponCode.toUpperCase() === 'PAPERLY200') {
      setDiscountApplied(200)
      setCouponMsg('₹200 Coupon Applied Successfully! 🎉')
    } else if (couponCode.toUpperCase() === 'FIRST50') {
      const disc = Math.round(currentTotal * 0.15)
      setDiscountApplied(disc)
      setCouponMsg(`15% Discount (${formatINR(disc)}) Applied! 🎉`)
    } else {
      setCouponMsg('Invalid Coupon Code. Try PAPERLY200 or FIRST50.')
    }
  }

  return (
    <div className="page" style={{ padding: '1rem 0' }}>
      {/* Header Stepper Indicator */}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
        <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--myntra-pink)', borderBottom: '2px solid var(--myntra-pink)', paddingBottom: '0.2rem' }}>
          1. SHOPPING BAG
        </span>
        <span style={{ color: 'var(--myntra-border)' }}>----------</span>
        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--myntra-muted)' }}>
          2. ADDRESS
        </span>
        <span style={{ color: 'var(--myntra-border)' }}>----------</span>
        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--myntra-muted)' }}>
          3. PAYMENT
        </span>
      </div>

      {cart.items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🛍️</div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '0 0 0.5rem' }}>Hey, it feels so light!</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--myntra-muted)', marginBottom: '1.5rem' }}>There is nothing in your bag. Let's add some items.</p>
          <Link to="/products" className="btn-myntra-primary" style={{ padding: '0.8rem 2rem' }}>
            ADD ITEMS FROM WISHLIST
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', alignItems: 'start' }}>
          {/* Left Column Items List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Delivery pincode bar */}
            <div style={{ border: '1px solid var(--myntra-border)', borderRadius: '4px', padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Check delivery time & services</span>
                <p style={{ fontSize: '0.78rem', color: 'var(--myntra-muted)', margin: '0.1rem 0 0' }}>Enter pincode for instant estimate</p>
              </div>
              <button type="button" className="btn-myntra-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}>
                ENTER PINCODE
              </button>
            </div>

            {/* Items Cards */}
            {cart.items.map((item) => {
              const itemId = item.cartItemId || `${item.id}-${item.selectedSize || 'M'}`
              return (
                <div
                  key={itemId}
                  style={{
                    border: '1px solid var(--myntra-border)',
                    borderRadius: '4px',
                    padding: '1rem',
                    display: 'flex',
                    gap: '1rem',
                    position: 'relative'
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{ width: '90px', aspectRatio: '3/4', objectFit: 'cover', borderRadius: '4px' }}
                  />

                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                    <strong style={{ fontSize: '0.9rem' }}>{item.brand || 'Roadster'}</strong>
                    <span style={{ fontSize: '0.82rem', color: 'var(--myntra-muted)' }}>{item.name}</span>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', margin: '0.4rem 0', fontSize: '0.8rem', flexWrap: 'wrap' }}>
                      <span style={{ background: 'var(--myntra-bg)', padding: '0.25rem 0.6rem', borderRadius: '4px', fontWeight: 700 }}>
                        Size: {item.selectedSize || 'M'}
                      </span>

                      {/* Quantity Controller */}
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', background: 'var(--myntra-bg)', padding: '0.15rem 0.4rem', borderRadius: '4px' }}>
                        <button
                          type="button"
                          onClick={() => cart.updateQuantity(itemId, -1)}
                          style={{ border: 'none', background: '#fff', width: '22px', height: '22px', borderRadius: '3px', fontWeight: 800, cursor: 'pointer' }}
                        >
                          -
                        </button>
                        <span style={{ fontWeight: 700, padding: '0 0.3rem' }}>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => cart.updateQuantity(itemId, 1)}
                          style={{ border: 'none', background: '#fff', width: '22px', height: '22px', borderRadius: '3px', fontWeight: 800, cursor: 'pointer' }}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: 'auto' }}>
                      <strong style={{ fontSize: '0.95rem' }}>{formatINR(item.price * item.quantity)}</strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--myntra-muted)' }}>({formatINR(item.price)} / unit)</span>
                      <del style={{ fontSize: '0.78rem', color: 'var(--myntra-light-gray)' }}>
                        {formatINR((item.originalPrice || Math.round(item.price * 2.1)) * item.quantity)}
                      </del>
                    </div>
                  </div>

                  {/* Remove button */}
                  <button
                    type="button"
                    style={{
                      position: 'absolute',
                      top: '10px',
                      right: '10px',
                      background: 'none',
                      border: 'none',
                      fontSize: '1.1rem',
                      cursor: 'pointer',
                      color: 'var(--myntra-muted)'
                    }}
                    onClick={() => cart.removeFromCart(itemId)}
                    title="Remove item"
                  >
                    ✕
                  </button>
                </div>
              )
            })}
          </div>

          {/* Right Column Order Summary Details */}
          <div
            style={{
              border: '1px solid var(--myntra-border)',
              borderRadius: '4px',
              padding: '1.25rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem'
            }}
          >
            {/* Coupon Box */}
            <div>
              <strong style={{ fontSize: '0.8rem', letterSpacing: '0.05em', color: 'var(--myntra-dark)' }}>COUPONS</strong>
              <form onSubmit={handleApplyCoupon} style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                <input
                  type="text"
                  placeholder="PAPERLY200 / FIRST50"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '0.5rem 0.8rem',
                    border: '1px solid var(--myntra-border)',
                    borderRadius: '4px',
                    fontSize: '0.8rem',
                    textTransform: 'uppercase',
                    outline: 'none'
                  }}
                />
                <button type="submit" className="btn-myntra-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.75rem' }}>
                  APPLY
                </button>
              </form>
              {couponMsg && <p style={{ fontSize: '0.75rem', color: 'var(--myntra-pink)', marginTop: '0.4rem' }}>{couponMsg}</p>}
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--myntra-border)', margin: 0 }} />

            {/* Price Details Breakdown */}
            <div>
              <strong style={{ fontSize: '0.8rem', letterSpacing: '0.05em', color: 'var(--myntra-dark)' }}>
                PRICE DETAILS ({cart.itemCount} Items)
              </strong>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '0.8rem', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Total MRP</span>
                  <span>{formatINR(totalMRP)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--myntra-green)' }}>
                  <span>Discount on MRP</span>
                  <span>-{formatINR(discountOnMRP)}</span>
                </div>
                {discountApplied > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--myntra-pink)' }}>
                    <span>Coupon Discount</span>
                    <span>-{formatINR(discountApplied)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Convenience Fee</span>
                  <span style={{ color: 'var(--myntra-green)', fontWeight: 700 }}>FREE</span>
                </div>

                <hr style={{ border: 'none', borderTop: '1px solid var(--myntra-border)', margin: '0.4rem 0' }} />

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1rem', fontWeight: 800 }}>
                  <span>Total Amount</span>
                  <span>{formatINR(finalAmount)}</span>
                </div>

                <div style={{ background: '#f0fdf4', color: '#166534', padding: '0.5rem 0.75rem', borderRadius: '8px', fontSize: '0.78rem', fontWeight: 700, border: '1px solid #bbf7d0', marginTop: '0.4rem', textAlign: 'center' }}>
                  🚚 Standard Delivery across India: <strong>6 to 7 Days</strong>
                </div>
              </div>
            </div>

            <button
              type="button"
              className="btn-myntra-primary"
              style={{ width: '100%', padding: '0.9rem 0', fontSize: '0.9rem', marginTop: '0.5rem' }}
              onClick={() => navigate('/checkout')}
            >
              PLACE ORDER
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
