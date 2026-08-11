import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { productService } from '../services/productService'
import { realtimeService } from '../services/realtimeService'
import {
  getProductById,
  getRecommendedProducts,
  getCategoryFallbackImage,
  SHIRT_SIZES,
  JEANS_SIZES,
  getPriceForSize,
  getSizePriceDelta,
} from '../data/products'
import { useCartContext } from '../context/CartContext'
import { useWishlistContext } from '../context/WishlistContext'
import { formatINR } from '../utils/currency'
import { checkPincodeServiceability, SERVICEABLE_LOCATIONS } from '../data/serviceableLocations'

export default function ProductDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const cart = useCartContext()
  const wishlist = useWishlistContext()

  const [product, setProduct] = useState(() => getProductById(id))
  const [recommendedProducts, setRecommendedProducts] = useState(() => getRecommendedProducts(id))
  const [pincode, setPincode] = useState('')
  const [pincodeMsg, setPincodeMsg] = useState(null)
  const [showSizeChartModal, setShowSizeChartModal] = useState(false)
  const [showLocationsModal, setShowLocationsModal] = useState(false)

  const isClothing = product && ['Men', 'Women', 'Kids'].includes(product.category)
  const isElectronics = product && (product.category === 'Electronics' || /ac|air conditioner|refrigerator|fridge|tv|television|fryer|geyser|purifier|vacuum/i.test(product.name))

  const getElectronicsVariants = (productName = '') => {
    const name = productName.toLowerCase()
    if (/ac|air conditioner/i.test(name)) return ['1.0 Ton', '1.5 Ton', '2.0 Ton']
    if (/refrigerator|fridge/i.test(name)) return ['190L', '250L', '350L']
    if (/tv|television/i.test(name)) return ['43"', '55"', '65"']
    if (/fryer|airfryer/i.test(name)) return ['3.5L', '4.5L', '6.0L']
    if (/geyser|water heater|heater/i.test(name)) return ['10L', '15L', '25L']
    return ['Standard', 'Pro Max']
  }

  const isJeans = product && (product.name.toLowerCase().includes('jeans') || product.name.toLowerCase().includes('denim'))
  const defaultSizes = isJeans ? JEANS_SIZES : SHIRT_SIZES

  const availableSizes = isClothing 
    ? ((product?.sizes && product.sizes.length > 0) ? product.sizes : defaultSizes)
    : (isElectronics ? getElectronicsVariants(product?.name) : [])

  const [selectedSize, setSelectedSize] = useState(availableSizes[0] || (isClothing ? 'M' : 'Standard'))

  useEffect(() => {
    let isMounted = true

    const fetchProductFromBackend = async () => {
      try {
        const res = await productService.details(id)
        if (res?.success && res.product && isMounted) {
          setProduct(res.product)
          if (res.product.sizes && res.product.sizes.length > 0) {
            setSelectedSize(res.product.sizes[0])
          }
          return
        }
      } catch (err) {
        // Fallback to local memory if backend unavailable
      }
      const localProduct = getProductById(id)
      if (isMounted && localProduct) setProduct(localProduct)
    }

    fetchProductFromBackend()

    const unsubs = ['PRODUCT_UPDATED', 'PRODUCT_DELETED'].map(evt =>
      realtimeService.subscribe(evt, (payload) => {
        if (!payload || !payload.id || String(payload.id) === String(id)) {
          fetchProductFromBackend()
        }
      })
    )

    window.addEventListener('serc-products-updated', fetchProductFromBackend)
    return () => {
      isMounted = false
      unsubs.forEach(unsub => unsub())
      window.removeEventListener('serc-products-updated', fetchProductFromBackend)
    }
  }, [id])

  if (!product) {
    return (
      <div className="page" style={{ padding: '3rem', textAlign: 'center' }}>
        <h2>Product not found</h2>
        <button type="button" className="btn-myntra-primary" onClick={() => navigate('/products')}>
          EXPLORE CATALOG
        </button>
      </div>
    )
  }

  const inWishlist = wishlist?.isInWishlist(product.id)

  // Size-adjusted Price Calculations
  const currentPrice = getPriceForSize(product.price, selectedSize)
  const baseOriginal = product.originalPrice || Math.round(product.price * 2.1)
  const currentOriginalPrice = getPriceForSize(baseOriginal, selectedSize)
  const discount = Math.round(((currentOriginalPrice - currentPrice) / currentOriginalPrice) * 100)
  const priceDelta = getSizePriceDelta(selectedSize)

  const handlePincodeCheck = (e) => {
    e.preventDefault()
    if (pincode.trim().length === 6) {
      const result = checkPincodeServiceability(pincode.trim())
      setPincodeMsg(result)
    } else {
      setPincodeMsg({ isAvailable: false, message: 'Please enter a valid 6-digit Pincode.' })
    }
  }

  const handleAddToBag = () => {
    cart?.addToCart({
      ...product,
      selectedSize,
      price: currentPrice,
      originalPrice: currentOriginalPrice,
    })
  }

  return (
    <div className="page" style={{ padding: '1.5rem 0' }}>
      {/* Breadcrumbs */}
      <div style={{ fontSize: '0.8rem', color: 'var(--myntra-muted)', marginBottom: '1.5rem' }}>
        Home / {product.category} / <strong>{product.brand}</strong> / {product.name}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2.5rem', alignItems: 'start' }}>
        {/* Left Column Image Preview */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
          <img
            src={product.image || getCategoryFallbackImage(product.category)}
            alt={product.name}
            style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover', borderRadius: '4px' }}
            onError={(e) => {
              e.target.onerror = null
              e.target.src = getCategoryFallbackImage(product.category)
            }}
          />
          <img
            src={product.image || getCategoryFallbackImage(product.category)}
            alt={product.name}
            style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover', borderRadius: '4px', filter: 'brightness(0.96)' }}
            onError={(e) => {
              e.target.onerror = null
              e.target.src = getCategoryFallbackImage(product.category)
            }}
          />
        </div>

        {/* Right Column Product Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '0 0 0.2rem', color: 'var(--myntra-dark)' }}>
              {product.brand || 'Roadster'}
            </h1>
            <p style={{ fontSize: '1.1rem', color: 'var(--myntra-muted)', margin: '0 0 0.8rem' }}>{product.name}</p>

            {/* Rating Badge */}
            {product.rating && (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  border: '1px solid var(--myntra-border)',
                  padding: '0.3rem 0.6rem',
                  borderRadius: '2px',
                  fontSize: '0.82rem',
                  fontWeight: 700
                }}
              >
                <span>{product.rating} ★</span>
                <span style={{ color: 'var(--myntra-border)' }}>|</span>
                <span style={{ color: 'var(--myntra-muted)', fontWeight: 400 }}>{product.ratingCount || '1.2k'} Ratings</span>
              </div>
            )}
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--myntra-border)', margin: '0.5rem 0' }} />

          {/* Dynamic Price Box (Updates according to selected size) */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--myntra-dark)' }}>
                {formatINR(currentPrice)}
              </span>
              <span style={{ fontSize: '1.1rem', color: 'var(--myntra-light-gray)', textDecoration: 'line-through' }}>
                MRP {formatINR(currentOriginalPrice)}
              </span>
              <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--myntra-orange)' }}>
                ({discount}% OFF)
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginTop: '0.3rem' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--myntra-green)', fontWeight: 700 }}>inclusive of all taxes</span>
              {priceDelta !== 0 && (
                <span style={{ fontSize: '0.76rem', fontWeight: 800, color: priceDelta > 0 ? '#c2410c' : '#15803d', background: priceDelta > 0 ? '#ffedd5' : '#dcfce7', padding: '0.15rem 0.5rem', borderRadius: '4px' }}>
                  {priceDelta > 0 ? `+${formatINR(priceDelta)} for Size ${selectedSize}` : `${formatINR(priceDelta)} for Size ${selectedSize}`}
                </span>
              )}
            </div>
          </div>

          {/* Size & Variant Selector - FOR CLOTHING & ELECTRONICS */}
          {(isClothing || isElectronics) && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                <strong style={{ fontSize: '0.9rem', letterSpacing: '0.05em' }}>
                  {isClothing ? `SELECT SIZE (${selectedSize})` : `SELECT CAPACITY / SIZE VARIANT (${selectedSize})`}
                </strong>
                <button
                  type="button"
                  onClick={() => setShowSizeChartModal(true)}
                  style={{ background: 'none', border: 'none', fontSize: '0.82rem', fontWeight: 700, color: 'var(--myntra-pink)', cursor: 'pointer' }}
                >
                  {isClothing ? '📏 SIZE CHART & PRICING ➔' : '⚡ ELECTRONICS SIZE & CAPACITY GUIDE ➔'}
                </button>
              </div>

              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                {availableSizes.map((sz) => {
                  const szPrice = getPriceForSize(product.price, sz)
                  const isSelected = selectedSize === sz
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      style={{
                        minWidth: isElectronics ? '90px' : '70px',
                        height: '48px',
                        padding: '0.3rem 0.6rem',
                        borderRadius: '12px',
                        border: isSelected ? '2px solid var(--myntra-pink)' : '1px solid var(--myntra-border)',
                        backgroundColor: isSelected ? 'var(--myntra-light-pink)' : '#ffffff',
                        color: isSelected ? 'var(--myntra-pink)' : 'var(--myntra-dark)',
                        fontWeight: 700,
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: isSelected ? '0 4px 12px rgba(255, 63, 108, 0.2)' : 'none',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <span>{sz}</span>
                      <span style={{ fontSize: '0.68rem', opacity: isSelected ? 1 : 0.75, fontWeight: 800 }}>
                        {formatINR(szPrice)}
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* Dynamic Size Price Explanation Callout */}
              <div style={{ fontSize: '0.78rem', color: '#475569', background: '#f8fafc', padding: '0.6rem 0.8rem', borderRadius: '8px', border: '1px solid #e2e8f0', marginTop: '0.8rem' }}>
                {isClothing ? (
                  <>💡 <strong>Size Pricing Info:</strong> Standard base prices apply to M/L. Extended & tailored sizes (XL, 2XL, 3XL+) have slight material price adjustments (+₹50 to +₹150).</>
                ) : (
                  <>⚡ <strong>Capacity Pricing Info:</strong> Standard capacity variants apply base pricing. High-capacity & larger room sizes (2.0 Ton, 350L, 65") feature extended capacity upgrades.</>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
            <button
              type="button"
              className="btn-myntra-primary"
              style={{ flex: 1, padding: '1rem 0' }}
              onClick={handleAddToBag}
            >
              🛍️ ADD TO BAG {(isClothing || isElectronics) ? `(${selectedSize} • ${formatINR(currentPrice)})` : `(${formatINR(currentPrice)})`}
            </button>
            <button
              type="button"
              className="btn-myntra-secondary"
              style={{ flex: 1, padding: '1rem 0' }}
              onClick={() => wishlist?.toggleWishlist(product)}
            >
              {inWishlist ? '♥ WISHLISTED' : '♡ WISHLIST'}
            </button>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--myntra-border)', margin: '0.5rem 0' }} />

          {/* Pincode Delivery Checker */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem' }}>
              <strong style={{ fontSize: '0.85rem', letterSpacing: '0.05em' }}>DELIVERY AVAILABILITY (ALL OVER INDIA) 🇮🇳</strong>
              <button
                type="button"
                onClick={() => setShowLocationsModal(true)}
                style={{ background: 'none', border: 'none', fontSize: '0.78rem', fontWeight: 700, color: 'var(--myntra-pink)', cursor: 'pointer' }}
              >
                ⚡ TOP 30 EXPRESS HUBS ➔
              </button>
            </div>
            <form onSubmit={handlePincodeCheck} style={{ display: 'flex', gap: '0.5rem', marginTop: '0.6rem' }}>
              <input
                type="text"
                placeholder="Enter Pincode (e.g. 562110, 509228)"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                style={{
                  padding: '0.5rem 0.8rem',
                  border: '1px solid var(--myntra-border)',
                  borderRadius: '4px',
                  fontSize: '0.85rem',
                  outline: 'none',
                  flex: 1,
                  maxWidth: '260px'
                }}
              />
              <button
                type="submit"
                style={{
                  background: 'var(--myntra-pink)',
                  border: 'none',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '0.82rem',
                  padding: '0.5rem 1rem',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                CHECK
              </button>
            </form>
            {pincodeMsg && (
              <div
                style={{
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  marginTop: '0.6rem',
                  padding: '0.6rem 0.8rem',
                  borderRadius: '6px',
                  background: pincodeMsg.isAvailable ? '#f0fdf4' : '#fef2f2',
                  color: pincodeMsg.isAvailable ? '#15803d' : '#b91c1c',
                  border: pincodeMsg.isAvailable ? '1px solid #bbf7d0' : '1px solid #fecaca'
                }}
              >
                {pincodeMsg.message}
              </div>
            )}
          </div>

          {/* Complete Product Details & Specifications */}
          <div style={{ marginTop: '1rem', background: '#f8fafc', padding: '1.2rem 1.4rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.8rem' }}>
              <span style={{ fontSize: '1.2rem' }}>📋</span>
              <strong style={{ fontSize: '0.95rem', letterSpacing: '0.04em', color: '#0f172a' }}>PRODUCT DETAILS & SPECIFICATIONS</strong>
            </div>

            {/* Description Text */}
            <p style={{ fontSize: '0.88rem', color: '#475569', lineHeight: '1.6', marginBottom: '1.2rem' }}>
              {product.description}
            </p>

            {/* Key Highlights */}
            <div style={{ marginBottom: '1.2rem' }}>
              <strong style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.05em', display: 'block', marginBottom: '0.5rem' }}>
                ✨ Key Highlights
              </strong>
              <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.83rem', color: '#334155', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.4rem' }}>
                <li>100% Authentic Brand Quality Assured</li>
                <li>Superior Craftsmanship & Premium Finish</li>
                <li>Designed for Comfort, Style & Durability</li>
                <li>Original Sealed Manufacturer Packaging</li>
              </ul>
            </div>

            {/* Specifications Grid */}
            <strong style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.05em', display: 'block', marginBottom: '0.6rem' }}>
              ⚙️ Specifications
            </strong>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.65rem' }}>
              {getProductSpecs(product).map((spec, idx) => (
                <div key={idx} style={{ background: '#ffffff', padding: '0.6rem 0.8rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>{spec.label}</div>
                  <div style={{ fontSize: '0.83rem', color: '#1e293b', fontWeight: 600, marginTop: '0.1rem' }}>{spec.value}</div>
                </div>
              ))}
            </div>

            {/* Trust & Guarantee Badges */}
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.2rem', paddingTop: '1rem', borderTop: '1px solid #cbd5e1', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem', fontWeight: 700, color: '#047857' }}>
                🛡️ 100% Genuine Product
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem', fontWeight: 700, color: '#1d4ed8' }}>
                🔄 7 Days Easy Return & Exchange
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem', fontWeight: 700, color: '#b45309' }}>
                💵 Cash On Delivery Available
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Size Chart Modal */}
      {showSizeChartModal && (
        <SizeChartModal
          productCategory={product.category}
          basePrice={product.price}
          onClose={() => setShowSizeChartModal(false)}
        />
      )}

      {/* Serviceable Locations Modal */}
      {showLocationsModal && (
        <ServiceableLocationsModal onClose={() => setShowLocationsModal(false)} />
      )}

      {/* Similar Products Grid */}
      <div style={{ marginTop: '3rem' }}>
        <h3 className="section-title" style={{ marginBottom: '1.25rem' }}>SIMILAR PRODUCTS</h3>
        <div className="product-grid">
          {recommendedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </div>
  )
}

/* ==========================================================================
   INTERACTIVE SIZE CHART & PRICING MODAL
   ========================================================================== */
function SizeChartModal({ productCategory, basePrice, onClose }) {
  const [activeTab, setActiveTab] = useState(
    productCategory === 'Electronics' ? 'electronics' : productCategory === 'Footwear' ? 'footwear' : productCategory === 'Kids' ? 'kids' : 'mens'
  )

  return (
    <div className="receipt-modal-backdrop" onClick={onClose}>
      <div className="receipt-modal-card" style={{ maxWidth: '720px' }} onClick={(e) => e.stopPropagation()}>
        <div className="receipt-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '1.5rem' }}>📐</span>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#10203a' }}>Standard Size & Capacity Guide</h3>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Detailed measurements, capacity specifications & variant pricing guide</div>
            </div>
          </div>
          <button type="button" className="toast-close" style={{ color: '#0f172a' }} onClick={onClose}>✕</button>
        </div>

        {/* Modal Tab Navigation */}
        <div style={{ display: 'flex', gap: '0.4rem', padding: '0.75rem 1.5rem 0', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`category-pill-btn ${activeTab === 'mens' ? 'active' : ''}`}
            onClick={() => setActiveTab('mens')}
            style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem' }}
          >
            Shirt & Tops (S–3XL)
          </button>
          <button
            type="button"
            className={`category-pill-btn ${activeTab === 'jeans' ? 'active' : ''}`}
            onClick={() => setActiveTab('jeans')}
            style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem' }}
          >
            Jeans & Denim (28–40)
          </button>
          <button
            type="button"
            className={`category-pill-btn ${activeTab === 'womens' ? 'active' : ''}`}
            onClick={() => setActiveTab('womens')}
            style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem' }}
          >
            Women's Standard
          </button>
          <button
            type="button"
            className={`category-pill-btn ${activeTab === 'footwear' ? 'active' : ''}`}
            onClick={() => setActiveTab('footwear')}
            style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem' }}
          >
            Footwear (UK/Euro)
          </button>
          <button
            type="button"
            className={`category-pill-btn ${activeTab === 'electronics' ? 'active' : ''}`}
            onClick={() => setActiveTab('electronics')}
            style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem' }}
          >
            ⚡ Electronics (Tonnage / Size / Capacity)
          </button>
        </div>

        <div className="receipt-modal-body" style={{ maxHeight: '65vh', overflowY: 'auto' }}>
          {activeTab === 'mens' && (
            <div>
              <h4 style={{ margin: '0 0 0.6rem', fontSize: '0.95rem', color: '#10203a' }}>Men's Shirt & Top Size Chart (Inches)</h4>
              <table className="receipt-table">
                <thead>
                  <tr>
                    <th>Size</th>
                    <th>Width</th>
                    <th>Length</th>
                    <th>Pocket Width</th>
                    <th>Price Adjustment</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>S</strong></td>
                    <td>20.47 in</td>
                    <td>28.35 in</td>
                    <td>4.90 in</td>
                    <td style={{ color: '#16a34a', fontWeight: 700 }}>{formatINR(getPriceForSize(basePrice, 'S'))} (-₹30)</td>
                  </tr>
                  <tr style={{ background: '#f8fafc' }}>
                    <td><strong>M</strong></td>
                    <td>22.44 in</td>
                    <td>29.33 in</td>
                    <td>5.10 in</td>
                    <td style={{ fontWeight: 800 }}>{formatINR(getPriceForSize(basePrice, 'M'))} (Base)</td>
                  </tr>
                  <tr>
                    <td><strong>L</strong></td>
                    <td>24.41 in</td>
                    <td>30.31 in</td>
                    <td>5.30 in</td>
                    <td style={{ fontWeight: 800 }}>{formatINR(getPriceForSize(basePrice, 'L'))} (Base)</td>
                  </tr>
                  <tr style={{ background: '#f8fafc' }}>
                    <td><strong>XL</strong></td>
                    <td>26.38 in</td>
                    <td>31.30 in</td>
                    <td>5.51 in</td>
                    <td style={{ color: '#ea580c', fontWeight: 700 }}>{formatINR(getPriceForSize(basePrice, 'XL'))} (+₹50)</td>
                  </tr>
                  <tr>
                    <td><strong>2XL</strong></td>
                    <td>28.35 in</td>
                    <td>32.28 in</td>
                    <td>5.70 in</td>
                    <td style={{ color: '#ea580c', fontWeight: 700 }}>{formatINR(getPriceForSize(basePrice, '2XL'))} (+₹100)</td>
                  </tr>
                  <tr style={{ background: '#f8fafc' }}>
                    <td><strong>3XL</strong></td>
                    <td>30.31 in</td>
                    <td>33.27 in</td>
                    <td>5.90 in</td>
                    <td style={{ color: '#ea580c', fontWeight: 700 }}>{formatINR(getPriceForSize(basePrice, '3XL'))} (+₹150)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'jeans' && (
            <div>
              <h4 style={{ margin: '0 0 0.6rem', fontSize: '0.95rem', color: '#10203a' }}>Jeans & Denim Size Chart (Waist, Inseam, Hips & Price)</h4>
              <table className="receipt-table">
                <thead>
                  <tr>
                    <th>Waist Size</th>
                    <th>Apparel Equiv</th>
                    <th>Waist (inch)</th>
                    <th>Hips (inch)</th>
                    <th>Inseam (inch)</th>
                    <th>Size Price</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>28</strong></td>
                    <td>XS</td>
                    <td>28 in</td>
                    <td>35 in</td>
                    <td>30 in</td>
                    <td style={{ color: '#16a34a', fontWeight: 700 }}>{formatINR(getPriceForSize(basePrice, '28'))} (-₹30)</td>
                  </tr>
                  <tr style={{ background: '#f8fafc' }}>
                    <td><strong>30</strong></td>
                    <td>S</td>
                    <td>30 in</td>
                    <td>37 in</td>
                    <td>31 in</td>
                    <td style={{ color: '#16a34a', fontWeight: 700 }}>{formatINR(getPriceForSize(basePrice, '30'))} (-₹30)</td>
                  </tr>
                  <tr>
                    <td><strong>32</strong></td>
                    <td>M</td>
                    <td>32 in</td>
                    <td>39 in</td>
                    <td>32 in</td>
                    <td style={{ fontWeight: 800 }}>{formatINR(getPriceForSize(basePrice, '32'))} (Base)</td>
                  </tr>
                  <tr style={{ background: '#f8fafc' }}>
                    <td><strong>34</strong></td>
                    <td>L</td>
                    <td>34 in</td>
                    <td>41 in</td>
                    <td>32.5 in</td>
                    <td style={{ fontWeight: 800 }}>{formatINR(getPriceForSize(basePrice, '34'))} (Base)</td>
                  </tr>
                  <tr>
                    <td><strong>36</strong></td>
                    <td>XL</td>
                    <td>36 in</td>
                    <td>43 in</td>
                    <td>33 in</td>
                    <td style={{ color: '#ea580c', fontWeight: 700 }}>{formatINR(getPriceForSize(basePrice, '36'))} (+₹50)</td>
                  </tr>
                  <tr style={{ background: '#f8fafc' }}>
                    <td><strong>38</strong></td>
                    <td>2XL</td>
                    <td>38 in</td>
                    <td>45 in</td>
                    <td>33.5 in</td>
                    <td style={{ color: '#ea580c', fontWeight: 700 }}>{formatINR(getPriceForSize(basePrice, '38'))} (+₹100)</td>
                  </tr>
                  <tr>
                    <td><strong>40</strong></td>
                    <td>3XL</td>
                    <td>40 in</td>
                    <td>47 in</td>
                    <td>34 in</td>
                    <td style={{ color: '#ea580c', fontWeight: 700 }}>{formatINR(getPriceForSize(basePrice, '40'))} (+₹150)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'womens' && (
            <div>
              <h4 style={{ margin: '0 0 0.6rem', fontSize: '0.95rem', color: '#10203a' }}>Women's Standard Size Measurements</h4>
              <table className="receipt-table">
                <thead>
                  <tr>
                    <th>Size</th>
                    <th>US / UK</th>
                    <th>Chest (inch)</th>
                    <th>Waist (inch)</th>
                    <th>Hips (inch)</th>
                    <th>Price</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>XS</strong></td>
                    <td>0-2 / 2-4</td>
                    <td>31-32"</td>
                    <td>23-24"</td>
                    <td>34-35"</td>
                    <td style={{ color: '#16a34a', fontWeight: 700 }}>{formatINR(getPriceForSize(basePrice, 'XS'))}</td>
                  </tr>
                  <tr style={{ background: '#f8fafc' }}>
                    <td><strong>S</strong></td>
                    <td>4-6 / 6-8</td>
                    <td>33-34"</td>
                    <td>25-26"</td>
                    <td>36-37"</td>
                    <td style={{ color: '#16a34a', fontWeight: 700 }}>{formatINR(getPriceForSize(basePrice, 'S'))}</td>
                  </tr>
                  <tr>
                    <td><strong>M</strong></td>
                    <td>8-10 / 10-12</td>
                    <td>35-36"</td>
                    <td>27-28"</td>
                    <td>38-39"</td>
                    <td style={{ fontWeight: 800 }}>{formatINR(getPriceForSize(basePrice, 'M'))}</td>
                  </tr>
                  <tr style={{ background: '#f8fafc' }}>
                    <td><strong>L</strong></td>
                    <td>12-14 / 14-16</td>
                    <td>37-38"</td>
                    <td>29-30"</td>
                    <td>40-41"</td>
                    <td style={{ fontWeight: 800 }}>{formatINR(getPriceForSize(basePrice, 'L'))}</td>
                  </tr>
                  <tr>
                    <td><strong>XL</strong></td>
                    <td>16-18 / 18-20</td>
                    <td>39-40"</td>
                    <td>31-32"</td>
                    <td>42-43"</td>
                    <td style={{ color: '#ea580c', fontWeight: 700 }}>{formatINR(getPriceForSize(basePrice, 'XL'))}</td>
                  </tr>
                  <tr style={{ background: '#f8fafc' }}>
                    <td><strong>XXL</strong></td>
                    <td>20-22 / 22-24</td>
                    <td>41-42"</td>
                    <td>33-34"</td>
                    <td>44-45"</td>
                    <td style={{ color: '#ea580c', fontWeight: 700 }}>{formatINR(getPriceForSize(basePrice, 'XXL'))}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'footwear' && (
            <div>
              <h4 style={{ margin: '0 0 0.6rem', fontSize: '0.95rem', color: '#10203a' }}>Footwear Foot Length & Size Conversion</h4>
              <table className="receipt-table">
                <thead>
                  <tr>
                    <th>IND / UK</th>
                    <th>US Size</th>
                    <th>EURO Size</th>
                    <th>Foot Length (cm)</th>
                    <th>Size Price</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>6</strong></td>
                    <td>7</td>
                    <td>39</td>
                    <td>24.6 cm</td>
                    <td style={{ fontWeight: 800 }}>{formatINR(getPriceForSize(basePrice, '6'))}</td>
                  </tr>
                  <tr style={{ background: '#f8fafc' }}>
                    <td><strong>7</strong></td>
                    <td>8</td>
                    <td>40</td>
                    <td>25.4 cm</td>
                    <td style={{ fontWeight: 800 }}>{formatINR(getPriceForSize(basePrice, '7'))}</td>
                  </tr>
                  <tr>
                    <td><strong>8</strong></td>
                    <td>9</td>
                    <td>41</td>
                    <td>26.3 cm</td>
                    <td style={{ fontWeight: 800 }}>{formatINR(getPriceForSize(basePrice, '8'))}</td>
                  </tr>
                  <tr style={{ background: '#f8fafc' }}>
                    <td><strong>9</strong></td>
                    <td>10</td>
                    <td>42</td>
                    <td>27.1 cm</td>
                    <td style={{ color: '#ea580c', fontWeight: 700 }}>{formatINR(getPriceForSize(basePrice, '9'))} (+₹50)</td>
                  </tr>
                  <tr>
                    <td><strong>10</strong></td>
                    <td>11</td>
                    <td>43</td>
                    <td>28.0 cm</td>
                    <td style={{ color: '#ea580c', fontWeight: 700 }}>{formatINR(getPriceForSize(basePrice, '10'))} (+₹100)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'electronics' && (
            <div>
              <h4 style={{ margin: '0 0 0.6rem', fontSize: '0.95rem', color: '#10203a' }}>⚡ Electronics Capacity & Room Size Guide</h4>
              <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '0.8rem' }}>
                Select the ideal capacity, tonnage, or screen size variant tailored to your room dimensions and family requirements:
              </p>

              <table className="receipt-table">
                <thead>
                  <tr>
                    <th>Appliance Type</th>
                    <th>Variant / Size</th>
                    <th>Recommended Room / Use</th>
                    <th>Energy Rating</th>
                    <th>Price Delta</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Air Conditioners (AC)</strong></td>
                    <td>1.0 Ton</td>
                    <td>Small Room (up to 120 sq ft)</td>
                    <td>5 Star Inverter</td>
                    <td>Base - ₹3,000</td>
                  </tr>
                  <tr style={{ background: '#f8fafc' }}>
                    <td><strong>Air Conditioners (AC)</strong></td>
                    <td>1.5 Ton</td>
                    <td>Medium Room (120–180 sq ft)</td>
                    <td>5 Star Inverter</td>
                    <td style={{ fontWeight: 800, color: '#15803d' }}>Standard Base</td>
                  </tr>
                  <tr>
                    <td><strong>Air Conditioners (AC)</strong></td>
                    <td>2.0 Ton</td>
                    <td>Large Living Room (180–260 sq ft)</td>
                    <td>5 Star Dual Inverter</td>
                    <td>+ ₹6,000</td>
                  </tr>
                  <tr style={{ background: '#f8fafc' }}>
                    <td><strong>Refrigerators</strong></td>
                    <td>190L (Single Door)</td>
                    <td>1–2 Members / Compact Kitchen</td>
                    <td>4 Star Rating</td>
                    <td>Base - ₹2,500</td>
                  </tr>
                  <tr>
                    <td><strong>Refrigerators</strong></td>
                    <td>250L (Double Door)</td>
                    <td>3–4 Members / Standard Family</td>
                    <td>5 Star Convertible</td>
                    <td style={{ fontWeight: 800, color: '#15803d' }}>Standard Base</td>
                  </tr>
                  <tr style={{ background: '#f8fafc' }}>
                    <td><strong>Refrigerators</strong></td>
                    <td>350L (Side-by-Side)</td>
                    <td>5+ Members / Large Storage</td>
                    <td>5 Star Smart Inverter</td>
                    <td>+ ₹8,000</td>
                  </tr>
                  <tr>
                    <td><strong>Smart TVs</strong></td>
                    <td>43" 4K Ultra HD</td>
                    <td>Bedroom / 6-8 ft Distance</td>
                    <td>Dolby Vision/Audio</td>
                    <td>Base - ₹4,000</td>
                  </tr>
                  <tr style={{ background: '#f8fafc' }}>
                    <td><strong>Smart TVs</strong></td>
                    <td>55" 4K OLED</td>
                    <td>Living Room / 8-11 ft Distance</td>
                    <td>Dolby Atmos / 120Hz</td>
                    <td style={{ fontWeight: 800, color: '#15803d' }}>Standard Base</td>
                  </tr>
                  <tr>
                    <td><strong>Smart TVs</strong></td>
                    <td>65" 4K OLED Cinema</td>
                    <td>Home Theatre / 12+ ft Distance</td>
                    <td>Quantum Dot OLED</td>
                    <td>+ ₹12,000</td>
                  </tr>
                  <tr style={{ background: '#f8fafc' }}>
                    <td><strong>Air Fryers / Geysers</strong></td>
                    <td>3.5L / 10L</td>
                    <td>Small Household (1-2 People)</td>
                    <td>Rapid Air / Glasslined Tank</td>
                    <td>Base - ₹1,000</td>
                  </tr>
                  <tr>
                    <td><strong>Air Fryers / Geysers</strong></td>
                    <td>4.5L / 15L</td>
                    <td>Standard Household (3-4 People)</td>
                    <td>Digital Touch / 5 Star Geyser</td>
                    <td style={{ fontWeight: 800, color: '#15803d' }}>Standard Base</td>
                  </tr>
                  <tr style={{ background: '#f8fafc' }}>
                    <td><strong>Air Fryers / Geysers</strong></td>
                    <td>6.0L / 25L XL</td>
                    <td>Large Family / Commercial Use</td>
                    <td>Dual Basket / 25L High Flow</td>
                    <td>+ ₹2,500</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="receipt-modal-footer">
          <button type="button" className="btn-close-receipt" onClick={onClose}>
            Got It
          </button>
        </div>
      </div>
    </div>
  )
}

/* Dynamic Specifications Generator Helper */
function getProductSpecs(product) {
  if (!product) return []
  const cat = (product.category || '').toLowerCase()
  const name = (product.name || '').toLowerCase()
  const brand = product.brand || 'Paperly Collection'
  const subcat = product.subcategory || product.category

  const specs = [
    { label: 'Brand', value: brand },
    { label: 'Category', value: product.category },
    { label: 'Subcategory / Type', value: subcat },
    { label: 'SKU / Product Code', value: `PPR-${product.id * 107 + 8421}` },
  ]

  if (cat === 'men' || cat === 'women' || cat === 'kids') {
    specs.push(
      { label: 'Fabric & Material', value: name.includes('jean') ? '100% Premium Cotton Denim' : name.includes('silk') ? 'Pure Mulberry Silk' : name.includes('leather') ? 'Faux Vegan Leather' : '100% Breathable Fine Cotton' },
      { label: 'Fit Type', value: name.includes('slim') ? 'Slim Fit' : name.includes('oversized') ? 'Oversized Relaxed Fit' : 'Regular Standard Fit' },
      { label: 'Pattern', value: name.includes('print') ? 'Printed / Graphic' : name.includes('solid') ? 'Solid Matte' : 'Textured Weave' },
      { label: 'Wash Care', value: 'Machine Wash Cold (30°C). Do Not Bleach. Warm Iron.' },
      { label: 'Country of Origin', value: 'India' }
    )
  } else if (cat === 'electronics') {
    specs.push(
      { label: 'Device Category', value: subcat },
      { label: 'Power Rating', value: '230V AC, 50Hz Standard Indian Output' },
      { label: 'Energy Rating', value: '5-Star Energy Efficiency Rating' },
      { label: 'Warranty Period', value: '1 Year Comprehensive Brand Warranty' },
      { label: 'Package Includes', value: '1 Main Appliance Unit, User Manual, Warranty Card' }
    )
  } else if (cat === 'beauty') {
    specs.push(
      { label: 'Skin & Hair Type', value: 'Suitable for All Skin & Hair Types' },
      { label: 'Formulation', value: name.includes('serum') ? 'Lightweight Liquid Serum' : name.includes('lipstick') ? 'Velvet Matte Bullet' : 'Dermatologically Approved Formula' },
      { label: 'Safety Standards', value: '100% Paraben-Free, Toxin-Free & Cruelty-Free' },
      { label: 'Country of Origin', value: 'India / Imported' }
    )
  } else if (cat === 'accessories') {
    specs.push(
      { label: 'Material', value: name.includes('leather') ? 'Cruelty-Free Vegan Leather' : name.includes('watch') ? 'Stainless Steel & Mineral Glass' : 'Premium Metal / Composite' },
      { label: 'Compartments', value: name.includes('bag') || name.includes('clutch') || name.includes('sling') ? '2 Main Zipper Pockets + 1 Internal Pocket' : 'Standard Utility Fit' },
      { label: 'Closure Mechanism', value: name.includes('zip') ? 'Heavy-Duty YKK Zipper' : 'Magnetic Snap Lock' },
      { label: 'Country of Origin', value: 'India' }
    )
  } else if (cat === 'footwear') {
    specs.push(
      { label: 'Upper Material', value: 'Breathable Mesh & Synthetic Overlays' },
      { label: 'Outsole Material', value: 'Anti-Skid Durable Rubber & Cushioned EVA' },
      { label: 'Closure', value: name.includes('slip') ? 'Slip-On' : 'Lace-Up' },
      { label: 'Occasion', value: 'Casual, Sports & Daily Wear' }
    )
  } else {
    specs.push(
      { label: 'Material', value: 'Premium Grade Quality Craftsmanship' },
      { label: 'Care Instructions', value: 'Wipe clean with a dry cloth when needed' },
      { label: 'Country of Origin', value: 'India' }
    )
  }

  return specs
}

/* ==========================================================================
   SERVICEABLE LOCATIONS MODAL (30 Designated Industrial Hubs)
   ========================================================================== */
function ServiceableLocationsModal({ onClose }) {
  const [filterQuery, setFilterQuery] = useState('')

  const filteredLocations = SERVICEABLE_LOCATIONS.filter((loc) => {
    const text = `${loc.city} ${loc.area} ${loc.state} ${loc.pincode} ${loc.address}`.toLowerCase()
    return text.includes(filterQuery.trim().toLowerCase())
  })

  return (
    <div className="receipt-modal-backdrop" onClick={onClose}>
      <div className="receipt-modal-card" style={{ maxWidth: '780px' }} onClick={(e) => e.stopPropagation()}>
        <div className="receipt-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '1.5rem' }}>📍</span>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#10203a' }}>30 Serviceable Delivery Locations</h3>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>We deliver exclusively to designated industrial hubs across India</div>
            </div>
          </div>
          <button type="button" className="toast-close" style={{ color: '#0f172a' }} onClick={onClose}>✕</button>
        </div>

        <div style={{ padding: '1rem 1.5rem' }}>
          <input
            type="text"
            placeholder="Search city, state, area or pincode..."
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '0.6rem 0.9rem',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              fontSize: '0.85rem',
              outline: 'none',
              marginBottom: '1rem'
            }}
          />

          <div style={{ maxHeight: '360px', overflowY: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
              <thead>
                <tr style={{ background: '#f1f5f9', textTransform: 'uppercase', fontSize: '0.72rem', letterSpacing: '0.05em', color: '#475569' }}>
                  <th style={{ padding: '0.6rem 0.8rem', textAlign: 'left' }}>City & State</th>
                  <th style={{ padding: '0.6rem 0.8rem', textAlign: 'left' }}>Location / Area</th>
                  <th style={{ padding: '0.6rem 0.8rem', textAlign: 'left' }}>Pincode</th>
                  <th style={{ padding: '0.6rem 0.8rem', textAlign: 'left' }}>Full Address</th>
                </tr>
              </thead>
              <tbody>
                {filteredLocations.map((loc, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0', background: idx % 2 === 0 ? '#ffffff' : '#f8fafc' }}>
                    <td style={{ padding: '0.6rem 0.8rem', fontWeight: 700, color: '#1e293b' }}>{loc.city}, {loc.state}</td>
                    <td style={{ padding: '0.6rem 0.8rem', color: '#ff3f6c', fontWeight: 700 }}>{loc.area}</td>
                    <td style={{ padding: '0.6rem 0.8rem' }}><span className="badge-pink">{loc.pincode}</span></td>
                    <td style={{ padding: '0.6rem 0.8rem', color: '#475569' }}>{loc.address}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="receipt-modal-footer">
          <button type="button" className="btn-close-receipt" onClick={onClose}>
            Got It
          </button>
        </div>
      </div>
    </div>
  )
}
