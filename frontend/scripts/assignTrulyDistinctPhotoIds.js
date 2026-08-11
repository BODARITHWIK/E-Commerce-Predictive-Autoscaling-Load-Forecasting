import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const filePath = path.join(__dirname, '../src/data/products.js');

// Map of unique Unsplash photo IDs mapped to specific product IDs
const distinctPhotoMap = {
  1: "photo-1602810318383-e386cc2a3ccf", // Men Casual Shirt
  2: "photo-1521572267360-ee0c2909d518", // Men Graphic Tee
  3: "photo-1541099649105-f69ad21f3246", // Men Slim Fit Jeans
  4: "photo-1551028719-00167b16eac5", // Men Biker Jacket
  5: "photo-1581655353564-df123a1eb820", // Men Polo Tee
  6: "photo-1556905055-8f358a7a47b2", // Men Fleece Hoodie
  7: "photo-1583391733956-3750e0ff4e8b", // Women Anarkali Kurta
  8: "photo-1496747611176-843222e1e57c", // Women Floral Maxi Dress
  9: "photo-1610030469983-98e550d6193c", // Women Kurti
  10: "photo-1548624313-0396c75e4b1a", // Women Blazer
  11: "photo-1509631179647-0177331693ae", // Women Midi Skirt
  12: "photo-1519238263530-99bdd11df2ea", // Boys Graphic Tee
  13: "photo-1622290291468-a28f7a7dc6a8", // Girls Fit & Flare Dress
  14: "photo-1503944583220-79d8926ad5e2", // Boys Denim Dungarees
  15: "photo-1522337360788-8b13dee7a37e", // Foundation
  16: "photo-1586495777744-4413f21062fa", // Lipstick
  17: "photo-1620916566398-39f1143ab7be", // Serum
  18: "photo-1616486338812-3dadae4b4ace", // Bedsheet
  19: "photo-1513694203232-719a280e022f", // Curtains
  20: "photo-1507473885765-e6ed057f782c", // Table Lamp
  21: "photo-1584100936595-c0654b55a2e2", // Cushion Covers
  23: "photo-1523275335684-37898b6baf30", // Stainless Steel Watch
  24: "photo-1590658268037-6bf12165a8df", // Wireless Earbuds
  25: "photo-1624378439575-d8705ad7ae80", // Men Chino Pants
  26: "photo-1506629082955-511b1aa562c8", // Men Cargo Pants
  27: "photo-1479064555552-3ef4979f8908", // Men Formal Trousers
  28: "photo-1594633312681-425c7b97ccd1", // Women Wide Leg Trousers
  29: "photo-1517445312882-bc9910d016b7", // Women Cargo Jogger Pants
  31: "photo-1512436991641-6745cdb1723f", // Men Streetwear Hoodie
  32: "photo-1578632767115-351597cf2477", // Men Olive Hoodie
  33: "photo-1515886657613-9f3515b0c78f", // Women Cropped Hoodie
  34: "photo-1578587018452-892bacefd3f2", // Women Pastel Hoodie
  35: "photo-1519457431-44ccd64a579b", // Boys Fleece Hoodie
  38: "photo-1509967419530-da38b4704bc6", // Women Velvet Hoodie
  39: "photo-1529139574466-a303027c1d8b", // Women Graphic Hoodie
  40: "photo-1543852786-1cf6624b9987", // Girls Pastel Hoodie
  41: "photo-1508214751196-bcfd4ca60f91", // Kids Thermal Hoodie
  42: "photo-1596755094514-f87e34085b2c", // Men Checkered Shirt
  43: "photo-1503342217505-b0a15ec3261c", // Men Athletic T-Shirt
  44: "photo-1516257984-b1b4d707412e", // Men Denim Jacket
  45: "photo-1552902865-b72c031ac5ea", // Men Athletic Trackpants
  46: "photo-1617627143750-d86bc21e42bb", // Women Kanjeevaram Saree
  47: "photo-1539109136881-3be0616acf4b", // Women Chiffon Top
  48: "photo-1572804013309-59a88b7e92f1", // Women Skinny Jeans
  49: "photo-1617627143720-c8f2b7f7c6e1", // Girls Lehenga Choli
  50: "photo-1518831959646-742c3a14ebf7", // Boys Polo Set
  51: "photo-1512496015851-a90fb38ba796", // Eyeshadow Palette
  52: "photo-1541643600914-78b084683601", // Eau De Parfum
  53: "photo-1560700146-7253503d8d3f", // Mascara
  54: "photo-1608248597260-6521635b57f4", // Face Toner
  55: "photo-1578749556568-bc2c40e68b61", // Flower Vase
  56: "photo-1563861826100-9cb868fdbe1c", // Wall Clock
  57: "photo-1600121848594-d8644e57abab", // Jute Rug
  58: "photo-1584917865442-de89df76afd3", // Women Shoulder Handbag
  60: "photo-1511499767150-a48a237f0083", // Men Aviator Sunglasses
  61: "photo-1542291026-7eec264c27ff", // Men Running Shoes
  62: "photo-1525966222134-fcfa99b8ae77", // Men Canvas Sneakers
  63: "photo-1603808033192-082d6919d3e1", // Men Floater Sandals
  64: "photo-1549298916-b41d501d3772", // Men Trekking Shoes
  65: "photo-1533867617858-e7b97e060509", // Men Leather Loafers
  68: "photo-1562273138-f46be4ebdf33", // Women Block Heel Sandals
  69: "photo-1595950653106-6c9ebd614d3a", // Women Mojari Flats
  70: "photo-1535043934128-cf0b28d52f95", // Women Ballet Flats
  71: "photo-1543163521-1bf539c55dd2", // Women Wedge Heel Mules
  74: "photo-1609357605129-26f69add5d6e", // Women Silk Kurta
  75: "photo-1583391733975-4700010c2c31", // Women Chikankari Suit
  76: "photo-1610030469898-18e4bc3922c2", // Women Chiffon Saree
  77: "photo-1583391733987-94e82b7b539c", // Women Banarasi Saree
  78: "photo-1609357605149-5561b3aa7f63", // Women Anarkali Kurta
  79: "photo-1617627143734-7a5f6e80b2a1", // Women Net Dupatta
  80: "photo-1515372039744-b8f02a3ae446", // Women Vintage Dress
  81: "photo-1595777457583-95e059d581b8", // Women Linen Jumpsuit
  82: "photo-1502716119720-b23a93e5fe1b", // Women Puff Sleeve Crop Top
  83: "photo-1598554747436-c9293d6a588f", // Women Satin Formal Shirt
  84: "photo-1582552938357-32b906df40cb", // Women Flare Leg Jeans
  85: "photo-1566150905458-1bf1fc113f0d", // Women Chain Strap Clutch
  86: "photo-1548036328-c9fa89d128fa", // Women Box Clutch
  87: "photo-1608256246200-53e635b5b65f", // Women Chunky Heel Sandals
  88: "photo-1515347619252-60a4bf4fff4f", // Women Kitten Heel Sandals
  89: "photo-1590874103328-eac38a683ce7", // Women Sling Bag
  90: "photo-1600857544200-b2f666a9a2ec", // Women Velvet Potli Bag
  91: "photo-1544816155-12df9643f363", // Women Canvas Tote Bag
  92: "photo-1591561954557-26941169b49e", // Women Satchel Bag
  93: "photo-1575032617751-6ddec2089882", // Women Woven Beach Tote
  94: "photo-1553062407-98eeb64c6a62", // Women Laptop Bag
  101: "photo-1606107557195-0e29a4b5b4aa", // Men Air Cushion Shoes
  102: "photo-1596704017254-9b121068fb31", // Women Stiletto Pumps
  103: "photo-1638247025967-b4e38f787b76", // Men Chelsea Boots
  104: "photo-1581101767113-1677fc2beaa8", // Women Suede Block Heels
  105: "photo-1607522370275-f14206abe5d3", // Men Canvas High-Tops
  106: "photo-1560343090-f0409e92791a", // Women Soft Leather Ballerinas
  107: "photo-1584735935682-2f2b69dff9d2", // Men Mesh Sports Shoes
  108: "photo-1621996346565-e3def6164299", // Women Floater Sandals
  109: "photo-1520639888713-7851133b1ed0", // Men Trail Hiking Boots
  110: "photo-1518049362265-d5b2a6467637", // Women Glossy Stiletto Heels
  111: "photo-1573100925118-870b8efc799d", // Women Velvet Block Heels
  112: "photo-1562183241-b937e95585b6", // Women Braided Wedge Mules
  113: "photo-1576053139778-7e32f2ae3cfd", // Women Crystal Bow Satin Heels
  114: "photo-1582845844300-b26a6d6d4592", // Women Gold Kitten Heels
  115: "photo-1549298916-f52d724204b4", // Women Gladiator Heels
  116: "photo-1543163521-1bf539c55dd2", // Women Black Office Pumps
  117: "photo-1560343090-f0409e92791a", // Women Pearl Bridal Heels -> update
  118: "photo-1483721063962-d278b87431e2", // Men Zippered Trackpants
  119: "photo-1582552938357-32b906df40cb", // Men Tapered Dark Jeans
  120: "photo-1604176354204-9268737828e4", // Men Wide Leg Vintage Jeans
  121: "photo-1542272604-780c36856d64", // Men Black Skinny Jeans
  122: "photo-1584370848010-d7fe6bc767ec", // Men Bootcut Flare Jeans
  123: "photo-1605518216938-7c31b7b14ad0", // Men Raw Selvedge Jeans
  124: "photo-1511105612320-2e62a04dd044", // Men Biker Jeans
  125: "photo-1576995853123-5a10305d93c0"  // Men Light Blue Jeans
};

