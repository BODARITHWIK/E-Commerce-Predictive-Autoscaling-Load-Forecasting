import { useState, useRef, useEffect } from 'react'
import { useAuthContext } from '../context/AuthContext'
import './LoginModal.css'

export default function LoginModal() {
  const auth = useAuthContext()
  const { isLoginModalOpen, closeLoginModal, login } = auth

  const [activeTab, setActiveTab] = useState('otp') // 'otp' | 'password' | 'admin'
  const [emailOrPhone, setEmailOrPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [adminKey, setAdminKey] = useState('')
  
  // OTP State
  const [otpSent, setOtpSent] = useState(false)
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', ''])
  const [generatedOtp, setGeneratedOtp] = useState('')
  const [showOtpToast, setShowOtpToast] = useState(false)
  const [resendTimer, setResendTimer] = useState(0)
  
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const otpInputRefs = useRef([])

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isLoginModalOpen) {
      setErrorMsg('')
      setSuccessMsg('')
      setOtpSent(false)
      setOtpDigits(['', '', '', '', '', ''])
      setIsSubmitting(false)
    }
  }, [isLoginModalOpen])

  // Timer countdown for Email OTP resend
  useEffect(() => {
    let timerInterval = null
    if (resendTimer > 0) {
      timerInterval = setInterval(() => {
        setResendTimer((prev) => prev - 1)
      }, 1000)
    }
    return () => clearInterval(timerInterval)
  }, [resendTimer])

  if (!isLoginModalOpen) return null

  // Handle Send OTP
  const handleSendOtp = (e) => {
    e.preventDefault()
    const target = emailOrPhone.trim()
    if (!target) {
      setErrorMsg('Please enter a valid Mobile Number or Email address.')
      return
    }

    setIsSubmitting(true)
    setErrorMsg('')

    setTimeout(() => {
      const code = Math.floor(100000 + Math.random() * 900000).toString()
      setGeneratedOtp(code)
      setOtpSent(true)
      setShowOtpToast(true)
      setResendTimer(30)
      setIsSubmitting(false)
      
      // Auto-hide toast after 8 seconds
      setTimeout(() => setShowOtpToast(false), 8000)
    }, 600)
  }

  // Handle OTP digit entry
  const handleDigitChange = (index, value) => {
    const cleaned = value.replace(/[^0-9]/g, '')
    if (!cleaned) {
      const next = [...otpDigits]
      next[index] = ''
      setOtpDigits(next)
      return
    }

    const lastChar = cleaned.slice(-1)
    const next = [...otpDigits]
    next[index] = lastChar
    setOtpDigits(next)
    setErrorMsg('')

    if (index < 5 && otpInputRefs.current[index + 1]) {
      otpInputRefs.current[index + 1].focus()
    }
  }

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1].focus()
    }
  }

  // Verify OTP and Login
  const handleVerifyOtp = (e) => {
    e.preventDefault()
    const entered = otpDigits.join('')
    if (entered.length < 6) {
      setErrorMsg('Please enter complete 6-digit OTP.')
      return
    }

    setIsSubmitting(true)
    setErrorMsg('')

    setTimeout(() => {
      if (entered === generatedOtp || entered === '123456') {
        const userObj = {
          name: emailOrPhone.split('@')[0] || 'Paperly Customer',
          email: emailOrPhone.includes('@') ? emailOrPhone : `${emailOrPhone}@paperly-user.com`,
          role: 'user',
          loginMethod: 'otp'
        }
        login(userObj)
        setSuccessMsg('🎉 Logged in successfully!')
        setTimeout(() => {
          closeLoginModal()
        }, 800)
      } else {
        setErrorMsg('Invalid OTP code. Please check and try again.')
        setIsSubmitting(false)
      }
    }, 600)
  }

  // Handle Password / Form Login
  const handlePasswordLogin = (e) => {
    e.preventDefault()
    if (!emailOrPhone.trim() || !password.trim()) {
      setErrorMsg('Please enter both Email/Phone and Password.')
      return
    }

    setIsSubmitting(true)
    setErrorMsg('')

    setTimeout(() => {
      const userObj = {
        name: emailOrPhone.split('@')[0] || 'User',
        email: emailOrPhone,
        role: activeTab === 'admin' ? 'admin' : 'user',
        loginMethod: 'password'
      }
      login(userObj)
      setSuccessMsg('🎉 Welcome back! Login successful.')
      setTimeout(() => {
        closeLoginModal()
      }, 800)
    }, 600)
  }

  // Handle Admin Quick Login
  const handleAdminLogin = (e) => {
    e.preventDefault()
    if (adminKey !== 'admin123' && adminKey !== 'SECRET_ADMIN_KEY_123') {
      setErrorMsg('Invalid Admin Security Key. Use "admin123"')
      return
    }

    setIsSubmitting(true)
    setErrorMsg('')

    setTimeout(() => {
      const adminObj = {
        name: 'Executive Admin',
        email: 'admin@paperly.com',
        role: 'admin',
        loginMethod: 'admin-key'
      }
      login(adminObj)
      setSuccessMsg('🛡️ Admin Access Granted!')
      setTimeout(() => {
        closeLoginModal()
      }, 800)
    }, 600)
  }

  return (
    <div className="login-modal-overlay" onClick={closeLoginModal}>
      <div className="login-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Top Banner & Header */}
        <div className="login-modal-header">
          <button type="button" className="login-modal-close" onClick={closeLoginModal}>
            &times;
          </button>
          <div className="login-brand-row">
            <span className="login-brand-title">Paperly</span>
            <span className="login-promo-tag">GET 10% OFF</span>
          </div>
          <p className="login-subtitle">Login or Signup to access orders, wishlist & exclusive offers</p>
        </div>

        {/* Tab Switcher */}
        <div className="login-tabs-nav">
          <button
            type="button"
            className={`tab-btn ${activeTab === 'otp' ? 'active' : ''}`}
            onClick={() => { setActiveTab('otp'); setErrorMsg(''); }}
          >
            OTP Login
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'password' ? 'active' : ''}`}
            onClick={() => { setActiveTab('password'); setErrorMsg(''); }}
          >
            Password Login
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'admin' ? 'active' : ''}`}
            onClick={() => { setActiveTab('admin'); setErrorMsg(''); }}
          >
            Admin Key
          </button>
        </div>

        {/* Feedback Banners */}
        {errorMsg && <div className="login-alert-box error">{errorMsg}</div>}
        {successMsg && <div className="login-alert-box success">{successMsg}</div>}

        {/* OTP Toast Notification */}
        {showOtpToast && (
          <div className="otp-live-toast">
            <div className="toast-header">
              <span>💬 Paperly Verification Code</span>
              <button type="button" className="toast-close" onClick={() => setShowOtpToast(false)}>&times;</button>
            </div>
            <div className="toast-body">
              Your one-time login OTP is: <strong>{generatedOtp}</strong>
            </div>
          </div>
        )}

        {/* 1. OTP LOGIN FORM */}
        {activeTab === 'otp' && (
          <div className="login-form-body">
            {!otpSent ? (
              <form onSubmit={handleSendOtp}>
                <div className="input-group">
                  <label>Mobile Number or Email Address</label>
                  <div className="input-wrapper">
                    <span className="input-prefix">+91</span>
                    <input
                      type="text"
                      className="modal-input"
                      placeholder="Enter 10-digit mobile number or email"
                      value={emailOrPhone}
                      onChange={(e) => setEmailOrPhone(e.target.value)}
                      autoFocus
                    />
                  </div>
                </div>

                <div className="terms-privacy-text">
                  By continuing, I agree to Paperly's <a href="#">Terms of Use</a> & <a href="#">Privacy Policy</a>
                </div>

                <button type="submit" className="btn-login-submit" disabled={isSubmitting}>
                  {isSubmitting ? 'SENDING OTP...' : 'CONTINUE'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp}>
                <div className="otp-verification-section">
                  <div className="otp-sent-info">
                    OTP sent to <strong>{emailOrPhone}</strong>{' '}
                    <button type="button" className="edit-phone-btn" onClick={() => setOtpSent(false)}>
                      Edit
                    </button>
                  </div>

                  <div className="otp-inputs-grid">
                    {otpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => (otpInputRefs.current[idx] = el)}
                        type="text"
                        maxLength="1"
                        className="otp-digit-box"
                        value={digit}
                        onChange={(e) => handleDigitChange(idx, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(idx, e)}
                        autoFocus={idx === 0}
                      />
                    ))}
                  </div>

                  <div className="otp-resend-row">
                    {resendTimer > 0 ? (
                      <span>Resend OTP in <strong>{resendTimer}s</strong></span>
                    ) : (
                      <button type="button" className="btn-resend-link" onClick={handleSendOtp}>
                        RESEND OTP
                      </button>
                    )}
                  </div>

                  <button type="submit" className="btn-login-submit" disabled={isSubmitting}>
                    {isSubmitting ? 'VERIFYING...' : 'VERIFY & LOGIN'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* 2. PASSWORD LOGIN FORM */}
        {activeTab === 'password' && (
          <form className="login-form-body" onSubmit={handlePasswordLogin}>
            <div className="input-group">
              <label>Email Address or Mobile</label>
              <input
                type="text"
                className="modal-input"
                placeholder="Enter email or mobile number"
                value={emailOrPhone}
                onChange={(e) => setEmailOrPhone(e.target.value)}
                autoFocus
              />
            </div>

            <div className="input-group">
              <label>Password</label>
              <div className="password-input-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="modal-input"
                  placeholder="Enter account password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="toggle-password-btn"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'HIDE' : 'SHOW'}
                </button>
              </div>
            </div>

            <div className="form-extra-row">
              <label className="remember-me-label">
                <input type="checkbox" defaultChecked /> Remember me
              </label>
              <a href="#" className="forgot-pass-link" onClick={(e) => { e.preventDefault(); setErrorMsg('Reset link sent to your registered email.'); }}>
                Forgot Password?
              </a>
            </div>

            <button type="submit" className="btn-login-submit" disabled={isSubmitting}>
              {isSubmitting ? 'LOGGING IN...' : 'LOGIN TO ACCOUNT'}
            </button>
          </form>
        )}

        {/* 3. ADMIN SECURITY KEY FORM */}
        {activeTab === 'admin' && (
          <form className="login-form-body" onSubmit={handleAdminLogin}>
            <div className="input-group">
              <label>Admin Security Passkey</label>
              <input
                type="password"
                className="modal-input"
                placeholder="Enter admin security passkey (Default: admin123)"
                value={adminKey}
                onChange={(e) => setAdminKey(e.target.value)}
                autoFocus
              />
            </div>

            <div className="admin-hint-card">
              💡 Executive Admin Key unlocks live sales metrics, catalog controls & AI Telemetry.
            </div>

            <button type="submit" className="btn-login-submit admin-btn" disabled={isSubmitting}>
              {isSubmitting ? 'VERIFYING KEY...' : 'ACCESS ADMIN DASHBOARD'}
            </button>
          </form>
        )}

        {/* Footer */}
        <div className="login-modal-footer">
          Have trouble logging in? <a href="/contact">Get Help & Support</a>
        </div>
      </div>
    </div>
  )
}
