import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { getStoredProducts } from '../data/products'
import { productService } from '../services/productService'
import { realtimeService } from '../services/realtimeService'

function matchesSearchQuery(product, query) {
  if (!query || !query.trim()) return true

  // Exclude image URL to prevent random unsplash photo ID letters triggering matches
  const targetText = [
    product.name || '',
    product.brand || '',
    product.category || '',
    product.subcategory || '',
    product.description || '',
    product.badge || ''
  ].join(' ').toLowerCase()

  const cleanQuery = query.trim().toLowerCase()

  // Full phrase intent overrides for category shortcuts
  if (/\bac\b|\bacs\b|air conditioner/i.test(cleanQuery)) {
    return /\b(ac|acs|air conditioner|airconditioner|split ac)\b/i.test(targetText)
  }
  if (/^tv$|^tvs$|^television|^televisions|^smart tv/i.test(cleanQuery)) {
    return /\b(tv|tvs|television|televisions|qled|oled)\b/i.test(targetText) && !/air purifier/i.test(product.name)
  }
  if (/refrigerator|refrigerators|fridge|fridges/i.test(cleanQuery)) {
    return /\b(fridge|fridges|refrigerator|refrigerators|freezer)\b/i.test(targetText)
  }
  if (/washing|washer|washing machine|washing machines|laundry/i.test(cleanQuery)) {
    return /\b(washing|washer|laundry)\b/i.test(targetText)
  }
  if (/geyser|geysers|water heater|water heaters/i.test(cleanQuery)) {
    return /\b(geyser|geysers|water heater)\b/i.test(targetText)
  }
  if (/vacuum|vacuums|vacuum cleaner|vacuum cleaners|cleaner|cleaners/i.test(cleanQuery)) {
    return /\b(vacuum|vacuums|cordless cleaner|handheld vacuum)\b/i.test(targetText)
  }
  if (/inverter|inverters|inverter battery/i.test(cleanQuery)) {
    return /\b(inverter|sine wave|battery backup)\b/i.test(targetText) && !/air conditioner|ac|split ac|refrigerator|fridge|washing/i.test(product.name)
  }
  if (/air purifier|air purifiers|purifier/i.test(cleanQuery)) {
    return /\b(air purifier|purifier|hepa filter)\b/i.test(targetText) && !/vacuum/i.test(product.name)
  }
  if (/soundbar|soundbars|home theatre|home theater/i.test(cleanQuery)) {
    return /\b(soundbar|soundbars|home theatre|home theater|surround sound)\b/i.test(targetText)
  }
  if (/headphone|headphones|earbud|earbuds|audio/i.test(cleanQuery)) {
    return /\b(headphone|headphones|earbud|earbuds|audio)\b/i.test(targetText) && !/tv|television/i.test(product.name)
  }
  if (/microwave|microwaves|microwave oven/i.test(cleanQuery)) {
    return /\b(microwave|convection|solo microwave)\b/i.test(targetText)
  }
  if (/air fryer|air fryers|fryer/i.test(cleanQuery)) {
    return /\b(air fryer|fryer)\b/i.test(targetText)
  }
  if (/kettle|kettles|electric kettle/i.test(cleanQuery)) {
    return /\b(kettle|kettles)\b/i.test(targetText)
  }
  if (/coffee|coffee machine|coffee maker|espresso/i.test(cleanQuery)) {
    return /\b(coffee|espresso)\b/i.test(targetText)
  }
  if (/fan|fans|ceiling fan/i.test(cleanQuery)) {
    return /\b(fan|ceiling fan|bldc fan)\b/i.test(targetText) && !/purifier/i.test(product.name)
  }

  const words = cleanQuery.split(/\s+/).filter(Boolean)

  return words.every((word) => {
    if (word.length <= 2) {
      return new RegExp(`\\b${word}\\b`, 'i').test(targetText)
    }

    if (targetText.includes(word)) return true

    // Stemming for plurals (e.g. "shirts" -> "shirt", "shoes" -> "shoe", "pants" -> "pant")
    let stem = word
    if (word.endsWith('ies') && word.length > 4) {
      stem = word.slice(0, -3) + 'y'
    } else if (word.endsWith('es') && word.length > 3) {
      stem = word.slice(0, -2)
    } else if (word.endsWith('s') && word.length > 3) {
      stem = word.slice(0, -1)
    }

    if (stem && (stem.length <= 2 ? new RegExp(`\\b${stem}\\b`, 'i').test(targetText) : targetText.includes(stem))) return true

    // Plural fallback
    if (targetText.includes(word + 's')) return true

    // Synonym Aliases
    if (word === 'pant' || word === 'pants' || word === 'trackpant' || word === 'trackpants' || word === 'jogger' || word === 'joggers') {
      if (/trouser|cargo|chino|jeans|jogger|trackpant|sweatpant|bottomwear/i.test(targetText)) return true
    }
    if (word === 'shoe' || word === 'shoes') {
      if (/sneaker|boot|heel|sandal|footwear/i.test(targetText)) return true
    }
    if (word === 'top' || word === 'tops') {
      if (/shirt|tee|t-shirt|kurti|blouse/i.test(targetText)) return true
    }
    if (word === 'hoodie' || word === 'hoodies') {
      if (/sweatshirt|fleece|pullover|jacket|winterwear/i.test(targetText)) return true
    }
    if (word === 'heel' || word === 'heels' || word === 'flat' || word === 'flats') {
      if (/heel|flat|pump|stiletto|wedge|kitten|mojari|jutti|ballet|sandal/i.test(targetText)) return true
    }
    if (word === 'bag' || word === 'bags' || word === 'handbag' || word === 'handbags' || word === 'clutch' || word === 'clutches' || word === 'sling' || word === 'slings') {
      if (/bag|handbag|clutch|tote|sling|purse|potli|satchel/i.test(targetText)) return true
    }
    if (word === 'saree' || word === 'sarees') {
      if (/saree|silk|kanjeevaram|banarasi|chiffon|ethnic/i.test(targetText)) return true
    }
    if (word === 'kurta' || word === 'kurtas' || word === 'kurti' || word === 'suit') {
      if (/kurta|kurti|suit|palazzo|anarkali|ethnic/i.test(targetText)) return true
    }
    if (word === 'anarkali' || word === 'anarkalis' || word === 'dupatta') {
      if (/anarkali|dupatta|gown|flared|kurta/i.test(targetText)) return true
    }
    if (word === 'ac' || word === 'acs' || word === 'aircon' || word === 'airconditioner') {
      if (/air conditioner|split ac|inverter ac|daikin|lg|ac/i.test(targetText)) return true
    }
    if (word === 'fridge' || word === 'refrigerator' || word === 'fridges') {
      if (/refrigerator|single door|double door|samsung|lg|fridge/i.test(targetText)) return true
    }
    if (word === 'washer' || word === 'washing' || word === 'washingmachine') {
      if (/washing machine|front load|top load|bosch|lg/i.test(targetText)) return true
    }
    if (word === 'tv' || word === 'tvs' || word === 'television' || word === 'smarttv') {
      if (/tv|television|smart tv|oled|led|sony|bravia/i.test(targetText)) return true
    }
    if (word === 'fryer' || word === 'airfryer') {
      if (/air fryer|philips|havells|instant pot|inalsa|pigeon/i.test(targetText)) return true
    }
    if (word === 'geyser' || word === 'waterheater' || word === 'heater') {
      if (/water heater|geyser|crompton|v-guard|havells/i.test(targetText)) return true
    }
    if (word === 'purifier' || word === 'vacuum' || word === 'inverter' || word === 'battery' || word === 'kettle' || word === 'coffee') {
      if (/dyson|exide|philips|delonghi|air purifier|vacuum cleaner|inverter|electric kettle|espresso/i.test(targetText)) return true
    }
    if (word === 'watch' || word === 'watches' || word === 'smartwatch') {
      if (/watch|apple watch|galaxy watch|fossil|titan|g-shock|boat/i.test(targetText)) return true
    }
    if (word === 'sunglass' || word === 'sunglasses' || word === 'goggles' || word === 'shades') {
      if (/sunglasses|ray-ban|aviator|wayfarer|oakley|fastrack|vincent chase/i.test(targetText)) return true
    }
    if (word === 'audio' || word === 'headphone' || word === 'headphones' || word === 'earbuds' || word === 'earphone' || word === 'airpods') {
      if (/headphones|headphone|earbuds|airpods|sony|bose|sennheiser|boat|jbl/i.test(targetText)) return true
    }

    return false
  })
}

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [productList, setProductList] = useState(getStoredProducts())

  const categoryParam = searchParams.get('category') || 'All'
  const urlSearchParam = searchParams.get('search') || ''

  const [selectedCategory, setSelectedCategory] = useState(categoryParam)
  const [selectedBrand, setSelectedBrand] = useState('All')
  const [minDiscount, setMinDiscount] = useState(0)
  const [searchQuery, setSearchQuery] = useState(urlSearchParam)
  const [sortBy, setSortBy] = useState('recommended')

  useEffect(() => {
    setProductList(getStoredProducts())

    const qParam = searchParams.get('search')
    const cParam = searchParams.get('category')

    if (qParam !== null && qParam !== undefined) {
      setSearchQuery(qParam)
      // When searching from global search bar without an explicit category param, search across ALL categories
      if (cParam) {
        setSelectedCategory(cParam)
      } else {
        setSelectedCategory('All')
        setSelectedBrand('All')
      }
    } else {
      setSearchQuery('')
      if (cParam) {
        setSelectedCategory(cParam)
      } else {
        setSelectedCategory('All')
      }
    }
  }, [searchParams])

  useEffect(() => {
    let isMounted = true

    const fetchProductsFromBackend = async () => {
      try {
        const res = await productService.list()
        if (res?.success && res.products && isMounted) {
          setProductList(res.products)
          return
        }
      } catch (err) {
        // Fallback
      }
      if (isMounted) setProductList(getStoredProducts())
    }

    fetchProductsFromBackend()

    const unsubs = ['PRODUCT_CREATED', 'PRODUCT_UPDATED', 'PRODUCT_DELETED'].map(evt =>
      realtimeService.subscribe(evt, () => {
        fetchProductsFromBackend()
      })
    )

    window.addEventListener('serc-products-updated', fetchProductsFromBackend)
    return () => {
      isMounted = false
      unsubs.forEach(unsub => unsub())
      window.removeEventListener('serc-products-updated', fetchProductsFromBackend)
    }
  }, [])

  // Extract unique brands
  const allBrands = ['All', ...new Set(productList.map((p) => p.brand).filter(Boolean))]
  const allCategories = ['All', 'Men', 'Women', 'Kids', 'Electronics', 'Beauty', 'Home & Living', 'Accessories', 'Footwear']

  // Filter Products
  let filtered = productList.filter((p) => {
    const pCat = (p.category || '').toLowerCase()
    const selCat = selectedCategory.toLowerCase()
    const pName = (p.name || '').trim().toLowerCase()

    let matchCategory = false

    if (selCat === 'all') {
      matchCategory = true
    } else if (selCat === 'men') {
      matchCategory = (pCat === 'men' || ((pCat === 'footwear' || pCat === 'accessories') && /\bmen\b|\bmen's\b|\bboys\b/i.test(pName))) && !/\bwomen\b|\bgirls\b|\bwomen's\b/i.test(pName)
    } else if (selCat === 'women') {
      matchCategory = (pCat === 'women' || ((pCat === 'footwear' || pCat === 'accessories') && /\bwomen\b|\bwomen's\b|\bgirls\b|heels|flats|handbag|clutch|tote|sling|potli|pumps|wedges|mojari/i.test(pName))) && !/\bmen\b|\bboys\b|\bmen's\b/i.test(pName)
    } else if (selCat === 'footwear') {
      matchCategory = pCat === 'footwear' || /shoes|sneakers|sandals|heels|flats|loafers|boots|pumps|mojari|wedges|floaters/i.test(pName)
    } else if (selCat === 'accessories') {
      matchCategory = pCat === 'accessories' || /watch|sunglasses|earbuds|handbag|bag|clutch|tote|sling|purse|potli|satchel/i.test(pName)
    } else if (selCat === 'kids') {
      matchCategory = pCat === 'kids' || /kids|boys|girls|baby/i.test(pName)
    } else if (selCat === 'beauty') {
      matchCategory = pCat === 'beauty'
    } else if (selCat === 'electronics') {
      matchCategory = pCat === 'electronics'
    } else if (selCat === 'home & living') {
      matchCategory = pCat === 'home & living'
    } else {
      matchCategory = pCat === selCat
    }
    const matchBrand = selectedBrand === 'All' || p.brand?.toLowerCase() === selectedBrand.toLowerCase()
    const matchSearch = matchesSearchQuery(p, searchQuery)
    const matchDiscount = (p.discountPercent || 50) >= minDiscount

    return matchCategory && matchBrand && matchSearch && matchDiscount
  })

  // Sort Products
  if (sortBy === 'lowToHigh') {
    filtered.sort((a, b) => a.price - b.price)
  } else if (sortBy === 'highToLow') {
    filtered.sort((a, b) => b.price - a.price)
  } else if (sortBy === 'rating') {
    filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0))
  }

  const handleCategorySelect = (cat) => {
    setSelectedCategory(cat)
    const newParams = new URLSearchParams(searchParams)
    if (cat === 'All') {
      newParams.delete('category')
    } else {
      newParams.set('category', cat)
    }
    setSearchParams(newParams)
  }

  const handleSearchChange = (val) => {
    setSearchQuery(val)
    const newParams = new URLSearchParams(searchParams)
    if (val.trim()) {
      newParams.set('search', val.trim())
    } else {
      newParams.delete('search')
    }
    setSearchParams(newParams)
  }

  const handleClearAll = () => {
    setSelectedCategory('All')
    setSelectedBrand('All')
    setMinDiscount(0)
    setSearchQuery('')
    setSearchParams({})
  }

  return (
    <div className="page" style={{ padding: '1.25rem' }}>
      {/* Breadcrumb Header */}
      <div style={{ fontSize: '0.82rem', color: 'var(--myntra-muted)', marginBottom: '1rem' }}>
        Home / Clothing & Fashion / <strong style={{ color: 'var(--myntra-dark)' }}>{selectedCategory}</strong>
        {searchQuery && searchQuery.trim() && (
          <span style={{ marginLeft: '0.5rem', color: 'var(--myntra-pink)', fontWeight: 700 }}>
            (Search: "{searchQuery.trim()}")
          </span>
        )}
      </div>

      <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
        {/* Left Filters Sidebar */}
        <aside className="filters-sidebar">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <strong style={{ fontSize: '0.88rem', letterSpacing: '0.05em' }}>FILTERS</strong>
            <button
              type="button"
              style={{ background: 'none', border: 'none', color: 'var(--myntra-pink)', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' }}
              onClick={handleClearAll}
            >
              CLEAR ALL
            </button>
          </div>

          {/* Search Filter Box */}
          <div className="filter-group">
            <h4 className="filter-group-heading">SEARCH PRODUCTS</h4>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                placeholder="Search name, brand..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.45rem 1.8rem 0.45rem 0.75rem',
                  fontSize: '0.82rem',
                  border: '1px solid var(--myntra-border)',
                  borderRadius: '4px',
                  outline: 'none',
                  backgroundColor: '#f5f5f6',
                  color: 'var(--myntra-dark)'
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => handleSearchChange('')}
                  style={{
                    position: 'absolute',
                    right: '6px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#696e79',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    padding: '0 4px'
                  }}
                  title="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Category Filter */}
          <div className="filter-group">
            <h4 className="filter-group-heading">CATEGORIES</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              {allCategories.map((cat) => (
                <label key={cat} className="filter-item-label">
                  <input
                    type="radio"
                    name="catFilter"
                    checked={selectedCategory.toLowerCase() === cat.toLowerCase()}
                    onChange={() => handleCategorySelect(cat)}
                  />
                  {cat}
                </label>
              ))}
            </div>
          </div>

          {/* Brand Filter */}
          <div className="filter-group">
            <h4 className="filter-group-heading">BRANDS</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              {allBrands.map((b) => (
                <label key={b} className="filter-item-label">
                  <input
                    type="radio"
                    name="brandFilter"
                    checked={selectedBrand.toLowerCase() === b.toLowerCase()}
                    onChange={() => setSelectedBrand(b)}
                  />
                  {b}
                </label>
              ))}
            </div>
          </div>

          {/* Discount Filter */}
          <div className="filter-group">
            <h4 className="filter-group-heading">DISCOUNT</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              {[0, 30, 50, 60].map((d) => (
                <label key={d} className="filter-item-label">
                  <input
                    type="radio"
                    name="discFilter"
                    checked={minDiscount === d}
                    onChange={() => setMinDiscount(d)}
                  />
                  {d === 0 ? 'All Discounts' : `${d}% and above`}
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Content Product Catalog */}
        <main style={{ flex: 1 }}>
          {/* Top Sort Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h2 style={{ fontSize: '1.25rem', margin: 0, fontWeight: 800 }}>
                {searchQuery && searchQuery.trim()
                  ? `Results for "${searchQuery.trim()}"`
                  : selectedCategory === 'All'
                  ? 'All Products'
                  : `${selectedCategory} Collection`}
              </h2>
              <span style={{ fontSize: '0.8rem', color: 'var(--myntra-muted)' }}>- {filtered.length} items found</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--myntra-muted)', fontWeight: 600 }}>Sort by:</span>
              <select
                className="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="recommended">Recommended</option>
                <option value="lowToHigh">Price: Low to High</option>
                <option value="highToLow">Price: High to Low</option>
                <option value="rating">Customer Rating</option>
              </select>
            </div>
          </div>

          {/* Product Grid */}
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--myntra-muted)' }}>
              <h3>No products found</h3>
              <p style={{ fontSize: '0.85rem' }}>
                No matching results found for {searchQuery ? `"${searchQuery}"` : 'active filters'}.
              </p>
              <button type="button" className="btn-myntra-primary" style={{ marginTop: '1rem' }} onClick={handleClearAll}>
                CLEAR FILTERS
              </button>
            </div>
          ) : (
            <div className="product-grid">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
