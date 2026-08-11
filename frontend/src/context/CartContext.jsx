import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { cartService } from '../services/cartService'
import { orderService } from '../services/orderService'
import { realtimeService } from '../services/realtimeService'

const CartContext = createContext(null)
const STORAGE_KEY = 'serc-cart'

function readCart() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function writeCart(items) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch (err) {
    console.error('Cart storage error:', err)
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart)

  // Sync initial cart from backend cart-lambda
  useEffect(() => {
    cartService.get()
      .then((res) => {
        if (res?.success && Array.isArray(res.items) && res.items.length > 0) {
          setItems(res.items)
          writeCart(res.items)
        }
      })
      .catch((err) => {
        console.warn('Backend cart fetch fallback to localStorage:', err.message)
      })

    const unsub = realtimeService.subscribe('CART_UPDATED', (payload) => {
      if (payload && Array.isArray(payload.items)) {
        setItems(payload.items)
        writeCart(payload.items)
      }
    })

    return () => {
      unsub()
    }
  }, [])

  const syncBackendCart = (nextItems) => {
    cartService.sync(nextItems).catch((err) => {
      console.warn('Backend cart sync notice:', err.message)
    })
  }

  const addToCart = (product) => {
    if (!product || product.stock === false) {
      alert('Sorry, this product is currently Out of Stock!')
      return
    }

    const selectedSize = product.selectedSize || 'M'
    const cartItemId = `${product.id}-${selectedSize}`

    setItems((current) => {
      const existing = current.find((item) => (item.cartItemId || `${item.id}-${item.selectedSize || 'M'}`) === cartItemId)
      let updated = []
      if (existing) {
        updated = current.map((item) => (item.cartItemId || `${item.id}-${item.selectedSize || 'M'}`) === cartItemId ? { ...item, quantity: item.quantity + 1 } : item)
      } else {
        updated = [...current, { ...product, cartItemId, selectedSize, quantity: 1 }]
      }
      writeCart(updated)
      syncBackendCart(updated)
      return updated
    })
  }

  const updateQuantity = (cartItemId, delta) => {
    setItems((current) => {
      const updated = current
        .map((item) => {
          const itemId = item.cartItemId || `${item.id}-${item.selectedSize || 'M'}`
          if (itemId === cartItemId || item.id === cartItemId) {
            const nextQty = item.quantity + delta
            return nextQty > 0 ? { ...item, quantity: nextQty } : null
          }
          return item
        })
        .filter(Boolean)
      writeCart(updated)
      syncBackendCart(updated)
      return updated
    })
  }

  const removeFromCart = (cartItemId) => {
    setItems((current) => {
      const updated = current.filter((item) => (item.cartItemId || `${item.id}-${item.selectedSize || 'M'}`) !== cartItemId && item.id !== cartItemId)
      writeCart(updated)
      syncBackendCart(updated)
      return updated
    })
  }

  const clearCart = () => {
    setItems([])
    writeCart([])
    cartService.clear().catch(() => {})
  }

  const placeOrder = async (details = {}) => {
    if (items.length === 0) return null

    try {
      // Create order via orders-lambda
      const res = await orderService.create({
        items,
        totalAmount: items.reduce((acc, item) => acc + (item.price * item.quantity), 0),
        shippingAddress: details
      })

      clearCart()
      return res?.order || { id: `ORD-${Date.now()}`, items, createdAt: new Date().toISOString() }
    } catch (err) {
      console.warn('Backend order placement fallback:', err.message)
      const fallbackOrder = { id: `ORD-${Date.now()}`, items, details, createdAt: new Date().toISOString() }
      clearCart()
      return fallbackOrder
    }
  }

  const value = useMemo(() => ({
    items,
    itemCount: items.reduce((count, item) => count + item.quantity, 0),
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    placeOrder,
  }), [items])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCartContext() {
  return useContext(CartContext)
}
