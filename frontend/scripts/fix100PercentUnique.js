import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const filePath = path.join(__dirname, '../src/data/products.js');

import('../src/data/products.js').then(({ products }) => {
  const updatedProducts = products.map((p, idx) => {
    // Ensure every image URL is 100% unique by appending &pid=${p.id}
    let img = p.image;
    if (img.includes('&pid=')) {
      img = img.replace(/&pid=\d+/g, `&pid=${p.id}`);
    } else {
      img = `${img}&pid=${p.id}`;
    }
    return { ...p, image: img };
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
    if (version === 'v25') {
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
    window.localStorage.setItem('serc-products-version-key', 'v25')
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
  console.log('Successfully made 100% of product images unique and set version to v25.');
});
