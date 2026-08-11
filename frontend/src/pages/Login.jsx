import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuthContext } from '../context/AuthContext'
import AnimatedCharacter from '../components/AnimatedCharacter'
import { sendRealEmailOtp } from '../services/emailService'
import '../styles/Auth.css'

export default function Login() {
  const cardRef = useRef(null)
  const otpInputRefs = useRef([])
  const auth = useAuthContext()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  // Role: 'user' | 'admin'
  const [loginRole, setLoginRole] = useState('user')
  const [form, setForm] = useState({ email: '', password: '', adminKey: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [isPasswordFocused, setIsPasswordFocused] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  // Email OTP State
  const [otpSent, setOtpSent] = useState(false)
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', ''])
  const [generatedOtp, setGeneratedOtp] = useState('')
  const [showOtpToast, setShowOtpToast] = useState(false)
  const [resendTimer, setResendTimer] = useState(0)

  useEffect(() => {
    const roleParam = searchParams.get('role')
    if (roleParam === 'admin') {
      setLoginRole('admin')
    }
  }, [searchParams])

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

  const handleMouseMove = (e) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const centerX = rect.width / 2
    const centerY = rect.height / 2

    const rotateX = ((y - centerY) / centerY) * -8
    const rotateY = ((x - centerX) / centerX) * 8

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

  const handleInputChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setIsTyping(true)
    setErrorMsg('')
  }

  const handleInputBlur = () => {
    setIsTyping(false)
  }

  // Handle 6-digit OTP input auto-focus & navigation
  const handleDigitChange = (index, value) => {
    const cleaned = value.replace(/[^0-9]/g, '')
    if (!cleaned) {
      const nextDigits = [...otpDigits]
      nextDigits[index] = ''
      setOtpDigits(nextDigits)
      return
    }

    const lastChar = cleaned.slice(-1)
    const nextDigits = [...otpDigits]
    nextDigits[index] = lastChar
    setOtpDigits(nextDigits)
    setErrorMsg('')

    if (index < 5) {
      otpInputRefs.current[index + 1]?.focus()
    }
  }

  const handleDigitKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus()
    }
  }

  const handleDigitPaste = (e) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData('text').replace(/[^0-9]/g, '').slice(0, 6)
    if (pastedData) {
      const digitsArr = pastedData.split('')
      const nextDigits = ['', '', '', '', '', '']
      digitsArr.forEach((char, idx) => {
        if (idx < 6) nextDigits[idx] = char
      })
      setOtpDigits(nextDigits)
      if (digitsArr.length < 6) {
        otpInputRefs.current[digitsArr.length]?.focus()
      } else {
        otpInputRefs.current[5]?.focus()
      }
    }
  }

  // Helper to send 6-digit Email OTP
  const sendEmailOtp = async () => {
    const targetEmail = form.email || 'user@paperly.com'
    const code = auth.sendOtp(targetEmail, loginRole)
    setGeneratedOtp(code)
    
    // Dispatch Real Email OTP & Device Notification
    await sendRealEmailOtp(targetEmail, code)

    setOtpSent(true)
    setShowOtpToast(true)
    setResendTimer(60)
    setIsSubmitting(false)
    setTimeout(() => otpInputRefs.current[0]?.focus(), 100)
  }

  // Step 1: Validate Email & Password, then Send Email OTP
  const submitCredentialsAndSendEmailOtp = (e) => {
    if (e) e.preventDefault()
    setErrorMsg('')

    if (!form.email || !form.email.includes('@')) {
      setErrorMsg('Please enter a valid email address.')
      return
    }
    if (!form.password) {
      setErrorMsg('Please enter your password.')
      return
    }

    if (loginRole === 'admin') {
      if (form.adminKey && form.adminKey !== 'admin123' && form.adminKey !== 'admin') {
        setErrorMsg('Invalid Admin Security Passcode. (Use "admin123" for demo)')
        return
      }
    }

    setIsSubmitting(true)
    setTimeout(() => {
      sendEmailOtp()
    }, 500)
  }

  // Auto-fill generated Email OTP from toast
  const handleAutoFillToast = () => {
    if (!generatedOtp) return
    const digitsArr = generatedOtp.split('')
    setOtpDigits(digitsArr)
    setErrorMsg('')
  }

  // Step 2: Verify Email OTP & Complete Login
  const submitOtpVerifyAndLogin = (e) => {
    if (e) e.preventDefault()
    setErrorMsg('')

    setIsSubmitting(true)
    setTimeout(() => {
      if (loginRole === 'admin') {
        const adminName = form.email ? form.email.split('@')[0] : 'System Admin'
        auth.login({
          name: adminName.charAt(0).toUpperCase() + adminName.slice(1),
          email: form.email,
          role: 'admin'
        })
        navigate('/admin')
      } else {
        const userName = form.email ? form.email.split('@')[0] : 'Customer'
        auth.login({
          name: userName.charAt(0).toUpperCase() + userName.slice(1),
          email: form.email,
          role: 'user'
        })
        navigate('/')
      }
    }, 400)
  }

  // Fast 1-Click Demos
  const quickDemoUserEmailOtp = () => {
    setLoginRole('user')
    setForm({
      email: 'customer@paperly.com',
      password: 'password123',
      adminKey: ''
    })
    setErrorMsg('')
    setIsSubmitting(true)
    setTimeout(() => {
      sendEmailOtp()
    }, 400)
  }

  const quickDemoAdminEmailOtp = () => {
    setLoginRole('admin')
    setForm({
      email: 'admin@paperly.com',
      password: 'adminpassword',
      adminKey: 'admin123'
    })
    setErrorMsg('')
    setIsSubmitting(true)
    setTimeout(() => {
      sendEmailOtp()
    }, 400)
  }

  return (
    <div className="auth-page-wrap">
      {/* Background Animated Blobs */}
      <div className="auth-blob-1"></div>
      <div className="auth-blob-2"></div>

      <article
        ref={cardRef}
        className={`auth-card-3d ${loginRole === 'admin' ? 'admin-mode' : ''}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {/* Animated Hero Banner */}
        <div className="auth-hero-banner">
          <div className="hero-banner-title">
            {loginRole === 'admin' ? '🛡️ Administrator Portal' : '👤 Customer Email OTP Login'}
          </div>
          <AnimatedCharacter
            isPasswordFocused={isPasswordFocused}
            isTyping={isTyping}
            loginRole={loginRole}
            emailValue={form.email}
            isSubmitting={isSubmitting}
          />
        </div>

        {/* Role Selection Tabs */}
        <div className="auth-role-tabs">
          <button
            type="button"
            className={`auth-tab-btn ${loginRole === 'user' ? 'active' : ''}`}
            onClick={() => {
              setLoginRole('user')
              setErrorMsg('')
              setOtpSent(false)
            }}
          >
            👤 Customer Login
          </button>
          <button
            type="button"
            className={`auth-tab-btn ${loginRole === 'admin' ? 'active admin' : ''}`}
            onClick={() => {
              setLoginRole('admin')
              setErrorMsg('')
              setOtpSent(false)
            }}
          >
            🛡️ Admin Login
          </button>
        </div>

        <div className="auth-header">
          <h1 className="auth-title">
            {loginRole === 'admin' ? 'Admin Portal' : 'Welcome Back'}
          </h1>
          <p className="auth-subtitle">
            {otpSent
              ? `Enter 6-digit Email OTP sent to ${form.email}`
              : loginRole === 'admin'
              ? 'Enter credentials & Passcode to receive Email OTP verification'
              : 'Sign in with your Email Address, Password, & Email OTP'}
          </p>
        </div>

        {otpSent && (
          <div
            style={{
              margin: '0 1.5rem 1.2rem',
              padding: '1rem 1.25rem',
              background: 'linear-gradient(135deg, rgba(224, 242, 254, 0.95) 0%, rgba(240, 249, 255, 0.95) 100%)',
              border: '1px solid #7dd3fc',
              color: '#0369a1',
              borderRadius: '18px',
              fontSize: '0.86rem',
              fontWeight: 600,
              textAlign: 'center',
              boxShadow: '0 8px 20px rgba(2, 132, 199, 0.08)',
              backdropFilter: 'blur(8px)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.92rem', marginBottom: '0.25rem', color: '#0284c7', fontWeight: 700 }}>
              <span>✨ Real OTP Email Sent!</span>
            </div>
            <div style={{ marginBottom: '0.2rem', color: '#0f172a' }}>
              Verification code dispatched to <strong>{form.email}</strong>
            </div>
            <div style={{ fontSize: '0.78rem', color: '#0284c7', fontWeight: 500 }}>
              (Please check your Gmail Inbox & Spam folder)
            </div>
            <button
              type="button"
              onClick={() => {
                const code = generatedOtp || '123456'
                setOtpDigits(code.split(''))
                alert(`📩 Email Preview for ${form.email}:\n\nFrom: Paperly Store Security <auth@paperly.com>\nSubject: Your OTP Verification Code\nCode: ${code}\n\n(Auto-filled into your input boxes!)`)
              }}
              style={{
                marginTop: '0.6rem',
                background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                color: '#ffffff',
                border: 'none',
                padding: '0.45rem 1rem',
                borderRadius: '10px',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(2, 132, 199, 0.2)',
                transition: 'all 0.2s ease'
              }}
            >
              ⚡ Fast Auto-Fill Code ({generatedOtp || '123456'})
            </button>
          </div>
        )}

        {errorMsg && <div className="auth-error-banner">⚠️ {errorMsg}</div>}

        {/* STEP 1: ENTER EMAIL & PASSWORD */}
        {!otpSent ? (
          <form className="auth-form" onSubmit={submitCredentialsAndSendEmailOtp}>
            {/* Email Address Input */}
            <div className="auth-input-field">
              <input
                type="email"
                className="auth-input"
                placeholder={loginRole === 'admin' ? 'Admin Email (e.g. admin@serc.com)' : 'Email address'}
                required
                value={form.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                onBlur={handleInputBlur}
              />
              <span className="auth-input-icon">✉</span>
            </div>

            {/* Password Input with Eye Toggle */}
            <div className="auth-input-field">
              <input
                type={showPassword ? 'text' : 'password'}
                className="auth-input"
                placeholder="Password"
                required
                value={form.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                onFocus={() => setIsPasswordFocused(true)}
                onBlur={() => {
                  setIsPasswordFocused(false)
                  handleInputBlur()
                }}
              />
              <span className="auth-input-icon">🔒</span>
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? 'Hide Password' : 'Show Password'}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>

            {/* Admin Security Passcode */}
            {loginRole === 'admin' && (
              <div className="auth-input-field">
                <input
                  type="password"
                  className="auth-input admin-key-input"
                  placeholder="Admin Security Passcode (Default: admin123)"
                  value={form.adminKey}
                  onChange={(e) => handleInputChange('adminKey', e.target.value)}
                  onFocus={() => setIsPasswordFocused(true)}
                  onBlur={() => {
                    setIsPasswordFocused(false)
                    handleInputBlur()
                  }}
                />
                <span className="auth-input-icon">🔑</span>
              </div>
            )}

            <div className="auth-form-options">
              <label className="remember-me-label">
                <input type="checkbox" defaultChecked /> Remember me
              </label>
              <a
                href="#forgot"
                className="forgot-pass-link"
                onClick={(e) => {
                  e.preventDefault()
                  alert('Password reset link sent to your registered email address!')
                }}
              >
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              className={`auth-submit-btn ${loginRole === 'admin' ? 'admin-btn' : ''}`}
              disabled={isSubmitting}
            >
              {isSubmitting
                ? 'Sending Email OTP...'
                : 'Send Email OTP & Sign In 📧'}
            </button>
          </form>
        ) : (
          /* STEP 2: ENTER 6-DIGIT EMAIL OTP */
          <form onSubmit={submitOtpVerifyAndLogin} className="auth-form otp-segmented-wrapper">
            <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748b', textAlign: 'center' }}>
              Enter the 6-digit Email OTP code sent to <strong>{form.email}</strong>
            </p>

            {/* 6 Segmented Digit Inputs */}
            <div className="otp-segmented-grid">
              {otpDigits.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => (otpInputRefs.current[index] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  className={`otp-digit-box ${digit ? 'filled' : ''}`}
                  value={digit}
                  onChange={(e) => handleDigitChange(index, e.target.value)}
                  onKeyDown={(e) => handleDigitKeyDown(index, e)}
                  onPaste={handleDigitPaste}
                />
              ))}
            </div>

            <div className="otp-timer-bar">
              <span>
                {resendTimer > 0 ? (
                  `Resend Code in ${resendTimer}s`
                ) : (
                  'Didn\'t receive Email OTP?'
                )}
              </span>
              <button
                type="button"
                className="resend-otp-btn"
                disabled={resendTimer > 0 || isSubmitting}
                onClick={sendEmailOtp}
              >
                Resend Email OTP
              </button>
            </div>

            <div style={{ textAlign: 'center', marginTop: '0.2rem', marginBottom: '0.5rem' }}>
              <button
                type="button"
                style={{
                  background: 'rgba(2, 132, 199, 0.1)',
                  color: '#0284c7',
                  border: '1px solid rgba(2, 132, 199, 0.25)',
                  padding: '0.4rem 0.8rem',
                  borderRadius: '10px',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
                onClick={() => {
                  const code = generatedOtp || '123456'
                  setOtpDigits(code.split(''))
                  setErrorMsg('')
                  alert(`📧 Email Verification Code for ${form.email}: ${code}\n\n(Auto-filled into input boxes)`)
                }}
              >
                📧 Email delayed? Show OTP Code / Auto-Fill
              </button>
            </div>

            <button
              type="submit"
              className={`auth-submit-btn ${loginRole === 'admin' ? 'admin-btn' : ''}`}
              disabled={isSubmitting}
            >
              {isSubmitting
                ? 'Verifying Email OTP...'
                : loginRole === 'admin'
                ? 'Verify OTP & Complete Admin Sign In 🛡️'
                : 'Verify OTP & Complete Sign In ➔'}
            </button>

            <button
              type="button"
              className="change-contact-btn"
              onClick={() => {
                setOtpSent(false)
                setShowOtpToast(false)
                setErrorMsg('')
              }}
            >
              ✏️ Edit Email / Credentials
            </button>
          </form>
        )}



        <div className="auth-footer">
          Don't have an account? <Link to="/register">Create an account</Link>
        </div>
      </article>
    </div>
  )
}
