import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { getStoredProducts } from '../data/products'
import { formatINR } from '../utils/currency'
import '../styles/ContactFeedback.css'

export default function Feedback() {
  const navigate = useNavigate()
  const [rating, setRating] = useState(5)
  const [hoverRating, setHoverRating] = useState(0)
  const [category, setCategory] = useState('AI Recommendation Accuracy')
  const [comment, setComment] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const allProducts = useMemo(() => getStoredProducts(), [])

  const selectedProduct = useMemo(() => {
    if (category.startsWith('Product: ')) {
      const productName = category.replace('Product: ', '')
      return allProducts.find((p) => p.name === productName)
    }
    return null
  }, [category, allProducts])

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
    setTimeout(() => {
      setSubmitted(false)
      setComment('')
    }, 4000)
  }

  return (
    <div className="page page-grid">
      <div className="section-heading-row">
        <h1 className="section-title">Share Your Feedback</h1>
      </div>
      <p className="muted" style={{ marginBottom: '1.5rem' }}>
        We value your thoughts! Help us enhance product discovery, recommendation accuracy, product quality, and platform design.
      </p>

      <div className="contact-grid">
        {/* Left Side: Feedback Form */}
        <section className="contact-card-box">
          <h2 className="section-title" style={{ fontSize: '1.35rem', fontWeight: 800, margin: 0 }}>
            Rate Your Experience
          </h2>
          <p className="muted" style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>
            Select your rating category or specific product to review.
          </p>

          <form onSubmit={handleSubmit}>
            {/* Interactive Star Picker */}
            <div style={{ margin: '1.25rem 0' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 700, display: 'block', marginBottom: '0.4rem' }}>
                Overall Rating
              </label>
              <div className="star-rating-picker">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={`star-btn ${star <= (hoverRating || rating) ? 'filled' : ''}`}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    aria-label={`Rate ${star} star`}
                  >
                    ★
                  </button>
                ))}
              </div>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#6366f1' }}>
                {rating === 5 ? '⭐⭐⭐⭐⭐ Exceptional (5/5)' : rating === 4 ? '⭐⭐⭐⭐ Great (4/5)' : rating === 3 ? '⭐⭐⭐ Good (3/5)' : rating === 2 ? '⭐⭐ Fair (2/5)' : '⭐ Needs Improvement (1/5)'}
              </span>
            </div>

            <div className="contact-form-group" style={{ marginBottom: '1rem' }}>
              <label htmlFor="feedback-category">What are you rating?</label>
              <select
                id="feedback-category"
                className="contact-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <optgroup label="🌐 General Platform Experience">
                  <option value="AI Recommendation Accuracy">AI Recommendation Accuracy</option>
                  <option value="User Interface & Aesthetics">User Interface & Aesthetics</option>
                  <option value="Order & Live Tracking Speed">Order & Live Tracking Speed</option>
                  <option value="Product Variety & Catalog">Product Variety & Catalog</option>
                </optgroup>
                <optgroup label="🛍️ Specific Store Products">
                  {allProducts.map((prod) => (
                    <option key={prod.id} value={`Product: ${prod.name}`}>
                      📦 {prod.name} ({formatINR(prod.price)}) — {prod.category}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            {/* Selected Product Preview Card */}
            {selectedProduct && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '0.85rem 1rem',
                  borderRadius: '16px',
                  background: 'rgba(99, 102, 241, 0.08)',
                  border: '1px solid rgba(99, 102, 241, 0.25)',
                  marginBottom: '1rem',
                }}
              >
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  style={{ width: '56px', height: '56px', borderRadius: '12px', objectFit: 'cover' }}
                />
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#10203a' }}>
                    {selectedProduct.name}
                  </div>
                  <div className="muted" style={{ fontSize: '0.8rem', marginTop: '0.1rem' }}>
                    {selectedProduct.category} • <strong>{formatINR(selectedProduct.price)}</strong> • ★ {selectedProduct.rating}
                  </div>
                </div>
              </div>
            )}

            <div className="contact-form-group">
              <label htmlFor="feedback-comment">Your Review / Suggestions</label>
              <textarea
                id="feedback-comment"
                rows={4}
                className="contact-textarea"
                placeholder={
                  selectedProduct
                    ? `Write your review for ${selectedProduct.name}...`
                    : 'Tell us what you loved or what features you want next...'
                }
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                required
              />
            </div>

            {submitted && (
              <div
                style={{
                  background: '#dcfce7',
                  color: '#15803d',
                  padding: '0.75rem 1rem',
                  borderRadius: '12px',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  marginTop: '1rem',
                }}
              >
                ⭐ Thank you for rating us! Your feedback for {category} has been submitted successfully.
              </div>
            )}

            <div className="contact-btn-row">
              <button
                type="button"
                className="contact-go-back-btn"
                onClick={() => navigate(-1)}
              >
                ← Go Back
              </button>
              <button type="submit" className="btn-submit-contact">
                Submit Feedback ➔
              </button>
            </div>
          </form>
        </section>

        {/* Right Side: Community Highlights */}
        <section className="contact-card-box">
          <h2 className="section-title" style={{ fontSize: '1.35rem', fontWeight: 800, margin: 0 }}>
            Community Feedback
          </h2>
          <p className="muted" style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>
            What our shoppers are saying about the platform.
          </p>

          <div className="feedback-testimonial-card">
            <div style={{ color: '#fbbf24', fontSize: '0.9rem', marginBottom: '0.25rem' }}>★★★★★</div>
            <p style={{ fontSize: '0.85rem', fontStyle: 'italic', margin: '0 0 0.5rem' }}>
              "The category-based AI recommendations match my taste perfectly! And the live 3D order tracking is super fast."
            </p>
            <strong style={{ fontSize: '0.82rem', color: '#6366f1' }}>— Aarav S.</strong>
          </div>

          <div className="feedback-testimonial-card">
            <div style={{ color: '#fbbf24', fontSize: '0.9rem', marginBottom: '0.25rem' }}>★★★★★</div>
            <p style={{ fontSize: '0.85rem', fontStyle: 'italic', margin: '0 0 0.5rem' }}>
              "Love the smooth Dark Mode toggle and 1-click Order button! Instant checkout made buying shoes effortless."
            </p>
            <strong style={{ fontSize: '0.82rem', color: '#6366f1' }}>— Priya K.</strong>
          </div>
        </section>
      </div>
    </div>
  )
}
