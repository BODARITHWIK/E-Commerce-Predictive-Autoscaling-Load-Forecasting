import { request } from './api'

export const orderService = {
  list: () => request('/orders'),
  getDetails: (orderId) => request(`/orders/${orderId}`),
  create: (payload) => request('/orders', { method: 'POST', data: payload }),
  updateStatus: (orderId, status) => request(`/orders/${orderId}/status`, { method: 'PUT', data: { status } }),
  cancel: (orderId) => request(`/orders/${orderId}/cancel`, { method: 'POST' }),
}
