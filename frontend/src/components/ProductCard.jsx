import { useState } from 'react'
import './ProductCard.css'
import { Link, useNavigate } from 'react-router-dom'
import { useCartContext } from '../context/CartContext'
import { useWishlistContext } from '../context/WishlistContext'
import { getCategoryFallbackImage, getPriceForSize } from '../data/products'
import { formatINR } from '../utils/currency'

export default function ProductCard({ product, onAddToCart, matchBadge }) {
  const navigate = useNavigate()
  const cart = useCartContext()
  const wishlist = useWishlistContext()
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] || 'M')
  const [isHovered, setIsHovered] = useState(false)

  const handleAddToCart = onAddToCart || cart?.addToCart
  const inWishlist = wishlist?.isInWishlist(product.id)

  const currentPrice = getPriceForSize(product.price, selectedSize)
  const baseOriginalPrice = product.originalPrice || Math.round(product.price * 2.1)
  const originalPrice = getPriceForSize(baseOriginalPrice, selectedSize)
  const discount = product.discountPercent || Math.round(((originalPrice - currentPrice) / originalPrice) * 100)

  const fallbackSrc = getCategoryFallbackImage(product.category)

  const handleWishlistToggle = (e) => {
    e.preventDefault()
    e.stopPropagation()
    wishlist?.toggleWishlist(product)
  }

  const handleAdd = (e) => {
    e.preventDefault()
    e.stopPropagation()
    handleAddToCart?.({ ...product, selectedSize, price: currentPrice, originalPrice })
  }

  return (
    <div 
      className="myntra-product-card"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/products/${product.id}`} className="card-image-wrap">
        <img
          className="card-img"
          src={product.image || fallbackSrc}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.target.onerror = null
            e.target.src = fallbackSrc
          }}
        />

        {/* Rating Badge */}
        {product.rating && (
          <div className="card-rating-badge">
            <span className="rating-val">{product.rating} ★</span>
            <span className="rating-divider">|</span>
            <span className="rating-count">{product.ratingCount || '1.2k'}</span>
          </div>
        )}

        {/* Floating Wishlist Button */}
        <button
          type="button"
          className={`card-wishlist-btn ${inWishlist ? 'active' : ''}`}
          onClick={handleWishlistToggle}
          aria-label="Wishlist"
        >
          {inWishlist ? '♥' : '♡'}
        </button>

        {matchBadge && <span className="card-match-badge">{matchBadge}</span>}
      </Link>

      <div className="card-info">
        {/* Brand Name */}
        <h4 className="card-brand">{product.brand || 'Roadster'}</h4>
        
        {/* Product Title */}
        <Link to={`/products/${product.id}`} className="card-title-link">
          <p className="card-title">{product.name}</p>
        </Link>

        {/* Price Row */}
        <div className="card-price-row">
          <span className="current-price">{formatINR(currentPrice)}</span>
          <span className="original-price">{formatINR(originalPrice)}</span>
          <span className="discount-percent">({discount}% OFF)</span>
        </div>

        {/* Size Selector & Add to Bag Hover Action */}
        <div className="card-hover-actions">
          {product.sizes && product.sizes.length > 0 && (
            <div className="card-sizes-row">
              <span className="size-label">Sizes:</span>
              {product.sizes.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  className={`size-chip ${selectedSize === sz ? 'selected' : ''}`}
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    setSelectedSize(sz)
                  }}
                >
                  {sz}
                </button>
              ))}
            </div>
          )}

          <button type="button" className="card-add-bag-btn" onClick={handleAdd}>
            ADD TO BAG
          </button>
        </div>
      </div>
    </div>
  )
}
