import { useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCartContext } from '../context/CartContext'
import { useWishlistContext } from '../context/WishlistContext'
import { getCategoryFallbackImage } from '../data/products'
import { formatINR } from '../utils/currency'
import './ProductCard.css'

export default function RecommendationCard({ item, matchBadge = '⚡ AI Pick' }) {
  const cardRef = useRef(null)
  const navigate = useNavigate()
  const cart = useCartContext()
  const wishlist = useWishlistContext()
  const inWishlist = wishlist?.isInWishlist(item.id)

  const handleDirectOrder = () => {
    cart?.addToCart(item)
    navigate('/checkout')
  }

  const handleMouseMove = (e) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const centerX = rect.width / 2
    const centerY = rect.height / 2

    const rotateX = ((y - centerY) / centerY) * -12
    const rotateY = ((x - centerX) / centerX) * 12

    cardRef.current.style.setProperty('--rotateX', `${rotateX}deg`)
    cardRef.current.style.setProperty('--rotateY', `${rotateY}deg`)
    cardRef.current.style.setProperty('--mouse-x', `${(x / rect.width) * 100}%`)
    cardRef.current.style.setProperty('--mouse-y', `${(y / rect.height) * 100}%`)
  }

  const handleMouseLeave = () => {
    if (!cardRef.current) return
    cardRef.current.style.setProperty('--rotateX', '0deg')
    cardRef.current.style.setProperty('--rotateY', '0deg')
    cardRef.current.style.setProperty('--mouse-x', '50%')
    cardRef.current.style.setProperty('--mouse-y', '50%')
  }

  const isOutOfStock = item.stock === false
  const fallbackSrc = getCategoryFallbackImage(item.category)

  return (
    <article
      ref={cardRef}
      className={`product-card product-card-3d recommendation-card-featured ${isOutOfStock ? 'out-of-stock' : ''}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="product-card-3d-inner">
        {matchBadge && <span className="recommendation-badge-floating">{matchBadge}</span>}
        {isOutOfStock && <span className="out-of-stock-badge-floating">✕ Out of Stock</span>}

        <button
          type="button"
          className={`product-card-wishlist-float ${inWishlist ? 'active' : ''}`}
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            wishlist?.toggleWishlist(item)
          }}
          aria-label={inWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
          title={inWishlist ? 'Saved in Wishlist' : 'Add to Wishlist'}
        >
          {inWishlist ? '♥' : '♡'}
        </button>

        <Link to={`/products/${item.id}`} className="product-card-image-wrap" aria-label={item.name}>
          <img
            className="product-card-image"
            src={item.image || fallbackSrc}
            alt={item.name}
            loading="lazy"
            onError={(e) => {
              e.target.onerror = null
              e.target.src = fallbackSrc
            }}
          />
        </Link>

        <div className="product-card-body">
          <div className="product-card-meta">
            <span className="product-card-category">{item.category}</span>
            <span className="product-card-rating">★ {item.rating}</span>
          </div>

          <Link to={`/products/${item.id}`} className="product-card-title-link">
            <h3>{item.name}</h3>
          </Link>

          <p className="muted">{item.description}</p>

          <div className="product-card-footer">
            <div className="product-card-price-row">
              <strong className="product-card-price">{formatINR(item.price)}</strong>
              {!isOutOfStock && <span className="stock-badge-in">In Stock</span>}
            </div>

            <div className="product-card-actions">
              {isOutOfStock ? (
                <button type="button" className="out-of-stock-btn" disabled>
                  ✕ Out of Stock
                </button>
              ) : (
                <>
                  <button type="button" className="product-card-add-btn" onClick={() => cart?.addToCart(item)}>
                    + Cart
                  </button>
                  <button type="button" className="product-card-buy-btn" onClick={handleDirectOrder}>
                    ⚡ Buy Now
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}


