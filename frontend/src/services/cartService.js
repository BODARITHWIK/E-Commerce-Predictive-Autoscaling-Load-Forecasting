import { request } from './api'

export const cartService = {
  get: () => request('/cart'),
  sync: (payload) => request('/cart', { method: 'PUT', data: payload }),
  addItem: (item) => request('/cart/item', { method: 'POST', data: item }),
  clear: () => request('/cart', { method: 'DELETE' }),
}
