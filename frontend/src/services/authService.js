import { request } from './api'

export const authService = {
  login: (payload) => request('/auth/login', { method: 'POST', data: payload }),
  register: (payload) => request('/auth/register', { method: 'POST', data: payload }),
  me: () => request('/auth/me'),
  updateProfile: (payload) => request('/auth/profile', { method: 'PUT', data: payload }),
  sendOtp: (contact, role = 'user') => request('/auth/send-otp', { method: 'POST', data: { contact, role } }),
  verifyOtp: (contact, code) => request('/auth/verify-otp', { method: 'POST', data: { contact, code } }),
}
