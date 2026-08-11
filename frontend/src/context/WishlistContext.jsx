import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { wishlistService } from '../services/wishlistService'
import { realtimeService } from '../services/realtimeService'

const WishlistContext = createContext(null)
const STORAGE_KEY = 'serc-wishlist'

function readWishlist() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function writeWishlist(items) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch (err) {
    console.error('Wishlist storage error:', err)
  }
}

export function WishlistProvider({ children }) {
  const [items, setItems] = useState(readWishlist)

  // Fetch initial wishlist from backend wishlist-lambda
  useEffect(() => {
    const fetchWishlist = () => {
      wishlistService.get()
        .then((res) => {
          if (res?.success && Array.isArray(res.items)) {
            setItems(res.items)
            writeWishlist(res.items)
          }
        })
        .catch((err) => {
          console.warn('Backend wishlist fetch fallback to localStorage:', err.message)
        })
    }

    fetchWishlist()

    const unsub = realtimeService.subscribe('WISHLIST_UPDATED', () => {
      fetchWishlist()
    })

    return () => {
      unsub()
    }
  }, [])

  const toggleWishlist = async (product) => {
    if (!product || !product.id) return

    // Optimistic UI update
    setItems((current) => {
      const exists = current.some((item) => String(item.id) === String(product.id))
      const next = exists
        ? current.filter((item) => String(item.id) !== String(product.id))
        : [product, ...current]
      writeWishlist(next)
      return next
    })

    // Sync with backend wishlist-lambda
    try {
      const res = await wishlistService.toggle(product.id)
      if (res?.success && Array.isArray(res.items)) {
        setItems(res.items)
        writeWishlist(res.items)
      }
    } catch (err) {
      console.warn('Backend wishlist sync notice:', err.message)
    }
  }

  const addToWishlist = (product) => toggleWishlist(product)
  const removeFromWishlist = (productId) => toggleWishlist({ id: productId })

  const value = useMemo(() => ({
    items,
    itemCount: items.length,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    isInWishlist: (productId) => items.some((item) => String(item.id) === String(productId)),
  }), [items])

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

export function useWishlistContext() {
  return useContext(WishlistContext)
}