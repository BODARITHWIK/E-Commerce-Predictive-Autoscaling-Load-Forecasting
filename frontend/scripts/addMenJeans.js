import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const filePath = path.join(__dirname, '../src/data/products.js');

const newMenJeans = [
  {
    id: 119,
    brand: "Shopora",
    name: "Men Tapered Fit Dark Wash Stretchable Denim Jeans",
    category: "Men",
    price: 1699,
    originalPrice: 3499,
    discountPercent: 51,
    rating: 4.6,
    ratingCount: "3.5k",
    sizes: ["30", "32", "34", "36", "38"],
    image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80",
    description: "Deep indigo dark wash tapered stretchable denim jeans by Shopora with 5 pockets and zip fly.",
    inStock: true,
    badge: "BESTSELLER"
  },
  {
    id: 120,
    brand: "Trendora",
    name: "Men Relaxed Fit Wide Leg Vintage Blue Denim Jeans",
    category: "Men",
    price: 1899,
    originalPrice: 3999,
    discountPercent: 52,
    rating: 4.7,
    ratingCount: "4.1k",
    sizes: ["30", "32", "34", "36"],
    image: "https://images.unsplash.com/photo-1517445312882-bc9910d016b7?auto=format&fit=crop&w=900&q=80",
    description: "90s aesthetic streetwear wide leg relaxed fit jeans by Trendora in faded vintage wash.",
    inStock: true,
    badge: "TRENDING"
  },
  {
    id: 121,
    brand: "UrbanCart",
    name: "Men Jet Black Super Skinny Stretchable Denim Jeans",
    category: "Men",
    price: 1599,
    originalPrice: 3299,
    discountPercent: 51,
    rating: 4.5,
    ratingCount: "2.8k",
    sizes: ["28", "30", "32", "34", "36"],
    image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80",
    description: "Sleek pitch black high-stretch skinny jeans by UrbanCart, non-fading denim fabric.",
    inStock: true,
    badge: "MUST HAVE"
  },
  {
    id: 122,
    brand: "BuyNest",
    name: "Men Bootcut Flare Fit Retro Faded Denim Jeans",
    category: "Men",
    price: 1799,
    originalPrice: 3699,
    discountPercent: 51,
    rating: 4.4,
    ratingCount: "1.9k",
    sizes: ["30", "32", "34", "36"],
    image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80",
    description: "Classic Western bootcut jeans with subtle whiskering and knee abrasion details.",
    inStock: true,
    badge: "RETRO STYLE"
  },
  {
    id: 123,
    brand: "Velora",
    name: "Men Heavyweight Selvedge Raw Denim Straight Fit Jeans",
    category: "Men",
    price: 2299,
    originalPrice: 4999,
    discountPercent: 54,
    rating: 4.8,
    ratingCount: "3.2k",
    sizes: ["30", "32", "34", "36", "38"],
    image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80",
    description: "Premium 14oz selvedge raw unwashed indigo jeans by Velora with red line selvedge cuff.",
    inStock: true,
    badge: "PREMIUM SELVEDGE"
  },
  {
    id: 124,
    brand: "NovaMart",
    name: "Men Acid Wash Heavily Distressed Biker Denim Jeans",
    category: "Men",
    price: 1999,
    originalPrice: 4299,
    discountPercent: 53,
    rating: 4.6,
    ratingCount: "2.4k",
    sizes: ["30", "32", "34", "36"],
    image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80",
    description: "Edgy acid wash gray biker denim jeans featuring ribbed knee panels and ripped details.",
    inStock: true,
    badge: "STREETWEAR"
  },
  {
    id: 125,
    brand: "Shopora",
    name: "Men Light Ice Blue Wash Slim Fit Stretch Denim Jeans",
    category: "Men",
    price: 1399,
    originalPrice: 2899,
    discountPercent: 51,
    rating: 4.5,
    ratingCount: "3.7k",
    sizes: ["28", "30", "32", "34", "36"],
    image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80",
    description: "Summer ice blue light wash stretchable jeans by Shopora with clean hem.",
    inStock: true,
    badge: "SUMMER ESSENTIAL"
  }
];

import('../src/data/products.js').then(({ products }) => {
  const existingIds = new Set(products.map(p => p.id));
  const filteredNew = newMenJeans.filter(p => !existingIds.has(p.id));
  const updatedProducts = [...products, ...filteredNew];

  const fileContent = `const photo = (id) => \`https://images.unsplash/\${id}?auto=format&fit=crop&w=900&q=80\`

export const categoryFallbacks = {
  Men: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=900&q=80',
  Women: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80',
  Kids: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=80',
  Beauty: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80',
  "Home & Living": 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80',
  Accessories: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
  Footwear: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80'
}

export function getCategoryFallbackImage(category) {
  return categoryFallbacks[category] || categoryFallbacks.Men
}

export const categoryOrder = [
  'Men',
  'Women',
  'Kids',
  'Beauty',
  'Home & Living',
  'Accessories',
  'Footwear'
]

export const EXTENDED_SIZES = [
  "XS", "S", "M", "L", "XL", "2XL", "3XL"
]

export const products = ${JSON.stringify(updatedProducts, null, 2)}

export function getStoredProducts() {
  try {
    const version = window.localStorage.getItem('serc-products-version-key')
    if (version === 'v23') {
      const stored = window.localStorage.getItem('serc-admin-products')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed) && parsed.length >= products.length) {
          return parsed
        }
      }
    }
  } catch (err) {
    console.error('Failed loading stored products:', err)
  }
  try {
    window.localStorage.removeItem('serc-admin-products')
    window.localStorage.setItem('serc-admin-products', JSON.stringify(products))
    window.localStorage.setItem('serc-products-version-key', 'v23')
  } catch (e) {
    // ignore
  }
  return products
}

export function getProductById(id) {
  const current = getStoredProducts()
  return current.find((p) => String(p.id) === String(id)) || null
}

export function getRecommendedProducts(currentId, limit = 5) {
  const current = getStoredProducts()
  const active = current.find((p) => String(p.id) === String(currentId))
  const filtered = current.filter((p) => String(p.id) !== String(currentId))

  if (!active) return filtered.slice(0, limit)

  // Prioritize same category & brand
  const matchedCategory = filtered.filter((p) => p.category === active.category)
  const remaining = filtered.filter((p) => p.category !== active.category)

  return [...matchedCategory, ...remaining].slice(0, limit)
}
`;

  fs.writeFileSync(filePath, fileContent, 'utf8');
  console.log('Successfully added 7 new Men Jeans products and set version to v23.');
});
