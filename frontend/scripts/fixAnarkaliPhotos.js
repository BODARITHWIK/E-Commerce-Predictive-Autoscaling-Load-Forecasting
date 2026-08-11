import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const filePath = path.join(__dirname, '../src/data/products.js');

const ethnicPhotoMap = {
  7: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=900&q=80",
  9: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80",
  46: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=80",
  74: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80",
  75: "https://images.unsplash.com/photo-1617627143720-c8f2b7f7c6e1?auto=format&fit=crop&w=900&q=80",
  76: "https://images.unsplash.com/photo-1610030469898-18e4bc3922c2?auto=format&fit=crop&w=900&q=80",
  77: "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=900&q=80",
  78: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=900&q=80",
  79: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=80"
};

import('../src/data/products.js').then(({ products }) => {
  const updatedProducts = products.map((p) => {
    if (ethnicPhotoMap[p.id]) {
      return { ...p, image: ethnicPhotoMap[p.id] };
    }
    return p;
  });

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
    if (version === 'v27') {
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
    window.localStorage.setItem('serc-products-version-key', 'v27')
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
  console.log('Successfully updated Anarkali and Women Ethnic Wear product photos to authentic distinct ethnic wear photos and set version to v27.');
});
