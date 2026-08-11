import { request } from './api'

export const databaseService = {
  getUsers: () => request('/admin/database/users'),
  getProducts: () => request('/admin/database/products'),
  getCarts: () => request('/admin/database/carts'),
  getWishlists: () => request('/admin/database/wishlists'),
  getOrders: () => request('/admin/database/orders'),
  getPayments: () => request('/admin/database/payments'),
  getInteractions: () => request('/admin/database/interactions'),
  getAll: () => request('/admin/database/all'),
  getDaily: () => request('/admin/database/daily')
}
