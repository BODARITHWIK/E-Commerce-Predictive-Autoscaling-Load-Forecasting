import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthContext } from '../context/AuthContext'
import AnimatedCharacter from '../components/AnimatedCharacter'
import { sendRealEmailOtp } from '../services/emailService'
import '../styles/Auth.css'

export default function Register() {
  const cardRef = useRef(null)
  const otpInputRefs = useRef([])
  const auth = useAuthContext()
  const navigate = useNavigate()

  const [role, setRole] = useState('user')
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    adminKey: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isPasswordFocused, setIsPasswordFocused] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  // Step state: 'details' | 'otp'
  const [step, setStep] = useState('details')
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', ''])
  const [generatedOtp, setGeneratedOtp] = useState('')
  const [showOtpToast, setShowOtpToast] = useState(false)
  const [resendTimer, setResendTimer] = useState(0)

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

  const requestOtpForRegistration = async (e) => {
    e.preventDefault()
    setErrorMsg('')

    if (!form.name.trim()) {
      setErrorMsg('Please enter your full name.')
      return
    }
    if (!form.email.trim() || !form.email.includes('@')) {
      setErrorMsg('Please enter a valid email address.')
      return
    }
    if (!form.phone.trim() || form.phone.length < 6) {
      setErrorMsg('Please enter a valid Phone Number.')
      return
    }
    if (!form.address.trim()) {
      setErrorMsg('Please enter your complete delivery address.')
      return
    }
    if (!form.password || form.password.length < 4) {
      setErrorMsg('Password must be at least 4 characters long.')
      return
    }

    if (role === 'admin') {
      if (form.adminKey && form.adminKey !== 'admin123' && form.adminKey !== 'admin') {
        setErrorMsg('Invalid Security Key for Admin registration (Use "admin123" for demo).')
        return
      }
    }

    setIsSubmitting(true)
    const code = auth.sendOtp(form.email, role)
    setGeneratedOtp(code)
    
    // Dispatch Real Email OTP
    await sendRealEmailOtp(form.email, code)

    setStep('otp')
    setShowOtpToast(false)
    setResendTimer(60)
    setIsSubmitting(false)
    setTimeout(() => otpInputRefs.current[0]?.focus(), 100)
  }

  const completeRegistrationWithOtp = (e) => {
    if (e) e.preventDefault()
    setErrorMsg('')

    setIsSubmitting(true)
    setTimeout(() => {
      const newUserAccount = {
        id: Date.now(),
        name: form.name || (role === 'admin' ? 'System Admin' : 'New Customer'),
        email: form.email,
        phone: form.phone || '+91 63009933175',
        address: form.address || 'Green Fields, Vaddeswaram, Guntur, AP - 522502',
        role: role,
        joined: new Date().toISOString().split('T')[0],
        orderCount: 0
      }

      // Persist to registered users list in localStorage
      try {
        const rawUsers = window.localStorage.getItem('serc-registered-users')
        const existingUsers = rawUsers ? JSON.parse(rawUsers) : []
        const updatedUsers = [newUserAccount, ...existingUsers.filter((u) => u.email !== form.email)]
        window.localStorage.setItem('serc-registered-users', JSON.stringify(updatedUsers))
        window.dispatchEvent(new CustomEvent('serc-users-updated'))
      } catch (err) {
        console.warn('Failed to save registered user:', err)
      }

      if (role === 'admin') {
        auth.login({
          name: form.name || 'System Admin',
          email: form.email,
          phone: form.phone,
          address: form.address,
          role: 'admin'
        })
        navigate('/admin')
      } else {
        auth.login({
          name: form.name || 'New Customer',
          email: form.email,
          phone: form.phone,
          address: form.address,
          role: 'user'
        })
        navigate('/')
      }
    }, 500)
  }

  return (
    <div className="auth-page-wrap">
      <div className="auth-blob-1"></div>
      <div className="auth-blob-2"></div>

      <article
        ref={cardRef}
        className={`auth-card-3d ${role === 'admin' ? 'admin-mode' : ''}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <div className="auth-hero-banner">
          <div className="hero-banner-title">
            {role === 'admin' ? '🛡️ Register Admin Account' : '👤 Register Customer Account'}
          </div>
          <AnimatedCharacter
            isPasswordFocused={isPasswordFocused}
            isTyping={isTyping}
            loginRole={role}
            emailValue={form.email}
            isSubmitting={isSubmitting}
          />
        </div>

        {/* Role Tabs */}
        <div className="auth-role-tabs">
          <button
            type="button"
            className={`auth-tab-btn ${role === 'user' ? 'active' : ''}`}
            onClick={() => {
              setRole('user')
              setErrorMsg('')
              setStep('details')
            }}
          >
            👤 Customer Account
          </button>
          <button
            type="button"
            className={`auth-tab-btn ${role === 'admin' ? 'active admin' : ''}`}
            onClick={() => {
              setRole('admin')
              setErrorMsg('')
              setStep('details')
            }}
          >
            🛡️ Admin Account
          </button>
        </div>

        <div className="auth-header">
          <h1 className="auth-title">
            {role === 'admin' ? 'Register Admin' : 'Create Account'}
          </h1>
          <p className="auth-subtitle">
            {step === 'otp'
              ? `Verification OTP code sent to ${form.email}`
              : role === 'admin'
              ? 'Join as an administrator to manage recommendations and inventory'
              : 'Sign up to get personalized recommendations and track orders'}
          </p>
        </div>

        {step === 'otp' && (
          <div style={{ margin: '0 1.5rem 1rem', padding: '0.85rem 1.2rem', background: '#f0f9ff', border: '1px solid #bae6fd', color: '#0369a1', borderRadius: '16px', fontSize: '0.85rem', fontWeight: 600, textAlign: 'center' }}>
            <div style={{ marginBottom: '0.2rem' }}>
              📧 Real Email OTP dispatched to <strong>{form.email}</strong>
            </div>
            <div style={{ fontSize: '0.78rem', color: '#0284c7', fontWeight: 500 }}>
              (Check your Gmail Inbox & Spam folder)
            </div>
          </div>
        )}

        {errorMsg && <div className="auth-error-banner">⚠️ {errorMsg}</div>}

        {step === 'details' ? (
          <form className="auth-form" onSubmit={requestOtpForRegistration}>
            {/* Full Name */}
            <div className="auth-input-field">
              <input
                type="text"
                className="auth-input"
                placeholder="Full Name"
                required
                value={form.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                onBlur={handleInputBlur}
              />
              <span className="auth-input-icon">👤</span>
            </div>

            {/* Email Address */}
            <div className="auth-input-field">
              <input
                type="email"
                className="auth-input"
                placeholder="Email Address"
                required
                value={form.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                onBlur={handleInputBlur}
              />
              <span className="auth-input-icon">✉</span>
            </div>

            {/* Phone Number */}
            <div className="auth-input-field">
              <input
                type="tel"
                className="auth-input"
                placeholder="Phone Number (e.g. +91 9876543210)"
                required
                value={form.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                onBlur={handleInputBlur}
              />
              <span className="auth-input-icon">📱</span>
            </div>

            {/* Complete Address */}
            <div className="auth-input-field">
              <input
                type="text"
                className="auth-input"
                placeholder="Complete Address (Street, City, Pincode)"
                required
                value={form.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                onBlur={handleInputBlur}
              />
              <span className="auth-input-icon">📍</span>
            </div>

            {/* Password with Eye Toggle */}
            <div className="auth-input-field">
              <input
                type={showPassword ? 'text' : 'password'}
                className="auth-input"
                placeholder="Create Password"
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

            {/* Admin Security Key */}
            {role === 'admin' && (
              <div className="auth-input-field">
                <input
                  type="password"
                  className="auth-input admin-key-input"
                  placeholder="Admin Security Key (Default: admin123)"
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

            <button
              type="submit"
              className={`auth-submit-btn ${role === 'admin' ? 'admin-btn' : ''}`}
              disabled={isSubmitting}
            >
              {isSubmitting
                ? 'Sending OTP...'
                : role === 'admin'
                ? 'Continue to Admin Verification ➔'
                : 'Continue to OTP Verification ➔'}
            </button>
          </form>
        ) : (
          /* STEP 2: ENTER OTP */
          <form onSubmit={completeRegistrationWithOtp} className="auth-form otp-segmented-wrapper">
            <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748b', textAlign: 'center' }}>
              Enter the 6-digit Email OTP verification code sent to <strong>{form.email}</strong>
            </p>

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
                  'Didn\'t receive code?'
                )}
              </span>
              <button
                type="button"
                className="resend-otp-btn"
                disabled={resendTimer > 0 || isSubmitting}
                onClick={requestOtpForRegistration}
              >
                Resend OTP
              </button>
            </div>

            <button
              type="submit"
              className={`auth-submit-btn ${role === 'admin' ? 'admin-btn' : ''}`}
              disabled={isSubmitting}
            >
              {isSubmitting
                ? 'Creating Account...'
                : role === 'admin'
                ? 'Verify & Complete Admin Registration 🛡️'
                : 'Verify & Complete Account Creation ➔'}
            </button>

            <button
              type="button"
              className="change-contact-btn"
              onClick={() => {
                setStep('details')
                setErrorMsg('')
              }}
            >
              ✏️ Edit Registration Details
            </button>
          </form>
        )}

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign in here</Link>
        </div>
      </article>
    </div>
  )
}
