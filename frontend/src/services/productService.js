import { request } from './api'

export const productService = {
  list: (params = {}) => request('/products', { method: 'GET', params }),
  details: (productId) => request(`/products/${productId}`),
  search: (query) => request('/products/search', { method: 'GET', params: { q: query } }),
  create: (payload) => request('/products', { method: 'POST', data: payload }),
  update: (productId, payload) => request(`/products/${productId}`, { method: 'PUT', data: payload }),
  delete: (productId) => request(`/products/${productId}`, { method: 'DELETE' }),
}
