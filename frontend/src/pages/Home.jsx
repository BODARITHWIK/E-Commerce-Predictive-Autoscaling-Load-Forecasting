import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { getStoredProducts } from '../data/products'
import { realtimeService } from '../services/realtimeService'
import { formatINR } from '../utils/currency'
import '../styles/Home.css'

export default function Home() {
  const [productList, setProductList] = useState(getStoredProducts())
  const [currentSlide, setCurrentSlide] = useState(0)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [timeLeft, setTimeLeft] = useState({ hours: 14, minutes: 22, seconds: 45 })
  const navigate = useNavigate()

  useEffect(() => {
    let isMounted = true

    const fetchProductsFromBackend = async () => {
      try {
        const res = await productService.list()
        if (res?.success && res.products && isMounted) {
          setProductList(res.products)
          return
        }
      } catch (err) {
        // Fallback
      }
      if (isMounted) setProductList(getStoredProducts())
    }

    fetchProductsFromBackend()

    const unsubs = ['PRODUCT_CREATED', 'PRODUCT_UPDATED', 'PRODUCT_DELETED'].map(evt =>
      realtimeService.subscribe(evt, () => {
        fetchProductsFromBackend()
      })
    )

    window.addEventListener('serc-products-updated', fetchProductsFromBackend)
    return () => {
      isMounted = false
      unsubs.forEach(unsub => unsub())
      window.removeEventListener('serc-products-updated', fetchProductsFromBackend)
    }
  }, [])

  // Live countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 }
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 }
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 }
        return { hours: 24, minutes: 0, seconds: 0 }
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Banner slider timer
  useEffect(() => {
    const slideTimer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length)
    }, 5000)
    return () => clearInterval(slideTimer)
  }, [])

  const categoryBubbles = [
    { label: 'Men', cat: 'Men', img: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=300&q=80' },
    { label: 'Women', cat: 'Women', img: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=300&q=80' },
    { label: 'Electronics', cat: 'Electronics', img: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=300&q=80' },
    { label: 'Kids', cat: 'Kids', img: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=300&q=80' },
    { label: 'Beauty', cat: 'Beauty', img: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=300&q=80' },
    { label: 'Footwear', cat: 'Footwear', img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=300&q=80' },
    { label: 'Accessories', cat: 'Accessories', img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80' },
    { label: 'Home & Living', cat: 'Home & Living', img: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=300&q=80' }
  ]

  const heroSlides = [
    {
      id: 1,
      tag: "BIG SAVINGS UNCLIPPED",
      title: "50-80% OFF ON FASHION & LIFESTYLE",
      subtitle: "Top Brands • Shopora, Trendora, NexCart, StyleNest, Cartiva & More",
      bgImg: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1600&q=80"
    },
    {
      id: 2,
      tag: "GRAND GLOBAL BRANDS",
      title: "UP TO 70% OFF PREMIUM SELECTIONS",
      subtitle: "Velora, Lumora, QuickCart, BuyNest & UrbanCart Collections",
      bgImg: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1600&q=80"
    },
    {
      id: 3,
      tag: "ETHNIC & FESTIVE SPECIAL",
      title: "FLAT 60% OFF KURTA SETS & SAREES",
      subtitle: "StyleNest, Fashionora, VogueCart & ChicNest",
      bgImg: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1600&q=80"
    }
  ]

  const brandDeals = [
    { brand: "Shopora", offer: "MIN. 60% OFF", img: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=500&q=80" },
    { brand: "Trendora", offer: "FLAT 50-70% OFF", img: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=500&q=80" },
    { brand: "StyleNest", offer: "UP TO 60% OFF", img: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=500&q=80" },
    { brand: "NexCart", offer: "40-70% OFF", img: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=500&q=80" }
  ]

  const filteredProducts = productList.filter((p) => selectedCategory === 'All' || p.category === selectedCategory)

  const formatTimer = (val) => String(val).padStart(2, '0')

  return (
    <div className="myntra-home-page">
      {/* 1. Category Circle Bubbles */}
      <div className="category-bubbles-container">
        {categoryBubbles.map((item) => (
          <Link
            key={item.label}
            to={`/products?category=${encodeURIComponent(item.cat)}`}
            className="category-bubble-item"
          >
            <div className="bubble-img-wrap">
              <img src={item.img} alt={item.label} />
            </div>
            <span className="bubble-label">{item.label}</span>
          </Link>
        ))}
      </div>

      {/* 2. Hero Promotional Carousel Slider */}
      <div className="myntra-hero-carousel">
        {heroSlides.map((slide, idx) => (
          <div
            key={slide.id}
            className={`carousel-slide ${idx === currentSlide ? 'active' : ''}`}
            style={{ backgroundImage: `linear-gradient(90deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.2) 60%), url(${slide.bgImg})` }}
          >
            <div className="slide-content">
              <span className="slide-tag">{slide.tag}</span>
              <h1 className="slide-title">{slide.title}</h1>
              <p className="slide-subtitle">{slide.subtitle}</p>
              <Link to="/products" className="btn-myntra-primary slide-cta">
                SHOP NOW
              </Link>
            </div>
          </div>
        ))}
        <div className="carousel-dots">
          {heroSlides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              className={`dot ${idx === currentSlide ? 'active' : ''}`}
              onClick={() => setCurrentSlide(idx)}
            />
          ))}
        </div>
      </div>

      {/* 3. Deal of the Day Banner */}
      <div className="myntra-deal-day-section">
        <div className="deal-header-row">
          <div className="deal-title-wrap">
            <h2>DEALS OF THE DAY</h2>
            <div className="deal-timer-box">
              <span>Ends in</span>
              <span className="timer-pill">
                {formatTimer(timeLeft.hours)}h : {formatTimer(timeLeft.minutes)}m : {formatTimer(timeLeft.seconds)}s
              </span>
            </div>
          </div>
          <Link to="/products" className="view-all-link">VIEW ALL ➔</Link>
        </div>

        <div className="product-grid">
          {productList.slice(0, 5).map((p) => (
            <ProductCard key={p.id} product={p} matchBadge="DEAL" />
          ))}
        </div>
      </div>

      {/* 4. Grand Global Brands Grid */}
      <div className="myntra-brands-section">
        <h3 className="section-title">GRAND GLOBAL BRANDS</h3>
        <div className="brands-grid">
          {brandDeals.map((b) => (
            <Link key={b.brand} to={`/products?search=${b.brand}`} className="brand-card">
              <img
                src={b.img}
                alt={b.brand}
                onError={(e) => {
                  e.target.onerror = null
                  e.target.src = 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=500&q=80'
                }}
              />
              <div className="brand-overlay">
                <span className="brand-name">{b.brand}</span>
                <span className="brand-offer">{b.offer}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* 5. Main Catalog Showcase with Category Filters */}
      <div className="myntra-catalog-section">
        <div className="section-heading-row">
          <h3 className="section-title">TRENDING IN FASHION</h3>
          <div className="category-filter-bar">
            {['All', 'Men', 'Women', 'Kids', 'Beauty', 'Home & Living', 'Accessories', 'Footwear'].map((cat) => (
              <button
                key={cat}
                type="button"
                className={`category-pill-btn ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="product-grid">
          {filteredProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </div>
  )
}
