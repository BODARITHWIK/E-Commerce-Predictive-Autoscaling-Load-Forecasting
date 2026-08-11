/**
 * Real-Time Event Service using Server-Sent Events (SSE)
 * Connects to /api/events and dispatches updates to React frontend components.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'

class RealtimeService {
  constructor() {
    this.eventSource = null
    this.isConnected = false
    this.listeners = new Map() // eventType -> Set of callbacks
    this.statusListeners = new Set() // callback(isConnected)
    this.reconnectTimeout = null
  }

  connect() {
    if (this.eventSource) return

    try {
      const url = `${API_BASE}/events`
      this.eventSource = new EventSource(url)

      this.eventSource.onopen = () => {
        this.isConnected = true
        this._notifyStatusChange(true)
      }

      this.eventSource.onmessage = (e) => {
        try {
          if (!e.data || e.data.startsWith(':')) return
          const eventData = JSON.parse(e.data)
          if (eventData.type === 'CONNECTED') {
            this.isConnected = true
            this._notifyStatusChange(true)
            return
          }
          this._dispatchEvent(eventData.type, eventData.payload)
        } catch (err) {
          // ignore parse error
        }
      }

      this.eventSource.onerror = () => {
        this.isConnected = false
        this._notifyStatusChange(false)
        this.disconnect()

        // Auto-reconnect after 3 seconds
        if (!this.reconnectTimeout) {
          this.reconnectTimeout = setTimeout(() => {
            this.reconnectTimeout = null
            this.connect()
          }, 3000)
        }
      }
    } catch (err) {
      this.isConnected = false
      this._notifyStatusChange(false)
    }
  }

  disconnect() {
    if (this.eventSource) {
      this.eventSource.close()
      this.eventSource = null
    }
    this.isConnected = false
    this._notifyStatusChange(false)
  }

  subscribe(eventType, callback) {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set())
    }
    this.listeners.get(eventType).add(callback)

    if (!this.eventSource) {
      this.connect()
    }

    return () => {
      const set = this.listeners.get(eventType)
      if (set) {
        set.delete(callback)
      }
    }
  }

  subscribeStatus(callback) {
    this.statusListeners.add(callback)
    callback(this.isConnected)

    if (!this.eventSource) {
      this.connect()
    }

    return () => {
      this.statusListeners.delete(callback)
    }
  }

  _dispatchEvent(type, payload) {
    const set = this.listeners.get(type)
    if (set) {
      set.forEach(cb => {
        try {
          cb(payload)
        } catch (err) {
          console.error(`Error in realtime subscriber for ${type}:`, err)
        }
      })
    }
  }

  _notifyStatusChange(status) {
    this.statusListeners.forEach(cb => {
      try {
        cb(status)
      } catch (err) {
        // ignore
      }
    })
  }
}

export const realtimeService = new RealtimeService()
export default realtimeService
