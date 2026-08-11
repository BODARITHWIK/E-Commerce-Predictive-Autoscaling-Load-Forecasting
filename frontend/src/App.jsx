import { Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import AiAgentModal from './components/AiAgentModal'
import LoginModal from './components/LoginModal'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Products from './pages/Products'
import ProductDetails from './pages/ProductDetails'
import Cart from './pages/Cart'
import Wishlist from './pages/Wishlist'
import Checkout from './pages/Checkout'
import Orders from './pages/Orders'
import Profile from './pages/Profile'
import Contact from './pages/Contact'
import Feedback from './pages/Feedback'
import AdminDashboard from './pages/AdminDashboard'
import AdminDatabase from './pages/AdminDatabase'
import Analytics from './pages/Analytics'
import Monitoring from './pages/Monitoring'
import Forecasting from './pages/Forecasting'
import Autoscaling from './pages/Autoscaling'
import ScalingHistory from './pages/ScalingHistory'

export default function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
          <Route path="/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />
          <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/feedback" element={<Feedback />} />
          <Route path="/admin" element={<ProtectedRoute requireAdmin><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/database" element={<ProtectedRoute requireAdmin><AdminDatabase /></ProtectedRoute>} />
          <Route path="/database" element={<ProtectedRoute requireAdmin><AdminDatabase /></ProtectedRoute>} />
          <Route path="/analytics" element={<ProtectedRoute requireAdmin><Analytics /></ProtectedRoute>} />
          <Route path="/monitoring" element={<Monitoring />} />
          <Route path="/forecasting" element={<Forecasting />} />
          <Route path="/autoscaling" element={<Autoscaling />} />
          <Route path="/scaling-history" element={<ScalingHistory />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <AiAgentModal />
      <LoginModal />
      <Footer />
    </div>
  )
}
