import ProductCard from '../components/ProductCard'
import { useWishlistContext } from '../context/WishlistContext'
import { useCartContext } from '../context/CartContext'
import { Link } from 'react-router-dom'
import '../styles/CartAndOrders.css'

export default function Wishlist() {
  const wishlist = useWishlistContext()
  const cart = useCartContext()

  return (
    <div className="page page-grid">
      <div className="section-heading-row">
        <h1 className="section-title">Your Wishlist</h1>
        <span className="section-badge">{wishlist.itemCount} Saved</span>
      </div>
      <p className="muted">Your saved products appear here with interactive 3D cards and quick actions.</p>

      {wishlist.items.length === 0 ? (
        <div className="empty-cart-3d">
          <div className="empty-icon-3d">❤️</div>
          <h2>Your wishlist is empty</h2>
          <p className="muted">Save products you love by clicking the ♡ Wishlist button on any product card.</p>
          <Link to="/products" className="btn-checkout-3d" style={{ display: 'inline-block', width: 'auto', padding: '0.8rem 1.8rem', marginTop: '1.2rem' }}>
            Explore Products ➔
          </Link>
        </div>
      ) : (
        <section className="product-grid" style={{ marginTop: '0.5rem' }}>
          {wishlist.items.map((product) => (
            <ProductCard key={product.id} product={product} onAddToCart={cart.addToCart} />
          ))}
        </section>
      )}
    </div>
  )
}
