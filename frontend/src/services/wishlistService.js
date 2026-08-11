import { request } from './api'

export const wishlistService = {
  get: () => request('/wishlist'),
  toggle: (productId) => request('/wishlist/toggle', { method: 'POST', data: { productId } }),
  remove: (productId) => request(`/wishlist/item/${productId}`, { method: 'DELETE' }),
}
