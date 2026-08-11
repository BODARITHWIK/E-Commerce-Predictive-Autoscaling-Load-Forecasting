import { useState, useEffect, useRef, useMemo } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import './Navbar.css'
import { useAuthContext } from '../context/AuthContext'
import { useCartContext } from '../context/CartContext'
import { useWishlistContext } from '../context/WishlistContext'
import { useThemeContext } from '../context/ThemeContext'
import { loadNotifications, markNotificationsAsRead, clearNotifications } from '../data/orders'
import { getStoredProducts } from '../data/products'

export default function Navbar() {
  const auth = useAuthContext()
  const cart = useCartContext()
  const wishlist = useWishlistContext()
  const theme = useThemeContext()
  const navigate = useNavigate()

  const [searchQuery, setSearchQuery] = useState('')
  const [notifications, setNotifications] = useState(() => loadNotifications())
  const [showNotifDropdown, setShowNotifDropdown] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handleUpdate = () => {
      setNotifications(loadNotifications())
    }

    window.addEventListener('serc-notifications-updated', handleUpdate)
    window.addEventListener('serc-orders-updated', handleUpdate)
    window.addEventListener('storage', handleUpdate)

    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowNotifDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)

    return () => {
      window.removeEventListener('serc-notifications-updated', handleUpdate)
      window.removeEventListener('serc-orders-updated', handleUpdate)
      window.removeEventListener('storage', handleUpdate)
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const unreadCount = notifications.filter((n) => !n.read).length

  const handleToggleDropdown = () => {
    if (!showNotifDropdown && unreadCount > 0) {
      const updated = markNotificationsAsRead()
      setNotifications(updated)
    }
    setShowNotifDropdown(!showNotifDropdown)
  }

  const handleClearAll = () => {
    const updated = clearNotifications()
    setNotifications(updated)
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  const [showSuggestions, setShowSuggestions] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const searchContainerRef = useRef(null)

  const liveSuggestions = useMemo(() => {
    if (!searchQuery || searchQuery.trim().length < 2) return []
    const q = searchQuery.trim().toLowerCase()
    const productsList = getStoredProducts()
    return productsList.filter(p => {
      const matchText = `${p.name} ${p.brand} ${p.category} ${p.subcategory} ${p.description || ''}`.toLowerCase()
      return matchText.includes(q)
    }).slice(0, 8)
  }, [searchQuery])

  useEffect(() => {
    setSelectedIndex(-1)
  }, [searchQuery])

  useEffect(() => {
    const handleGlobalClick = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleGlobalClick)
    return () => document.removeEventListener('mousedown', handleGlobalClick)
  }, [])

  const scrollItemIntoView = (index) => {
    setTimeout(() => {
      const itemEl = document.getElementById(`live-search-item-${index}`)
      if (itemEl) {
        itemEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
      }
    }, 0)
  }

  const handleKeyDown = (e) => {
    if (!showSuggestions || liveSuggestions.length === 0) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      const nextIndex = selectedIndex < liveSuggestions.length - 1 ? selectedIndex + 1 : 0
      setSelectedIndex(nextIndex)
      scrollItemIntoView(nextIndex)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      const nextIndex = selectedIndex > 0 ? selectedIndex - 1 : liveSuggestions.length - 1
      setSelectedIndex(nextIndex)
      scrollItemIntoView(nextIndex)
    } else if (e.key === 'Enter') {
      if (selectedIndex >= 0 && selectedIndex < liveSuggestions.length) {
        e.preventDefault()
        const selectedItem = liveSuggestions[selectedIndex]
        setShowSuggestions(false)
        navigate(`/products/${selectedItem.id}`)
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false)
    }
  }

  return (
    <header className="myntra-navbar">
      <div className="myntra-nav-container">
        {/* Top Row: Logo, Navigation Categories, Utility Actions */}
        <div className="myntra-nav-top-row">
          {/* Brand Logo */}
          <Link to="/" className="myntra-logo">
            <img src="/logo.png" alt="Paperly Logo" style={{ width: '38px', height: '38px', objectFit: 'contain' }} />
            <span className="myntra-brand-text" style={{ background: 'none', WebkitTextFillColor: '#ff3f6c', color: '#ff3f6c', fontSize: '1.6rem', fontWeight: 900, letterSpacing: '-0.03em' }}>
              Paperly
            </span>
          </Link>

          {/* Categories Mega Navigation */}
          <nav className="myntra-nav-categories">
            <div className="nav-cat-item">
              <Link to="/" className="cat-link">HOME</Link>
            </div>

            <div className="nav-cat-item">
              <Link to="/products?category=Men" className="cat-link">MEN</Link>
              <div className="mega-menu">
                <div className="mega-col">
                  <div className="mega-heading">Topwear</div>
                  <Link to="/products?category=Men&search=T-Shirt">T-Shirts</Link>
                  <Link to="/products?category=Men&search=Shirt">Casual Shirts</Link>
                  <Link to="/products?category=Men&search=Formal">Formal Shirts</Link>
                  <Link to="/products?category=Men&search=Hoodie">Sweatshirts & Jackets</Link>
                </div>
                <div className="mega-col">
                  <div className="mega-heading">Bottomwear</div>
                  <Link to="/products?category=Men&search=Jeans">Jeans</Link>
                  <Link to="/products?category=Men&search=Pants">Casual Trousers</Link>
                  <Link to="/products?category=Men&search=Trackpants">Trackpants & Joggers</Link>
                </div>
                <div className="mega-col">
                  <div className="mega-heading">Footwear</div>
                  <Link to="/products?category=Men&search=Casual Shoes">Casual Shoes</Link>
                  <Link to="/products?category=Men&search=Sports Shoes">Sports Shoes</Link>
                  <Link to="/products?category=Men&search=Sandals">Sandals & Floaters</Link>
                </div>
              </div>
            </div>

            <div className="nav-cat-item">
              <Link to="/products?category=Women" className="cat-link">WOMEN</Link>
              <div className="mega-menu">
                <div className="mega-col">
                  <div className="mega-heading">Indian & Fusion Wear</div>
                  <Link to="/products?category=Women&search=Kurta">Kurtas & Suits</Link>
                  <Link to="/products?category=Women&search=Saree">Sarees & Ethnic Wear</Link>
                  <Link to="/products?category=Women&search=Anarkali">Anarkalis & Dupattas</Link>
                </div>
                <div className="mega-col">
                  <div className="mega-heading">Western Wear</div>
                  <Link to="/products?category=Women&search=Dress">Dresses & Jumpsuits</Link>
                  <Link to="/products?category=Women&search=Top">Tops & Shirts</Link>
                  <Link to="/products?category=Women&search=Pants">Jeans & Trousers</Link>
                </div>
                <div className="mega-col">
                  <div className="mega-heading">Footwear & Bags</div>
                  <Link to="/products?category=Women&search=Heels">Heels & Flats</Link>
                  <Link to="/products?category=Women&search=Handbag">Handbags & Clutches</Link>
                </div>
              </div>
            </div>

            <div className="nav-cat-item">
              <Link to="/products?category=Kids" className="cat-link">KIDS</Link>
              <div className="mega-menu">
                <div className="mega-col">
                  <div className="mega-heading">Boys Clothing</div>
                  <Link to="/products?category=Kids&search=Shirt">T-Shirts & Shirts</Link>
                  <Link to="/products?category=Kids&search=Trackpants">Jeans & Trackpants</Link>
                </div>
                <div className="mega-col">
                  <div className="mega-heading">Girls Clothing</div>
                  <Link to="/products?category=Kids&search=Dress">Dresses & Frocks</Link>
                  <Link to="/products?category=Kids&search=Ethnic">Ethnic Wear</Link>
                </div>
              </div>
            </div>

            <div className="nav-cat-item">
              <Link to="/products?category=Footwear" className="cat-link">FOOTWEAR</Link>
              <div className="mega-menu">
                <div className="mega-col">
                  <div className="mega-heading">Men Footwear</div>
                  <Link to="/products?category=Footwear&search=Casual">Casual Shoes</Link>
                  <Link to="/products?category=Footwear&search=Running">Sports Shoes</Link>
                  <Link to="/products?category=Footwear&search=Sandal">Sandals & Floaters</Link>
                </div>
                <div className="mega-col">
                  <div className="mega-heading">Women Footwear</div>
                  <Link to="/products?category=Footwear&search=Heels">Heels & Pumps</Link>
                  <Link to="/products?category=Footwear&search=Flats">Flats & Ballerinas</Link>
                  <Link to="/products?category=Footwear&search=Sandal">Sandals & Wedges</Link>
                </div>
              </div>
            </div>

            <div className="nav-cat-item">
              <Link to="/products?category=Accessories" className="cat-link">ACCESSORIES</Link>
              <div className="mega-menu">
                <div className="mega-col">
                  <div className="mega-heading">Bags & Clutches</div>
                  <Link to="/products?category=Accessories&search=Handbag">Handbags & Totes</Link>
                  <Link to="/products?category=Accessories&search=Clutch">Clutches</Link>
                  <Link to="/products?category=Accessories&search=Sling">Sling Bags</Link>
                </div>
                <div className="mega-col">
                  <div className="mega-heading">Gadgets & Eyewear</div>
                  <Link to="/products?category=Accessories&search=Watch">Watches</Link>
                  <Link to="/products?category=Accessories&search=Sunglasses">Sunglasses</Link>
                  <Link to="/products?category=Accessories&search=Earbuds">Headphones & Audio</Link>
                </div>
              </div>
            </div>

            <div className="nav-cat-item">
              <Link to="/products?category=Electronics" className="cat-link">ELECTRONICS</Link>
              <div className="mega-menu">
                <div className="mega-col">
                  <div className="mega-heading">TV & Entertainment</div>
                  <Link to="/products?category=Electronics&search=TV">Television (Smart TVs)</Link>
                  <Link to="/products?category=Electronics&search=Soundbars">Soundbars & Home Theatre</Link>
                  <Link to="/products?category=Electronics&search=Headphones">Headphones & Audio</Link>
                </div>
                <div className="mega-col">
                  <div className="mega-heading">Major Appliances</div>
                  <Link to="/products?category=Electronics&search=Air+Conditioners">Air Conditioners (ACs)</Link>
                  <Link to="/products?category=Electronics&search=Refrigerators">Refrigerators</Link>
                  <Link to="/products?category=Electronics&search=Washing+Machines">Washing Machines</Link>
                </div>
                <div className="mega-col">
                  <div className="mega-heading">Kitchen & Small Appliances</div>
                  <Link to="/products?category=Electronics&search=Microwave+Ovens">Microwave Ovens</Link>
                  <Link to="/products?category=Electronics&search=Air+Fryers">Air Fryers</Link>
                  <Link to="/products?category=Electronics&search=Electric+Kettles">Electric Kettles</Link>
                  <Link to="/products?category=Electronics&search=Coffee+Machines">Coffee Machines</Link>
                </div>
                <div className="mega-col">
                  <div className="mega-heading">Home & Utility</div>
                  <Link to="/products?category=Electronics&search=Water+Heaters">Water Heaters & Geysers</Link>
                  <Link to="/products?category=Electronics&search=Vacuum+Cleaners">Vacuum Cleaners</Link>
                  <Link to="/products?category=Electronics&search=Air+Purifiers">Air Purifiers</Link>
                  <Link to="/products?category=Electronics&search=Inverters">Inverters & Batteries</Link>
                  <Link to="/products?category=Electronics&search=Ceiling+Fans">Ceiling Fans</Link>
                </div>
              </div>
            </div>

            <div className="nav-cat-item">
              <Link to="/products?category=Home %26 Living" className="cat-link">HOME & LIVING</Link>
            </div>

            <div className="nav-cat-item">
              <Link to="/products?category=Beauty" className="cat-link">BEAUTY</Link>
            </div>

            <div className="nav-cat-item">
              <Link to="/monitoring" className="cat-link" style={{ color: '#4f46e5', fontWeight: 800 }}>⚡ AUTOSCALING</Link>
              <div className="mega-menu" style={{ minWidth: '220px', padding: '1rem 1.25rem' }}>
                <div className="mega-col" style={{ width: '100%' }}>
                  <div className="mega-heading" style={{ color: '#4f46e5' }}>AUTOSCALING SUBSYSTEMS</div>
                  <Link to="/monitoring">📊 Load Monitoring</Link>
                  <Link to="/forecasting">📈 Load Forecasting</Link>
                  <Link to="/autoscaling">⚙️ Predictive Autoscaling</Link>
                  <Link to="/scaling-history">📜 Scaling History</Link>
                </div>
              </div>
            </div>
          </nav>

          {/* Right Utility Icons */}
          <div className="myntra-nav-actions">
            {/* Notifications Dropdown */}
            <div className="nav-action-item notif-wrapper" ref={dropdownRef}>
              <button type="button" className="action-btn" onClick={handleToggleDropdown}>
                <svg className="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                <span className="action-label">Notifs</span>
                {unreadCount > 0 && <span className="action-badge">{unreadCount}</span>}
              </button>

              {showNotifDropdown && (
                <div className="notif-dropdown-menu">
                  <div className="notif-dropdown-header">
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Order Notifications</span>
                    {notifications.length > 0 && (
                      <button type="button" className="notif-clear-btn" onClick={handleClearAll}>
                        Clear
                      </button>
                    )}
                  </div>
                  <div className="notif-dropdown-list">
                    {notifications.length === 0 ? (
                      <div className="notif-empty-state">No new notifications</div>
                    ) : (
                      notifications.map((n) => (
                        <Link key={n.id} to="/orders" className="notif-item-row" onClick={() => setShowNotifDropdown(false)}>
                          <div className="notif-item-title">{n.title}</div>
                          <div className="notif-item-msg">{n.message}</div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="nav-action-item profile-wrapper">
              <button
                type="button"
                className="action-btn"
                onClick={() => {
                  if (!auth.isAuthenticated) {
                    auth.openLoginModal()
                  } else {
                    navigate('/profile')
                  }
                }}
              >
                <svg className="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span className="action-label">Profile</span>
              </button>
              <div className="profile-dropdown-menu">
                <div className="profile-greeting">
                  <div className="greeting-bold">Welcome</div>
                  <div className="greeting-sub">{auth.user ? auth.user.email : 'To access account and manage orders'}</div>
                </div>
                {!auth.isAuthenticated && (
                  <button type="button" className="profile-login-btn" onClick={auth.openLoginModal}>
                    LOGIN / SIGNUP
                  </button>
                )}
                <div className="profile-links-list">
                  <Link to="/orders">Orders</Link>
                  <Link to="/wishlist">Wishlist</Link>
                  <Link to="/contact">Contact Us</Link>
                  {auth.isAdmin && <Link to="/admin">Admin Dashboard</Link>}
                </div>
                {auth.isAuthenticated && (
                  <button type="button" className="profile-logout-btn" onClick={auth.logout}>
                    Logout
                  </button>
                )}
              </div>
            </div>

            {/* Wishlist */}
            <div className="nav-action-item">
              <Link to="/wishlist" className="action-btn">
                <svg className="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.684a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                <span className="action-label">Wishlist</span>
                {wishlist.items.length > 0 && <span className="action-badge">{wishlist.items.length}</span>}
              </Link>
            </div>

            {/* Bag / Cart */}
            <div className="nav-action-item">
              <Link to="/cart" className="action-btn">
                <svg className="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                <span className="action-label">Bag</span>
                {cart.itemCount > 0 && <span className="action-badge pink-badge">{cart.itemCount}</span>}
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Row: Full Length Smart Live Search Engine Bar directly under Categories */}
        <div className="myntra-nav-bottom-row" ref={searchContainerRef}>
          <form className="myntra-search-form" onSubmit={(e) => { handleSearchSubmit(e); setShowSuggestions(false); }}>
            <div className="search-input-wrap">
              <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                className="search-input"
                placeholder="Search for products, brands, air fryers, slings, ACs and more..."
                value={searchQuery}
                onFocus={() => setShowSuggestions(true)}
                onKeyDown={handleKeyDown}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setShowSuggestions(true)
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => {
                    setSearchQuery('')
                    setShowSuggestions(false)
                  }}
                  title="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
          </form>

          {/* Live Search Engine Autocomplete Dropdown */}
          {showSuggestions && liveSuggestions.length > 0 && (
            <div className="live-search-dropdown">
              <div className="live-search-header">
                Instant Results <span style={{ fontSize: '0.7rem', fontWeight: 'normal', textTransform: 'none', marginLeft: 'auto', color: '#ff3f6c' }}>Use ↑ ↓ arrows to navigate</span>
              </div>
              <div className="live-search-results">
                {liveSuggestions.map((item, index) => (
                  <div
                    key={item.id}
                    id={`live-search-item-${index}`}
                    className={`live-search-item ${selectedIndex === index ? 'active-highlight' : ''}`}
                    onMouseEnter={() => setSelectedIndex(index)}
                    onClick={() => {
                      setShowSuggestions(false)
                      navigate(`/products/${item.id}`)
                    }}
                  >
                    <img src={item.image} alt={item.name} className="live-search-thumb" />
                    <div className="live-search-info">
                      <div className="live-search-brand">{item.brand}</div>
                      <div className="live-search-title">{item.name}</div>
                      <div className="live-search-price">
                        ₹{item.price.toLocaleString('en-IN')}{' '}
                        <span className="live-search-disc">{item.discountPercent || 50}% OFF</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div
                className="live-search-footer"
                onClick={(e) => {
                  handleSearchSubmit(e)
                  setShowSuggestions(false)
                }}
              >
                View all results for "{searchQuery}" →
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
