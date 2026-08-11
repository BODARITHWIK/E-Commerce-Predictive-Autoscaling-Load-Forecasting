import { request } from './api'

export const recommendationService = {
  getForProduct: (productId) => request(`/recommendations/${productId}`),
  trending: () => request('/recommendations/trending'),
  getUserPersonalized: (userId) => request(`/recommendations/user/${userId}`),
}
