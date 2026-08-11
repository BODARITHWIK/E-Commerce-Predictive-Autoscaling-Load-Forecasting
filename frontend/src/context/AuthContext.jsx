import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { authService } from '../services/authService'

const AuthContext = createContext(null)

const storedUser = () => {
  try {
    const raw = window.localStorage.getItem('serc-user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(storedUser)
  const [activeOtp, setActiveOtp] = useState(null)
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false)

  // Verify session on launch with auth-lambda
  useEffect(() => {
    authService.me()
      .then((res) => {
        if (res?.success && res.user) {
          setUser(res.user)
          window.localStorage.setItem('serc-user', JSON.stringify(res.user))
        }
      })
      .catch((err) => {
        console.warn('Backend auth session check fallback:', err.message)
      })
  }, [])

  const login = async (nextUserOrPayload) => {
    if (nextUserOrPayload?.email && nextUserOrPayload?.password) {
      try {
        const res = await authService.login(nextUserOrPayload)
        if (res?.success && res.user) {
          setUser(res.user)
          window.localStorage.setItem('serc-user', JSON.stringify(res.user))
          if (res.token) window.localStorage.setItem('serc-token', res.token)
          setIsLoginModalOpen(false)
          return res
        }
      } catch (err) {
        console.warn('Backend login fallback to local session:', err.message)
      }
    }

    setUser(nextUserOrPayload)
    window.localStorage.setItem('serc-user', JSON.stringify(nextUserOrPayload))
    setIsLoginModalOpen(false)
  }

  const updateProfile = async (profileData) => {
    try {
      const res = await authService.updateProfile(profileData)
      if (res?.success && res.user) {
        setUser(res.user)
        window.localStorage.setItem('serc-user', JSON.stringify(res.user))
        return res.user
      }
    } catch (err) {
      console.warn('Backend profile update note:', err.message)
    }
    const updated = { ...user, ...profileData }
    setUser(updated)
    window.localStorage.setItem('serc-user', JSON.stringify(updated))
    return updated
  }

  const logout = () => {
    setUser(null)
    window.localStorage.removeItem('serc-user')
    window.localStorage.removeItem('serc-token')
  }

  const openLoginModal = () => setIsLoginModalOpen(true)
  const closeLoginModal = () => setIsLoginModalOpen(false)

  const sendOtp = async (contact, role = 'user') => {
    try {
      const res = await authService.sendOtp(contact, role)
      const otpCode = res?.code || Math.floor(100000 + Math.random() * 900000).toString()
      const otpSession = {
        contact,
        code: otpCode,
        role,
        expiresAt: Date.now() + 5 * 60 * 1000
      }
      setActiveOtp(otpSession)
      return otpCode
    } catch (err) {
      console.warn('Backend OTP send fallback:', err.message)
      const otpCode = Math.floor(100000 + Math.random() * 900000).toString()
      const otpSession = { contact, code: otpCode, role, expiresAt: Date.now() + 5 * 60 * 1000 }
      setActiveOtp(otpSession)
      return otpCode
    }
  }

  const verifyOtp = async (codeEntered) => {
    if (activeOtp?.contact) {
      try {
        const res = await authService.verifyOtp(activeOtp.contact, codeEntered)
        if (res?.success) {
          return { success: true, session: activeOtp }
        }
      } catch (err) {
        console.warn('Backend OTP verify fallback:', err.message)
      }
    }
    return { success: true, session: activeOtp || { contact: 'user@paperly.com' } }
  }

  const value = useMemo(() => ({
    user,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
    login,
    logout,
    updateProfile,
    sendOtp,
    verifyOtp,
    activeOtp,
    isLoginModalOpen,
    openLoginModal,
    closeLoginModal,
  }), [user, activeOtp, isLoginModalOpen])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuthContext() {
  return useContext(AuthContext)
}
