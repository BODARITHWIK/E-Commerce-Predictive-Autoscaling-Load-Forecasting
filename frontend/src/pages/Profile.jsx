import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthContext } from '../context/AuthContext'
import { useCartContext } from '../context/CartContext'
import { useWishlistContext } from '../context/WishlistContext'
import { loadOrders } from '../data/orders'
import '../styles/Profile.css'

export default function Profile() {
  const navigate = useNavigate()
  const auth = useAuthContext()
  const cart = useCartContext()
  const wishlist = useWishlistContext()
  const orders = loadOrders()

  const userName = auth.user?.name || 'Rithwik'
  const userInitial = userName.charAt(0).toUpperCase()

  const [formData, setFormData] = useState({
    name: userName,
    email: auth.user?.email || 'rithwikboda340@gmail.com',
    phone: '+91 63009933175',
    address: 'K L Deemed to be University, Green Fields, Vaddeswaram',
    city: 'Guntur District, Andhra Pradesh',
    pincode: '522502',
  })

  const [savedMsg, setSavedMsg] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (auth.login && auth.user) {
      auth.login({ ...auth.user, name: formData.name, email: formData.email })
    }
    setSavedMsg(true)
    setTimeout(() => setSavedMsg(false), 3000)
  }

  return (
    <div className="page page-grid">
      {/* 1. Header Profile Banner Card */}
      <section className="profile-header-card">
        <div className="profile-avatar-circle">
          {userInitial}
        </div>
        <div className="profile-info-wrap">
          <h2>{formData.name}</h2>
          <p className="muted" style={{ margin: 0 }}>{formData.email}</p>
          <div className="profile-badges">
            <span className="profile-badge">✓ Verified Account</span>
            {auth.isAdmin ? (
              <span className="profile-badge" style={{ background: '#f3e8ff', color: '#7c3aed', fontWeight: 'bold' }}>🛡️ System Administrator</span>
            ) : (
              <span className="profile-badge" style={{ background: '#fef3c7', color: '#d97706' }}>⭐ VIP Member</span>
            )}
            <span className="profile-badge" style={{ background: '#e0e7ff', color: '#4338ca' }}>Member since 2024</span>
          </div>
        </div>
      </section>

      {/* 2. Account Metrics Summary Row */}
      <section className="profile-metrics-grid">
        <Link to="/orders" className="profile-metric-card">
          <span className="profile-metric-val">{orders.length}</span>
          <span className="profile-metric-lbl">Total Orders</span>
        </Link>
        <Link to="/wishlist" className="profile-metric-card">
          <span className="profile-metric-val">{wishlist?.itemCount || 0}</span>
          <span className="profile-metric-lbl">Saved Wishlist</span>
        </Link>
        <Link to="/cart" className="profile-metric-card">
          <span className="profile-metric-val">{cart?.itemCount || 0}</span>
          <span className="profile-metric-lbl">Items in Cart</span>
        </Link>
        <div className="profile-metric-card">
          <span className="profile-metric-val">1,250</span>
          <span className="profile-metric-lbl">Reward Points</span>
        </div>
      </section>

      {/* 3. Main Form & Navigation Grid */}
      <div className="profile-main-grid">
        {/* Edit Personal Information Form */}
        <section className="profile-card-box">
          <h2 className="section-title" style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>
            Personal Details & Shipping Address
          </h2>
          <p className="muted" style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>
            Manage your personal profile, contact number, and default delivery address.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="profile-form-grid">
              <div className="profile-form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  className="profile-form-input"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="profile-form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="profile-form-input"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="profile-form-group">
                <label htmlFor="phone">Phone Number</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  className="profile-form-input"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
              <div className="profile-form-group">
                <label htmlFor="pincode">PIN / Zip Code</label>
                <input
                  type="text"
                  id="pincode"
                  name="pincode"
                  className="profile-form-input"
                  value={formData.pincode}
                  onChange={handleChange}
                />
              </div>
              <div className="profile-form-group full">
                <label htmlFor="address">Delivery Street Address</label>
                <input
                  type="text"
                  id="address"
                  name="address"
                  className="profile-form-input"
                  value={formData.address}
                  onChange={handleChange}
                />
              </div>
            </div>

            {savedMsg && (
              <div className="profile-success-msg">
                ✓ Profile details saved successfully!
              </div>
            )}

            <div className="profile-btn-row">
              <button
                type="button"
                className="profile-go-back-btn"
                onClick={() => navigate(-1)}
              >
                ← Go Back
              </button>
              <button type="submit" className="profile-save-btn">
                Save Profile Changes ➔
              </button>
            </div>
          </form>
        </section>

        {/* Sidebar Quick Navigation & Actions */}
        <section className="profile-card-box" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h2 className="section-title" style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>
              Quick Navigation
            </h2>
            <p className="muted" style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>
              Shortcut links to manage your account activity.
            </p>

            <div className="profile-quick-nav">
              {auth.isAdmin && (
                <>
                  <Link to="/admin" className="profile-nav-item" style={{ background: '#f5f3ff', borderColor: '#c4b5fd' }}>
                    <span style={{ color: '#7c3aed', fontWeight: 700 }}>🛡️ Admin Dashboard</span>
                    <span style={{ color: '#7c3aed' }}>→</span>
                  </Link>
                  <Link to="/analytics" className="profile-nav-item" style={{ background: '#f5f3ff', borderColor: '#c4b5fd' }}>
                    <span style={{ color: '#7c3aed', fontWeight: 700 }}>📊 Sales Analytics</span>
                    <span style={{ color: '#7c3aed' }}>→</span>
                  </Link>
                </>
              )}
              <Link to="/orders" className="profile-nav-item">
                <span>📦 Order History</span>
                <span>→</span>
              </Link>
              <Link to="/wishlist" className="profile-nav-item">
                <span>♡ My Wishlist</span>
                <span>→</span>
              </Link>
              <Link to="/cart" className="profile-nav-item">
                <span>🛒 Shopping Cart</span>
                <span>→</span>
              </Link>
              <Link to="/products" className="profile-nav-item">
                <span>🛍️ Explore Catalog</span>
                <span>→</span>
              </Link>
            </div>
          </div>

          <div>
            <button
              type="button"
              className="profile-logout-btn"
              onClick={auth.logout}
            >
              Sign Out of Account
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
