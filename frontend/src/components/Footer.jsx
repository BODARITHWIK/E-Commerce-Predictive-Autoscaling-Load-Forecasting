import { Link } from 'react-router-dom'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="myntra-footer">
      <div className="footer-container">
        <div className="footer-columns">
          {/* Column 1 */}
          <div className="footer-col">
            <h4 className="footer-heading">ONLINE SHOPPING</h4>
            <Link to="/products?category=Men">Men</Link>
            <Link to="/products?category=Women">Women</Link>
            <Link to="/products?category=Kids">Kids</Link>
            <Link to="/products?category=Home %26 Living">Home & Living</Link>
            <Link to="/products?category=Beauty">Beauty</Link>
            <Link to="/products">Gift Cards</Link>
            <Link to="/products">Paperly Insider</Link>
          </div>

          {/* Column 2 */}
          <div className="footer-col">
            <h4 className="footer-heading">CUSTOMER POLICIES</h4>
            <Link to="/contact">Contact Us</Link>
            <Link to="/contact">FAQ</Link>
            <Link to="/contact">T&C</Link>
            <Link to="/contact">Terms Of Use</Link>
            <Link to="/orders">Track Orders</Link>
            <Link to="/orders">Shipping</Link>
            <Link to="/orders">Cancellation</Link>
            <Link to="/orders">Returns</Link>
            <Link to="/contact">Privacy Policy</Link>
          </div>

          {/* Column 3 */}
          <div className="footer-col">
            <h4 className="footer-heading">EXPERIENCE PAPERLY APP ON MOBILE</h4>
            <div className="app-store-row">
              <a href="#" className="app-btn">
                <span className="app-btn-sub">GET IT ON</span>
                <strong className="app-btn-title">Google Play</strong>
              </a>
              <a href="#" className="app-btn">
                <span className="app-btn-sub">Download on the</span>
                <strong className="app-btn-title">App Store</strong>
              </a>
            </div>

            <h4 className="footer-heading" style={{ marginTop: '1.5rem' }}>KEEP IN TOUCH</h4>
            <div className="social-icons-row">
              <span>facebook</span>
              <span>twitter</span>
              <span>youtube</span>
              <span>instagram</span>
            </div>
          </div>

          {/* Column 4 Badges */}
          <div className="footer-col">
            <div className="guarantee-badge">
              <div className="badge-icon">🛡️</div>
              <div>
                <strong>100% ORIGINAL</strong>
                <p>guarantee for all products at paperly.com</p>
              </div>
            </div>

            <div className="guarantee-badge">
              <div className="badge-icon">🔄</div>
              <div>
                <strong>Return within 14days</strong>
                <p>of receiving your order</p>
              </div>
            </div>
          </div>
        </div>

        <hr className="footer-divider" />

        <div className="footer-bottom">
          <p>© 2026 www.paperly.com. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