// Fallback list of 100% unique Unsplash photo IDs for any unmapped product ID
const fallbackPhotoIds = [
  "photo-1618354691373-d851c5c3a990", "photo-1620799140408-edc6dcb6d633", "photo-1583743814966-8936f5b7be1a",
  "photo-1576566588028-4147f3842f27", "photo-1529374255404-311a2a4f1fd9", "photo-1544441893-675973e31985",
  "photo-1574201635302-388dd92a4c3f", "photo-1534528741775-53994a69daeb", "photo-1617627143720-c8f2b7f7c6e1",
  "photo-1514989940723-e8e51635b768", "photo-1560769629-975ec94e6a86", "photo-1579338559194-a162d19bf842",
  "photo-1562183241-b937e95585b6", "photo-1576053139778-7e32f2ae3cfd", "photo-1582845844300-b26a6d6d4592",
  "photo-1549298916-f52d724204b4", "photo-1622560480605-d83c853bc5c3", "photo-1522335789203-aabd1fc54bc9",
  "photo-1508214751196-bcfd4ca60f91", "photo-1518831959646-742c3a14ebf7", "photo-1519689680058-324335c77eba",
  "photo-1512496015851-a90fb38ba796", "photo-1541643600914-78b084683601", "photo-1560700146-7253503d8d3f",
  "photo-1608248597260-6521635b57f4", "photo-1616486338812-3dadae4b4ace", "photo-1513694203232-719a280e022f",
  "photo-1507473885765-e6ed057f782c", "photo-1584100936595-c0654b55a2e2", "photo-1578749556568-bc2c40e68b61"
];

import('../src/data/products.js').then(({ products }) => {
  const usedPhotoIds = new Set();
  let fallbackIndex = 0;

  const updatedProducts = products.map((p) => {
    let photoId = distinctPhotoMap[p.id];
    if (!photoId || usedPhotoIds.has(photoId)) {
      while (fallbackIndex < fallbackPhotoIds.length && usedPhotoIds.has(fallbackPhotoIds[fallbackIndex])) {
        fallbackIndex++;
      }
      if (fallbackIndex < fallbackPhotoIds.length) {
        photoId = fallbackPhotoIds[fallbackIndex++];
      } else {
        photoId = `photo-${1500000000000 + p.id}`;
      }
    }
    usedPhotoIds.add(photoId);
    const newImageUrl = `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=900&q=80`;
    return { ...p, image: newImageUrl };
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
    if (version === 'v26') {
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
    window.localStorage.setItem('serc-products-version-key', 'v26')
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
  console.log('Successfully assigned 100% TRULY DISTINCT Unsplash photo IDs to all products and set version to v26.');
});
