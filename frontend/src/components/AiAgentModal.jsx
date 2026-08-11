import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getStoredProducts } from '../data/products'
import { loadOrders, getDynamicOrderStatus } from '../data/orders'
import { useCartContext } from '../context/CartContext'
import { useWishlistContext } from '../context/WishlistContext'
import { formatINR } from '../utils/currency'
import './AiAgentModal.css'

export default function AiAgentModal() {
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const cart = useCartContext()
  const wishlist = useWishlistContext()
  const navigate = useNavigate()
  const chatBottomRef = useRef(null)

  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: "Hello! I'm your real-time AI Shopping & Support Assistant 🤖. Ask me to find products, filter by budget, check live orders, or browse top fashion collections!",
      chips: ['👔 Men Collection', '👗 Women Collection', '👟 Footwear (24+)', '⚡ Under ₹1,500', '📦 Track Orders'],
    },
  ])

  // Live Auto-Suggest as User Types
  useEffect(() => {
    if (!input.trim() || input.length < 2) {
      setSuggestions([])
      return
    }
    const q = input.toLowerCase().trim()
    const all = getStoredProducts()
    const matches = all.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    ).slice(0, 4)
    setSuggestions(matches)
  }, [input])

  useEffect(() => {
    if (isOpen) {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isOpen])

  const handleSend = (textToSend) => {
    const query = textToSend || input
    if (!query.trim()) return

    const userMsg = { id: Date.now(), sender: 'user', text: query }
    setMessages((prev) => [...prev, userMsg])
    if (!textToSend) setInput('')
    setSuggestions([])

    // Real-Time AI Search & Recommendation Engine
    setTimeout(() => {
      const q = query.toLowerCase().trim()
      const liveProducts = getStoredProducts()
      const liveOrders = loadOrders()

      let responseText = ''
      let matchedProducts = []
      let responseChips = null

      // 1. ORDER TRACKING & LIVE SHIPMENT INTENT
      if (q.includes('order') || q.includes('track') || q.includes('shipment') || q.includes('delivery') || q.includes('package') || q.includes('where is my')) {
        if (liveOrders.length === 0) {
          responseText = "📦 You haven't placed any orders yet. Once you complete checkout, real-time live tracking will appear here!"
          responseChips = ['👟 Browse Footwear', '👔 Men Collection', '👗 Women Collection']
        } else {
          const latest = liveOrders[0]
          const status = latest.status === 'Cancelled' ? '❌ Cancelled' : `⚡ ${getDynamicOrderStatus(latest)}`
          responseText = `📦 Real-Time Order Telemetry: You have ${liveOrders.length} order(s) on file.\n\nLatest Order ${latest.orderNo} (Total: ${formatINR(latest.total)}, ${latest.items.length} items):\nStatus: ${status}`
          responseChips = ['📦 View All Orders', '🛍️ Continue Shopping']
        }
      }
      // 2. CART INTENT
      else if (q.includes('cart') || q.includes('basket') || q.includes('checkout') || q.includes('total price')) {
        const count = cart?.itemCount || 0
        const total = cart?.subtotal || 0
        responseText = `🛒 Real-Time Cart Status: You have ${count} item(s) in your shopping cart (Subtotal: ${formatINR(total)}).`
        responseChips = ['🛒 Open Cart', '⚡ Products under ₹1,500']
      }
      // 3. WISHLIST INTENT
      else if (q.includes('wishlist') || q.includes('saved') || q.includes('favorite') || q.includes('like')) {
        const count = wishlist?.itemCount || 0
        responseText = `♥ Real-Time Wishlist: You have ${count} saved item(s) in your Wishlist!`
        responseChips = ['♥ View Wishlist', '🌟 Highest Rated']
      }
      // 4. SUPPORT INTENT
      else if (q.includes('contact') || q.includes('phone') || q.includes('email') || q.includes('support') || q.includes('address') || q.includes('help')) {
        responseText = "📞 Customer Support Info:\n• Toll-Free: +91 63009933175 (Mon-Sat, 9 AM - 8 PM)\n• Email: rithwikboda340@gmail.com\n• Office: K L Deemed to be University, Green Fields, Vaddeswaram, Guntur District, AP (522502)."
        responseChips = ['✉️ Contact Page', '📦 Check Orders']
      }
      // 5. CATEGORY SPECIFIC INTENT (Men, Women, Footwear, Accessories, Kids, Beauty, Home)
      else if (q.includes('footwear') || q.includes('shoe') || q.includes('sneaker') || q.includes('boot') || q.includes('heel') || q.includes('sandal')) {
        matchedProducts = liveProducts.filter((p) => p.category === 'Footwear' || /shoes|sneakers|sandals|heels|flats|boots|loafers/i.test(p.name)).slice(0, 4)
        responseText = `👟 Real-time Footwear Collection (${liveProducts.filter(p => p.category === 'Footwear').length}+ items): Here are top sneakers, boots & heels:`
        responseChips = ['⚡ Under ₹2,000', '🌟 Top Rated Footwear', '👗 Women Collection']
      }
      else if (q.includes('men') && !q.includes('women')) {
        matchedProducts = liveProducts.filter((p) => p.category === 'Men' && !/shoes|sneakers|sandals|boots|watch|sunglasses/i.test(p.name)).slice(0, 4)
        responseText = "👔 Real-time Men's Fashion Collection: Here are top shirts, jeans, jackets & hoodies:"
        responseChips = ['👟 Men Footwear', '⚡ Under ₹1,500', '🌟 Highest Rated']
      }
      else if (q.includes('women')) {
        matchedProducts = liveProducts.filter((p) => p.category === 'Women' && !/shoes|heels|flats|sandals|handbag|clutch/i.test(p.name)).slice(0, 4)
        responseText = "👗 Real-time Women's Collection: Here are top sarees, kurtas, dresses & tops:"
        responseChips = ['🎒 Handbags & Clutches', '👠 Heels & Sandals', '⚡ Under ₹2,000']
      }
      else if (q.includes('accessory') || q.includes('accessories') || q.includes('watch') || q.includes('bag') || q.includes('sunglasses')) {
        matchedProducts = liveProducts.filter((p) => p.category === 'Accessories' || /watch|sunglasses|handbag|bag|clutch|tote/i.test(p.name)).slice(0, 4)
        responseText = "🎒 Real-time Accessories Collection: Top watches, sunglasses & handbags:"
        responseChips = ['⌚ Watches', '👜 Handbags', '⚡ Under ₹1,500']
      }
      else if (q.includes('kids') || q.includes('boy') || q.includes('girl')) {
        matchedProducts = liveProducts.filter((p) => p.category === 'Kids' || /kids|boys|girls/i.test(p.name)).slice(0, 4)
        responseText = "👶 Real-time Kids Collection: Top apparel for boys and girls:"
        responseChips = ['👔 Men Collection', '👗 Women Collection']
      }
      else if (q.includes('beauty') || q.includes('makeup') || q.includes('lipstick') || q.includes('serum')) {
        matchedProducts = liveProducts.filter((p) => p.category === 'Beauty').slice(0, 4)
        responseText = "💄 Real-time Beauty Collection: Top skincare & makeup essentials:"
        responseChips = ['🌿 Hydrating Serum', '💄 Matt Lipsticks']
      }
      else if (q.includes('electronic') || q.includes('electronics') || q.includes('tv') || q.includes('ac') || q.includes('fridge') || q.includes('geyser') || q.includes('washing') || q.includes('appliance')) {
        matchedProducts = liveProducts.filter((p) => p.category === 'Electronics' || /tv|ac|refrigerator|geyser|washing|fan|microwave|purifier|vacuum/i.test(p.name)).slice(0, 4)
        responseText = "⚡ Real-time Electronics & Home Appliances: Top Smart TVs, ACs, Washing Machines & Kitchen Appliances:"
        responseChips = ['📺 Smart TVs', '❄️ Split ACs', '🧺 Washing Machines', '⚡ Under ₹10,000']
      }
      // 6. PRICE / BUDGET FILTER INTENT
      else if (q.includes('under') || q.includes('cheap') || q.includes('budget') || q.includes('price') || q.match(/\d+/)) {
        const numbers = q.match(/\d+/)
        const targetMax = numbers ? parseInt(numbers[0], 10) : 1500

        matchedProducts = liveProducts.filter((p) => p.price <= targetMax)
        if (matchedProducts.length === 0) {
          matchedProducts = [...liveProducts].sort((a, b) => a.price - b.price).slice(0, 4)
          responseText = `I couldn't find items under ${formatINR(targetMax)}, but here are our lowest priced products:`
        } else {
          matchedProducts = matchedProducts.slice(0, 4)
          responseText = `⚡ Real-time Products under ${formatINR(targetMax)} (${liveProducts.filter(p => p.price <= targetMax).length} items available):`
        }
        responseChips = ['👔 Men under ₹1.5k', '👗 Women under ₹1.5k', '👟 Shoes under ₹2k']
      }
      // 7. HIGH DISCOUNT / OFFERS INTENT
      else if (q.includes('discount') || q.includes('offer') || q.includes('sale') || q.includes('deal')) {
        matchedProducts = [...liveProducts].sort((a, b) => (b.discountPercent || 50) - (a.discountPercent || 50)).slice(0, 4)
        responseText = "🔥 Top Highest Discount Deals (Up to 62% OFF):"
        responseChips = ['⚡ Under ₹1,500', '🌟 Highest Rated']
      }
      // 8. RATING / BEST INTENT
      else if (q.includes('best') || q.includes('top') || q.includes('popular') || q.includes('rating') || q.includes('recommend')) {
        matchedProducts = [...liveProducts].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 4)
        responseText = "🌟 Highest Rated Products across all collections:"
        responseChips = ['👔 Men Collection', '👗 Women Collection', '👟 Footwear']
      }
      // 9. DIRECT SEARCH & BRAND MATCHING
      else {
        matchedProducts = liveProducts.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q)
        )

        if (matchedProducts.length > 0) {
          responseText = `🔍 Real-time matches for "${query}" (${matchedProducts.length} items found):`
          matchedProducts = matchedProducts.slice(0, 4)
        } else {
          matchedProducts = liveProducts.slice(0, 4)
          responseText = `I couldn't find an exact match for "${query}", but here are top trending products:`
        }
        responseChips = ['👟 Browse Footwear', '👔 Men Collection', '👗 Women Collection']
      }

      const aiResponse = {
        id: Date.now() + 1,
        sender: 'ai',
        text: responseText,
        products: matchedProducts.length > 0 ? matchedProducts : null,
        chips: responseChips,
      }

      setMessages((prev) => [...prev, aiResponse])
    }, 350)
  }

  const handleSelectSuggestion = (prod) => {
    setSuggestions([])
    setInput('')
    navigate(`/products/${prod.id}`)
    setIsOpen(false)
  }

  return (
    <>
      {/* Floating AI Agent Trigger Button */}
      <button
        type="button"
        className="ai-agent-trigger"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open Real-Time AI Shopping Agent"
      >
        <span className="ai-agent-pulse-dot"></span>
        <span>🤖 AI Assistant</span>
      </button>

      {/* Floating AI Agent Modal */}
      {isOpen && (
        <aside className="ai-agent-modal-3d">
          <header className="ai-modal-header">
            <div className="ai-modal-title">
              <span style={{ fontSize: '1.4rem' }}>🤖</span>
              <div>
                <div style={{ fontWeight: 900, fontSize: '1.05rem', color: '#ff3f6c', letterSpacing: '-0.02em' }}>
                  Paperly Real-Time AI Agent
                </div>
                <div style={{ fontSize: '0.74rem', opacity: 0.85, fontWeight: 600, color: '#475569' }}>
                  Live Catalog Telemetry & Fast Shopping
                </div>
              </div>
            </div>
            <button type="button" className="ai-modal-close" onClick={() => setIsOpen(false)}>
              ✕
            </button>
          </header>

          <div className="ai-modal-body">
            {messages.map((msg) => (
              <div key={msg.id} className={`ai-message-bubble ${msg.sender}`}>
                <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{msg.text}</p>

                {msg.chips && (
                  <div className="ai-prompt-chips">
                    {msg.chips.map((chip, idx) => (
                      <button key={idx} type="button" className="ai-chip" onClick={() => handleSend(chip)}>
                        {chip}
                      </button>
                    ))}
                  </div>
                )}

                {msg.products && (
                  <div className="ai-product-results-grid">
                    {msg.products.map((prod) => {
                      const inWish = wishlist?.isInWishlist(prod.id)
                      return (
                        <div key={prod.id} className="ai-product-recommendation-card">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="ai-product-img"
                            onClick={() => {
                              navigate(`/products/${prod.id}`)
                              setIsOpen(false)
                            }}
                          />
                          <div className="ai-product-info">
                            <div className="ai-product-brand">{prod.brand}</div>
                            <div
                              className="ai-product-title"
                              onClick={() => {
                                navigate(`/products/${prod.id}`)
                                setIsOpen(false)
                              }}
                            >
                              {prod.name}
                            </div>
                            <div className="ai-product-price-row">
                              <span className="ai-product-price">{formatINR(prod.price)}</span>
                              {prod.originalPrice && (
                                <span className="ai-product-orig">{formatINR(prod.originalPrice)}</span>
                              )}
                            </div>
                          </div>
                          
                          <div className="ai-card-actions">
                            <button
                              type="button"
                              className={`ai-wish-btn ${inWish ? 'active' : ''}`}
                              onClick={() => wishlist?.toggleWishlist(prod)}
                              title="Add to Wishlist"
                            >
                              {inWish ? '♥' : '♡'}
                            </button>
                            <button
                              type="button"
                              className="ai-add-btn"
                              onClick={() => cart?.addToCart(prod)}
                            >
                              + Cart
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            ))}
            <div ref={chatBottomRef} />
          </div>

          {/* Live Search Auto-Suggest Box */}
          {suggestions.length > 0 && (
            <div className="ai-autosuggest-box">
              <div className="suggest-header">⚡ Live Catalog Matches</div>
              {suggestions.map((p) => (
                <div key={p.id} className="suggest-item" onClick={() => handleSelectSuggestion(p)}>
                  <img src={p.image} alt={p.name} className="suggest-thumb" />
                  <div className="suggest-info">
                    <div className="suggest-name">{p.name}</div>
                    <div className="suggest-price">{formatINR(p.price)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <footer className="ai-modal-footer">
            <input
              type="text"
              className="ai-input"
              placeholder="Ask AI to find products, shoes under ₹1,500, orders..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <button type="button" className="ai-send-btn" onClick={() => handleSend()}>
              ➔
            </button>
          </footer>
        </aside>
      )}
    </>
  )
}
