import { request } from './api'

export const autoscalingService = {
  getMetricsCurrent: () => request('/metrics/current'),
  getMetricsHistory: () => request('/metrics/history'),
  getForecast: () => request('/forecast', { method: 'POST' }),
  evaluateAutoscaling: (data = {}) => request('/autoscaling/evaluate', { method: 'POST', data }),
  getScalingHistory: () => request('/scaling/history')
}

export default autoscalingService
