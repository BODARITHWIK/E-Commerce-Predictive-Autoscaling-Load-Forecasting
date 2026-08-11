import { request } from './api'

export const paymentService = {
  createIntent: (payload) => request('/payment/create-intent', { method: 'POST', data: payload }),
  verify: (payload) => request('/payment/verify', { method: 'POST', data: payload }),
  process: (payload) => request('/payment/process', { method: 'POST', data: payload }),
}
