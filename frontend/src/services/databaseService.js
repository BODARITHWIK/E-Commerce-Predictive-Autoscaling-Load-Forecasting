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
  getDaily: () => request('/admin/database/daily'),
  getDashboard: (threshold = 5) => request('/admin/database/dashboard?threshold=' + threshold),
  getAnalyticsSeries: (days = 7) => request('/admin/database/analytics?days=' + days),
  searchDatabase: (q) => request('/admin/database/search?q=' + encodeURIComponent(q)),
  getRevenue: () => request('/admin/database/revenue'),
  getOrderStatus: () => request('/admin/database/order-status'),
  getLowStock: (threshold = 5) => request('/admin/database/low-stock?threshold=' + threshold),
  getDateRange: (fromDate, toDate) => request(`/admin/database/date-range?fromDate=${fromDate}&toDate=${toDate}`),
  getBackups: () => request('/admin/database/backups'),
  triggerBackup: () => request('/admin/database/backup/trigger', { method: 'POST' })
}
