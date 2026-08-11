const photo = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`

export const categoryFallbacks = {
  Men: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=900&q=80',
  Women: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80',
  Kids: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=80',
  Electronics: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=900&q=80',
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
  'Electronics',
  'Beauty',
  'Home & Living',
  'Accessories',
  'Footwear'
]

export const SHIRT_SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL"]
export const JEANS_SIZES = ["28", "30", "32", "34", "36", "38", "40"]
export const EXTENDED_SIZES = SHIRT_SIZES

export function getSizePriceDelta(size) {
  if (!size) return 0
  const sz = String(size).trim().toUpperCase()

  // TV Screen Sizes (inch / ")
  if (sz.includes('43') || sz === '43"' || sz === '43 INCH') return -4000
  if (sz.includes('55') || sz === '55"' || sz === '55 INCH') return 0
  if (sz.includes('65') || sz === '65"' || sz === '65 INCH') return 12000
  if (sz.includes('75') || sz === '75"' || sz === '75 INCH') return 25000

  // AC Tonnage (Ton)
  if (sz.includes('1.0') || sz.includes('1 TON')) return -4500
  if (sz.includes('1.5') || sz.includes('1.5 TON')) return 0
  if (sz.includes('2.0') || sz.includes('2 TON')) return 8000

  // Litres (Refrigerators, Air Fryers, Geysers - L / Litre)
  if (sz.includes('190L') || sz.includes('3.5L') || sz === '10L') return -3500
  if (sz.includes('250L') || sz.includes('4.5L') || sz === '15L') return 0
  if (sz.includes('350L') || sz.includes('6.0L') || sz === '25L') return 9000

  // Washing Machine Weight (Kg)
  if (sz.includes('6.5') || sz.includes('6.5KG')) return -2500
  if (sz.includes('7.5') || sz.includes('7.5KG')) return 0
  if (sz.includes('8.5') || sz.includes('8.5KG')) return 5000

  // Beauty & Skincare Volume/Weight (ml, g, pack)
  if (sz.includes('30ML') || sz.includes('3.5G') || sz.includes('10ML') || sz.includes('15G') || sz.includes('5ML')) return 0
  if (sz.includes('50ML') || sz.includes('50G')) return 250
  if (sz.includes('100ML') || sz.includes('120ML') || sz.includes('200ML') || sz.includes('4X5ML')) return 500

  // Apparel & Denim (Shirts, T-Shirts, Jeans)
  if (sz === 'XS' || sz === '28' || sz === '28"') return -30
  if (sz === 'S' || sz === '30' || sz === '30"') return -30
  if (sz === 'M' || sz === 'L' || sz === '32' || sz === '34' || sz === '32"' || sz === '34"') return 0
  if (sz === 'XL' || sz === '36' || sz === '36"') return 50
  if (sz === 'XXL' || sz === '2XL' || sz === '38' || sz === '38"') return 100
  if (sz === '3XL' || sz === '40' || sz === '40"') return 150
  if (sz === '4XL' || sz === '42' || sz === '42"') return 200
  if (sz === '5XL' || sz === '44' || sz === '44"') return 250

  // Footwear UK Sizes
  if (sz === '6' || sz === '7' || sz === '8') return 0
  if (sz === '9') return 50
  if (sz === '10') return 100

  return 0
}

export function getPriceForSize(basePrice, size) {
  if (!basePrice || typeof basePrice !== 'number') return basePrice
  const delta = getSizePriceDelta(size)
  return Math.max(1, basePrice + delta)
}

export const products = [
  {
    "id": 1,
    "brand": "Shopora",
    "name": "Men Pure Cotton Solid Casual Shirt",
    "category": "Men",
    "price": 799,
    "originalPrice": 1899,
    "discountPercent": 57,
    "rating": 4.5,
    "ratingCount": "4.2k",
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "2XL",
      "3XL"
    ],
    "image": "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=80",
    "description": "Premium navy blue casual shirt by Shopora, spread collar, curved hem, soft breathable cotton.",
    "inStock": true,
    "badge": "BESTSELLER"
  },
  {
    "id": 2,
    "brand": "Trendora",
    "name": "Men Graphic Printed Oversized T-Shirt",
    "category": "Men",
    "price": 599,
    "originalPrice": 1299,
    "discountPercent": 53,
    "rating": 4.6,
    "ratingCount": "6.8k",
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "2XL",
      "3XL"
    ],
    "image": "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=80",
    "description": "Streetwear aesthetic graphic tee by Trendora, drop-shoulder relaxed fit, pre-shrunk cotton.",
    "inStock": true,
    "badge": "TRENDING"
  },
  {
    "id": 3,
    "brand": "NexCart",
    "name": "Men Slim Fit Distressed Blue Jeans",
    "category": "Men",
    "price": 1499,
    "originalPrice": 3299,
    "discountPercent": 54,
    "rating": 4.4,
    "ratingCount": "2.9k",
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "2XL",
      "3XL"
    ],
    "image": "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80",
    "description": "Classic light-wash denim by NexCart with 5-pocket styling and stretchable elastane blend.",
    "inStock": true,
    "badge": "TOP PICK"
  },
  {
    "id": 4,
    "brand": "UrbanCart",
    "name": "Men Tailored Faux Leather Biker Jacket",
    "category": "Men",
    "price": 2499,
    "originalPrice": 4999,
    "discountPercent": 50,
    "rating": 4.7,
    "ratingCount": "1.2k",
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "2XL",
      "3XL"
    ],
    "image": "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80",
    "description": "Sleek black motorcycle jacket by UrbanCart with stand collar, metallic zips, and inner lining.",
    "inStock": true,
    "badge": "NEW"
  },
  {
    "id": 5,
    "brand": "BuyNest",
    "name": "Men Striped Cotton Polo T-Shirt",
    "category": "Men",
    "price": 899,
    "originalPrice": 1999,
    "discountPercent": 55,
    "rating": 4.3,
    "ratingCount": "3.1k",
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "2XL",
      "3XL"
    ],
    "image": "https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=900&q=80",
    "description": "Classic nautical striped polo collar tee by BuyNest with ribbed sleeve cuffs.",
    "inStock": true,
    "badge": "POPULAR"
  },
  {
    "id": 6,
    "brand": "Velora",
    "name": "Men Heavyweight Pullover Fleece Hoodie",
    "category": "Men",
    "price": 1399,
    "originalPrice": 2999,
    "discountPercent": 53,
    "rating": 4.6,
    "ratingCount": "2.4k",
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "2XL",
      "3XL"
    ],
    "image": "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=900&q=80",
    "description": "Cozy charcoal gray hooded sweatshirt by Velora with front kangaroo pouch pocket.",
    "inStock": true,
    "badge": "WINTER ESSENTIAL"
  },
  {
    "id": 25,
    "brand": "Shopora",
    "name": "Men Slim Fit Stretchable Chino Casual Pants",
    "category": "Men",
    "price": 1199,
    "originalPrice": 2499,
    "discountPercent": 52,
    "rating": 4.5,
    "ratingCount": "3.4k",
    "sizes": [
      "30",
      "32",
      "34",
      "36"
    ],
    "image": "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=80",
    "description": "Beige slim fit cotton stretchable chino pants by Shopora with button closure and 4 pockets.",
    "inStock": true,
    "badge": "BESTSELLER"
  },
  {
    "id": 26,
    "brand": "UrbanCart",
    "name": "Men Multi-Pocket Relaxed Fit Cargo Pants",
    "category": "Men",
    "price": 1499,
    "originalPrice": 2999,
    "discountPercent": 50,
    "rating": 4.7,
    "ratingCount": "1.8k",
    "sizes": [
      "30",
      "32",
      "34",
      "36"
    ],
    "image": "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?auto=format&fit=crop&w=900&q=80",
    "description": "Olive green utility tactical cargo pants by UrbanCart featuring 6 pockets and reinforced stitching.",
    "inStock": true,
    "badge": "TRENDING"
  },
  {
    "id": 27,
    "brand": "NexCart",
    "name": "Men Formal Slim Tapered Trousers Pants",
    "category": "Men",
    "price": 1299,
    "originalPrice": 2799,
    "discountPercent": 53,
    "rating": 4.4,
    "ratingCount": "2.1k",
    "sizes": [
      "30",
      "32",
      "34",
      "36"
    ],
    "image": "https://images.unsplash.com/photo-1479064555552-3ef4979f8908?auto=format&fit=crop&w=900&q=80",
    "description": "Charcoal gray wrinkle-free formal trousers pants by NexCart for office and formal wear.",
    "inStock": true,
    "badge": "OFFICE WEAR"
  },
  {
    "id": 31,
    "brand": "Trendora",
    "name": "Men Oversized Zippered Streetwear Fleece Hoodie",
    "category": "Men",
    "price": 1499,
    "originalPrice": 3199,
    "discountPercent": 53,
    "rating": 4.7,
    "ratingCount": "3.9k",
    "sizes": [
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "image": "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=900&q=80",
    "description": "Premium black full-zip fleece hoodie by Trendora with drop shoulders and thermal lining.",
    "inStock": true,
    "badge": "TRENDING"
  },
  {
    "id": 32,
    "brand": "Shopora",
    "name": "Men Solid Olive Green Pullover Hooded Sweatshirt Hoodie",
    "category": "Men",
    "price": 1299,
    "originalPrice": 2799,
    "discountPercent": 53,
    "rating": 4.5,
    "ratingCount": "2.8k",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "image": "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=900&q=80",
    "description": "Classic olive green pullover hoodie by Shopora with adjustable drawstrings and ribbed cuffs.",
    "inStock": true,
    "badge": "BESTSELLER"
  },
  {
    "id": 42,
    "brand": "BuyNest",
    "name": "Men Micro Checkered Oxford Formal Shirt",
    "category": "Men",
    "price": 999,
    "originalPrice": 2199,
    "discountPercent": 54,
    "rating": 4.4,
    "ratingCount": "1.9k",
    "sizes": [
      "39",
      "40",
      "42",
      "44"
    ],
    "image": "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80",
    "description": "Crisp white and blue micro checkered cotton formal shirt by BuyNest.",
    "inStock": true,
    "badge": "FORMAL"
  },
  {
    "id": 43,
    "brand": "QuickCart",
    "name": "Men Athletic Dry-Fit Running T-Shirt",
    "category": "Men",
    "price": 499,
    "originalPrice": 1199,
    "discountPercent": 58,
    "rating": 4.5,
    "ratingCount": "4.7k",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "image": "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=900&q=80",
    "description": "Breathable rapid-dry active sports performance tee by QuickCart.",
    "inStock": true,
    "badge": "SPORTS"
  },
  {
    "id": 44,
    "brand": "NovaMart",
    "name": "Men Vintage Washed Denim Casual Jacket",
    "category": "Men",
    "price": 1899,
    "originalPrice": 3999,
    "discountPercent": 52,
    "rating": 4.6,
    "ratingCount": "2.1k",
    "sizes": [
      "M",
      "L",
      "XL"
    ],
    "image": "https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=900&q=80",
    "description": "Rugged blue denim trucker jacket by NovaMart with metallic button closure.",
    "inStock": true,
    "badge": "POPULAR"
  },
  {
    "id": 45,
    "brand": "ModaKart",
    "name": "Men Slim Fit Athletic Trackpants",
    "category": "Men",
    "price": 1199,
    "originalPrice": 2499,
    "discountPercent": 52,
    "rating": 4.6,
    "ratingCount": "2.8k",
    "sizes": [
      "30",
      "32",
      "34",
      "36"
    ],
    "image": "https://images.unsplash.com/photo-1552902865-b72c031ac5ea?auto=format&fit=crop&w=900&q=80",
    "description": "Slim fit athletic fleece trackpants by ModaKart with elasticated drawstring waist and zip pockets.",
    "inStock": true,
    "badge": "TRACKPANTS"
  },
  {
    "id": 61,
    "brand": "QuickCart",
    "name": "Men Mesh Breathable Athletic Running Sports Shoes",
    "category": "Footwear",
    "price": 1599,
    "originalPrice": 3499,
    "discountPercent": 54,
    "rating": 4.7,
    "ratingCount": "5.2k",
    "sizes": [
      "7",
      "8",
      "9",
      "10"
    ],
    "image": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
    "description": "Lightweight shock-absorbing mesh running sports shoes by QuickCart.",
    "inStock": true,
    "badge": "SPORTS SHOES"
  },
  {
    "id": 62,
    "brand": "UrbanCart",
    "name": "Men Classic White Retro Canvas Casual Sneakers Shoes",
    "category": "Footwear",
    "price": 1299,
    "originalPrice": 2799,
    "discountPercent": 53,
    "rating": 4.6,
    "ratingCount": "2.9k",
    "sizes": [
      "7",
      "8",
      "9",
      "10"
    ],
    "image": "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=900&q=80",
    "description": "Retro high-top white canvas casual shoes by UrbanCart with rubber toe cap.",
    "inStock": true,
    "badge": "CASUAL SHOES"
  },
  {
    "id": 63,
    "brand": "Velora",
    "name": "Men Genuine Leather Strap Floaters Sandals",
    "category": "Footwear",
    "price": 1099,
    "originalPrice": 2299,
    "discountPercent": 52,
    "rating": 4.4,
    "ratingCount": "1.9k",
    "sizes": [
      "7",
      "8",
      "9",
      "10"
    ],
    "image": "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&w=900&q=80",
    "description": "Comfort brown leather velcro closure floaters sandals for men by Velora.",
    "inStock": true,
    "badge": "SANDALS"
  },
  {
    "id": 64,
    "brand": "BuyNest",
    "name": "Men Waterproof Outdoor Trekking Sports Shoes",
    "category": "Footwear",
    "price": 2199,
    "originalPrice": 4499,
    "discountPercent": 51,
    "rating": 4.8,
    "ratingCount": "3.1k",
    "sizes": [
      "8",
      "9",
      "10",
      "11"
    ],
    "image": "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80",
    "description": "Rugged waterproof high-traction trail running sports shoes by BuyNest.",
    "inStock": true,
    "badge": "SPORTS SHOES"
  },
  {
    "id": 65,
    "brand": "Shopora",
    "name": "Men Slip-On Leather Formal Loafer Casual Shoes",
    "category": "Footwear",
    "price": 1799,
    "originalPrice": 3899,
    "discountPercent": 53,
    "rating": 4.5,
    "ratingCount": "2.4k",
    "sizes": [
      "7",
      "8",
      "9",
      "10"
    ],
    "image": "https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=900&q=80",
    "description": "Sleek tan brown genuine leather slip-on loafers by Shopora.",
    "inStock": true,
    "badge": "CASUAL SHOES"
  },
  {
    "id": 7,
    "brand": "StyleNest",
    "name": "Women Printed Flared Anarkali Kurta Set",
    "category": "Women",
    "price": 1899,
    "originalPrice": 4299,
    "discountPercent": 55,
    "rating": 4.7,
    "ratingCount": "5.8k",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "image": "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=900&q=80",
    "description": "Elegant blush pink printed Anarkali suite set by StyleNest with matching pants and dupatta.",
    "inStock": true,
    "badge": "ETHNIC SPECIAL"
  },
  {
    "id": 8,
    "brand": "Fashionora",
    "name": "Women Floral Tiered Summer Maxi Dress",
    "category": "Women",
    "price": 1299,
    "originalPrice": 2899,
    "discountPercent": 55,
    "rating": 4.5,
    "ratingCount": "3.6k",
    "sizes": [
      "XS",
      "S",
      "M",
      "L"
    ],
    "image": "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=900&q=80",
    "description": "Chic yellow botanical print maxi dress by Fashionora featuring puff sleeves and tiered skirt.",
    "inStock": true,
    "badge": "SUMMER LOOK"
  },
  {
    "id": 9,
    "brand": "VogueCart",
    "name": "Women Embroidered Cotton Straight Kurti",
    "category": "Women",
    "price": 899,
    "originalPrice": 1999,
    "discountPercent": 55,
    "rating": 4.4,
    "ratingCount": "4.1k",
    "sizes": [
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "image": "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80",
    "description": "Traditional maroon threadwork kurti by VogueCart with side slits and keyhole neck.",
    "inStock": true,
    "badge": "BESTSELLER"
  },
  {
    "id": 10,
    "brand": "ModaKart",
    "name": "Women Double-Breasted Tailored Blazer",
    "category": "Women",
    "price": 2999,
    "originalPrice": 5999,
    "discountPercent": 50,
    "rating": 4.8,
    "ratingCount": "1.9k",
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "image": "https://images.unsplash.com/photo-1548624313-0396c75e4b1a?auto=format&fit=crop&w=900&q=80",
    "description": "Sharp beige power blazer by ModaKart, padded shoulders, notch lapel collar, front flap pockets.",
    "inStock": true,
    "badge": "OFFICE ESSENTIAL"
  },
  {
    "id": 11,
    "brand": "ChicNest",
    "name": "Women Satin Wrap Midi Skirt",
    "category": "Women",
    "price": 1399,
    "originalPrice": 2999,
    "discountPercent": 53,
    "rating": 4.3,
    "ratingCount": "1.5k",
    "sizes": [
      "XS",
      "S",
      "M",
      "L"
    ],
    "image": "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=80",
    "description": "Lustrous emerald green satin midi skirt by ChicNest with cascading ruffle details.",
    "inStock": true,
    "badge": "PARTY WEAR"
  },
  {
    "id": 28,
    "brand": "ModaKart",
    "name": "Women High-Waisted Wide Leg Formal Trousers Pants",
    "category": "Women",
    "price": 1599,
    "originalPrice": 3299,
    "discountPercent": 51,
    "rating": 4.6,
    "ratingCount": "2.8k",
    "sizes": [
      "26",
      "28",
      "30",
      "32"
    ],
    "image": "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=80",
    "description": "Elegant pleated high-waisted wide-leg formal trousers pants by ModaKart in classic black.",
    "inStock": true,
    "badge": "TRENDING"
  },
  {
    "id": 29,
    "brand": "StyleNest",
    "name": "Women Drawstring Relaxed Cargo Jogger Pants",
    "category": "Women",
    "price": 1299,
    "originalPrice": 2699,
    "discountPercent": 51,
    "rating": 4.5,
    "ratingCount": "1.9k",
    "sizes": [
      "XS",
      "S",
      "M",
      "L"
    ],
    "image": "https://images.unsplash.com/photo-1517445312882-bc9910d016b7?auto=format&fit=crop&w=900&q=80",
    "description": "Comfy olive green utility drawstring cargo jogger pants by StyleNest with side flap pockets.",
    "inStock": true,
    "badge": "CASUAL WEAR"
  },
  {
    "id": 33,
    "brand": "StyleNest",
    "name": "Women Oversized Cropped Fleece Hoodie",
    "category": "Women",
    "price": 1199,
    "originalPrice": 2499,
    "discountPercent": 52,
    "rating": 4.6,
    "ratingCount": "2.3k",
    "sizes": [
      "XS",
      "S",
      "M",
      "L"
    ],
    "image": "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80",
    "description": "Trendy pastel pink cropped fleece hooded sweatshirt by StyleNest with raw hem and drawstrings.",
    "inStock": true,
    "badge": "NEW ARRIVAL"
  },
  {
    "id": 34,
    "brand": "Fashionora",
    "name": "Women Colorblock Pastel Pullover Hoodie",
    "category": "Women",
    "price": 1399,
    "originalPrice": 2899,
    "discountPercent": 51,
    "rating": 4.5,
    "ratingCount": "1.7k",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "image": "https://images.unsplash.com/photo-1578587018452-892bacefd3f2?auto=format&fit=crop&w=900&q=80",
    "description": "Cozy lavender and cream colorblock relaxed pullover hoodie by Fashionora.",
    "inStock": true,
    "badge": "TRENDING"
  },
  {
    "id": 38,
    "brand": "ChicNest",
    "name": "Women Plush Velvet Drawstring Winter Hoodie",
    "category": "Women",
    "price": 1499,
    "originalPrice": 2999,
    "discountPercent": 50,
    "rating": 4.7,
    "ratingCount": "2.1k",
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "image": "https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=900&q=80",
    "description": "Super soft plush velvet pullover hoodie by ChicNest with metallic eyelets.",
    "inStock": true,
    "badge": "PREMIUM"
  },
  {
    "id": 39,
    "brand": "VogueCart",
    "name": "Women Aesthetic Graphic Print Oversized Hoodie",
    "category": "Women",
    "price": 1299,
    "originalPrice": 2699,
    "discountPercent": 51,
    "rating": 4.6,
    "ratingCount": "3.5k",
    "sizes": [
      "XS",
      "S",
      "M",
      "L"
    ],
    "image": "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=80",
    "description": "Beige aesthetic typographic graphic print oversized hoodie by VogueCart.",
    "inStock": true,
    "badge": "BESTSELLER"
  },
  {
    "id": 46,
    "brand": "Lumora",
    "name": "Women Zari Woven Silk Kanjeevaram Saree",
    "category": "Women",
    "price": 2499,
    "originalPrice": 5999,
    "discountPercent": 58,
    "rating": 4.8,
    "ratingCount": "4.2k",
    "sizes": [
      "Onesize"
    ],
    "image": "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=80",
    "description": "Rich royal blue woven zari border silk saree by Lumora with unstitched blouse piece.",
    "inStock": true,
    "badge": "FESTIVE"
  },
  {
    "id": 47,
    "brand": "BuyNest",
    "name": "Women Puff Sleeve Floral Chiffon Top",
    "category": "Women",
    "price": 799,
    "originalPrice": 1799,
    "discountPercent": 55,
    "rating": 4.4,
    "ratingCount": "2.6k",
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "image": "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=80",
    "description": "Elegant white floral sheer chiffon top with sweet-heart neck and elastic cuffs.",
    "inStock": true,
    "badge": "TOP PICK"
  },
  {
    "id": 48,
    "brand": "Velora",
    "name": "Women High-Rise Skinny Denim Jeans",
    "category": "Women",
    "price": 1399,
    "originalPrice": 2899,
    "discountPercent": 51,
    "rating": 4.5,
    "ratingCount": "3.1k",
    "sizes": [
      "26",
      "28",
      "30",
      "32"
    ],
    "image": "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=900&q=80",
    "description": "Dark blue stretchable slim high-waisted denim jeans by Velora.",
    "inStock": true,
    "badge": "MUST HAVE"
  },
  {
    "id": 59,
    "brand": "ALDO",
    "name": "Women Pointed-Toe Stiletto Heels Pumps",
    "category": "Footwear",
    "price": 3499,
    "originalPrice": 6999,
    "discountPercent": 50,
    "rating": 4.7,
    "ratingCount": "1.4k",
    "sizes": [
      "36",
      "37",
      "38",
      "39"
    ],
    "image": "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=900&q=80",
    "description": "Nude patent leather pointed toe high heel stiletto pumps by ALDO.",
    "inStock": true,
    "badge": "HEELS"
  },
  {
    "id": 68,
    "brand": "StyleNest",
    "name": "Women Ankle Strap Block Heel Sandals",
    "category": "Footwear",
    "price": 1899,
    "originalPrice": 3899,
    "discountPercent": 51,
    "rating": 4.6,
    "ratingCount": "2.3k",
    "sizes": [
      "36",
      "37",
      "38",
      "39"
    ],
    "image": "https://images.unsplash.com/photo-1562273138-f46be4ebdf33?auto=format&fit=crop&w=900&q=80",
    "description": "Chic black suede open-toe block heel sandals by StyleNest with adjustable ankle strap.",
    "inStock": true,
    "badge": "HEELS"
  },
  {
    "id": 69,
    "brand": "Fashionora",
    "name": "Women Embellished Ethnic Mojari Flats",
    "category": "Footwear",
    "price": 1199,
    "originalPrice": 2499,
    "discountPercent": 52,
    "rating": 4.5,
    "ratingCount": "3.7k",
    "sizes": [
      "36",
      "37",
      "38",
      "39"
    ],
    "image": "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=80",
    "description": "Handcrafted zardozi beaded ethnic jutti mojari flats for festive occasions.",
    "inStock": true,
    "badge": "FLATS"
  },
  {
    "id": 70,
    "brand": "ChicNest",
    "name": "Women Slip-On Comfort Casual Ballet Flats",
    "category": "Footwear",
    "price": 999,
    "originalPrice": 1999,
    "discountPercent": 50,
    "rating": 4.4,
    "ratingCount": "1.9k",
    "sizes": [
      "36",
      "37",
      "38",
      "39"
    ],
    "image": "https://images.unsplash.com/photo-1535043934128-cf0b28d52f95?auto=format&fit=crop&w=900&q=80",
    "description": "Soft cushioned leather ballerina casual flats by ChicNest.",
    "inStock": true,
    "badge": "FLATS"
  },
  {
    "id": 71,
    "brand": "VogueCart",
    "name": "Women Braided Strap Mule Wedge Heels",
    "category": "Footwear",
    "price": 2199,
    "originalPrice": 4499,
    "discountPercent": 51,
    "rating": 4.7,
    "ratingCount": "2.8k",
    "sizes": [
      "36",
      "37",
      "38",
      "39"
    ],
    "image": "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=80",
    "description": "Trendy beige woven braided platform wedge heel mules by VogueCart.",
    "inStock": true,
    "badge": "HEELS"
  },
  {
    "id": 58,
    "brand": "Lavie",
    "name": "Women Monogram Structured Shoulder Handbag Bag",
    "category": "Accessories",
    "price": 1499,
    "originalPrice": 3999,
    "discountPercent": 62,
    "rating": 4.6,
    "ratingCount": "3.7k",
    "sizes": [
      "Onesize"
    ],
    "image": "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80",
    "description": "Tan faux leather structured handbag with double grab handles and detachable shoulder strap.",
    "inStock": true,
    "badge": "HANDBAGS & CLUTCHES"
  },
  {
    "id": 89,
    "brand": "StyleNest",
    "name": "Women Quilted Faux Leather Crossbody Sling Bag Handbag",
    "category": "Accessories",
    "price": 1199,
    "originalPrice": 2499,
    "discountPercent": 52,
    "rating": 4.7,
    "ratingCount": "2.8k",
    "sizes": [
      "Onesize"
    ],
    "image": "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80",
    "description": "Elegant black quilted crossbody sling bag by StyleNest with gold chain strap.",
    "inStock": true,
    "badge": "HANDBAGS & CLUTCHES"
  },
  {
    "id": 90,
    "brand": "Trendora",
    "name": "Women Velvet Zardozi Embroidered Potli Bag Clutch",
    "category": "Accessories",
    "price": 899,
    "originalPrice": 1999,
    "discountPercent": 55,
    "rating": 4.8,
    "ratingCount": "3.4k",
    "sizes": [
      "Onesize"
    ],
    "image": "https://images.unsplash.com/photo-1600857544200-b2f666a9a2ec?auto=format&fit=crop&w=900&q=80",
    "description": "Royal maroon velvet drawstring embroidered potli bag clutch for wedding ethnic wear.",
    "inStock": true,
    "badge": "ETHNIC CLUTCH"
  },
  {
    "id": 91,
    "brand": "VogueCart",
    "name": "Women Oversized Canvas Everyday Shopper Tote Bag Handbag",
    "category": "Accessories",
    "price": 999,
    "originalPrice": 2199,
    "discountPercent": 54,
    "rating": 4.5,
    "ratingCount": "4.1k",
    "sizes": [
      "Onesize"
    ],
    "image": "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=80",
    "description": "Spacious aesthetic beige canvas tote bag with inner laptop pouch and sturdy handles.",
    "inStock": true,
    "badge": "HANDBAGS & CLUTCHES"
  },
  {
    "id": 92,
    "brand": "ChicNest",
    "name": "Women Genuine Leather Satchel Handbag Bag",
    "category": "Accessories",
    "price": 2499,
    "originalPrice": 5299,
    "discountPercent": 52,
    "rating": 4.9,
    "ratingCount": "1.8k",
    "sizes": [
      "Onesize"
    ],
    "image": "https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=900&q=80",
    "description": "Premium rich cognac brown genuine leather satchel handbag by ChicNest.",
    "inStock": true,
    "badge": "PREMIUM HANDBAG"
  },
  {
    "id": 93,
    "brand": "Lumora",
    "name": "Women Woven Straw Summer Beach Tote Bag Handbag",
    "category": "Accessories",
    "price": 1299,
    "originalPrice": 2799,
    "discountPercent": 53,
    "rating": 4.6,
    "ratingCount": "2.1k",
    "sizes": [
      "Onesize"
    ],
    "image": "https://images.unsplash.com/photo-1575032617751-6ddec2089882?auto=format&fit=crop&w=900&q=80",
    "description": "Chic natural woven straw tote handbag with pom-pom details for vacation styling.",
    "inStock": true,
    "badge": "SUMMER HANDBAG"
  },
  {
    "id": 94,
    "brand": "BuyNest",
    "name": "Women Professional Laptop Messenger Shoulder Handbag Bag",
    "category": "Accessories",
    "price": 1799,
    "originalPrice": 3899,
    "discountPercent": 53,
    "rating": 4.7,
    "ratingCount": "2.9k",
    "sizes": [
      "Onesize"
    ],
    "image": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80",
    "description": "Multi-compartment sleek office laptop shoulder handbag by BuyNest.",
    "inStock": true,
    "badge": "OFFICE HANDBAG"
  },
  {
    "id": 74,
    "brand": "Trendora",
    "name": "Women Silk Straight Kurta with Chanderi Dupatta",
    "category": "Women",
    "price": 1699,
    "originalPrice": 3499,
    "discountPercent": 51,
    "rating": 4.7,
    "ratingCount": "2.5k",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "image": "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80",
    "description": "Royal yellow festive straight silk kurta with woven Chanderi dupatta.",
    "inStock": true,
    "badge": "KURTAS & SUITS"
  },
  {
    "id": 75,
    "brand": "ChicNest",
    "name": "Women Chikankari Threadwork Palazzo Suit Set",
    "category": "Women",
    "price": 1999,
    "originalPrice": 4199,
    "discountPercent": 52,
    "rating": 4.8,
    "ratingCount": "3.2k",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "image": "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=900&q=80",
    "description": "White Lucknowi chikankari handcrafted cotton palazzo suit set by ChicNest.",
    "inStock": true,
    "badge": "KURTAS & SUITS"
  },
  {
    "id": 76,
    "brand": "Shopora",
    "name": "Women Chiffon Floral Print Saree with Blouse",
    "category": "Women",
    "price": 1299,
    "originalPrice": 2799,
    "discountPercent": 53,
    "rating": 4.5,
    "ratingCount": "4.1k",
    "sizes": [
      "Onesize"
    ],
    "image": "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=900&q=80",
    "description": "Lightweight pastel pink floral printed chiffon saree by Shopora.",
    "inStock": true,
    "badge": "SAREES & ETHNIC"
  },
  {
    "id": 77,
    "brand": "Fashionora",
    "name": "Women Banarasi Soft Silk Woven Saree",
    "category": "Women",
    "price": 2199,
    "originalPrice": 4999,
    "discountPercent": 56,
    "rating": 4.8,
    "ratingCount": "2.9k",
    "sizes": [
      "Onesize"
    ],
    "image": "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=900&q=80",
    "description": "Red and gold traditional Banarasi silk saree for weddings and festivals.",
    "inStock": true,
    "badge": "SAREES & ETHNIC"
  },
  {
    "id": 78,
    "brand": "ModaKart",
    "name": "Women Georgette Printed Flare Anarkali Kurta",
    "category": "Women",
    "price": 1799,
    "originalPrice": 3699,
    "discountPercent": 51,
    "rating": 4.6,
    "ratingCount": "1.8k",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "image": "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=900&q=80",
    "description": "Teal blue floor-length flared georgette Anarkali gown by ModaKart.",
    "inStock": true,
    "badge": "ANARKALIS & DUPATTAS"
  },
  {
    "id": 79,
    "brand": "Fashionora",
    "name": "Women Heavy Net Embroidered Dupatta",
    "category": "Women",
    "price": 599,
    "originalPrice": 1299,
    "discountPercent": 53,
    "rating": 4.4,
    "ratingCount": "2.1k",
    "sizes": [
      "Onesize"
    ],
    "image": "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=80",
    "description": "Golden embroidered border heavy net dupatta by Fashionora.",
    "inStock": true,
    "badge": "ANARKALIS & DUPATTAS"
  },
  {
    "id": 80,
    "brand": "StyleNest",
    "name": "Women Polka Dot Vintage Fit and Flare Dress",
    "category": "Women",
    "price": 1199,
    "originalPrice": 2599,
    "discountPercent": 53,
    "rating": 4.6,
    "ratingCount": "2.7k",
    "sizes": [
      "XS",
      "S",
      "M",
      "L"
    ],
    "image": "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=900&q=80",
    "description": "Retro black and white polka dot knee-length fit and flare summer dress.",
    "inStock": true,
    "badge": "DRESSES & JUMPSUITS"
  },
  {
    "id": 81,
    "brand": "ModaKart",
    "name": "Women Linen Utility Belted Jumpsuit",
    "category": "Women",
    "price": 1899,
    "originalPrice": 3899,
    "discountPercent": 51,
    "rating": 4.5,
    "ratingCount": "1.6k",
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "image": "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80",
    "description": "Khaki beige breathable linen-blend full length utility jumpsuit with tie belt.",
    "inStock": true,
    "badge": "DRESSES & JUMPSUITS"
  },
  {
    "id": 82,
    "brand": "VogueCart",
    "name": "Women Puff Sleeve Floral Crop Top",
    "category": "Women",
    "price": 699,
    "originalPrice": 1499,
    "discountPercent": 53,
    "rating": 4.5,
    "ratingCount": "3.2k",
    "sizes": [
      "XS",
      "S",
      "M",
      "L"
    ],
    "image": "https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?auto=format&fit=crop&w=900&q=80",
    "description": "Cute floral printed sweetheart neck elasticated crop top by VogueCart.",
    "inStock": true,
    "badge": "TOPS & SHIRTS"
  },
  {
    "id": 83,
    "brand": "StyleNest",
    "name": "Women Satin Button-Down Formal Shirt",
    "category": "Women",
    "price": 1099,
    "originalPrice": 2299,
    "discountPercent": 52,
    "rating": 4.7,
    "ratingCount": "2.4k",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "image": "https://images.unsplash.com/photo-1598554747436-c9293d6a588f?auto=format&fit=crop&w=900&q=80",
    "description": "Silky champagne beige formal long sleeve shirt for work and evening wear.",
    "inStock": true,
    "badge": "TOPS & SHIRTS"
  },
  {
    "id": 84,
    "brand": "Fashionora",
    "name": "Women Flare Leg Washed Denim Jeans",
    "category": "Women",
    "price": 1599,
    "originalPrice": 3299,
    "discountPercent": 51,
    "rating": 4.6,
    "ratingCount": "2.9k",
    "sizes": [
      "26",
      "28",
      "30",
      "32"
    ],
    "image": "https://images.unsplash.com/photo-1582552938357-32b906df40cb?auto=format&fit=crop&w=900&q=80",
    "description": "70s retro style blue washed high-rise flare leg denim jeans by Fashionora.",
    "inStock": true,
    "badge": "JEANS & TROUSERS"
  },
  {
    "id": 85,
    "brand": "Trendora",
    "name": "Women Quilted Chain Strap Party Clutch Bag",
    "category": "Accessories",
    "price": 1199,
    "originalPrice": 2499,
    "discountPercent": 52,
    "rating": 4.7,
    "ratingCount": "3.4k",
    "sizes": [
      "Onesize"
    ],
    "image": "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=900&q=80",
    "description": "Sleek black quilted faux leather evening clutch bag with gold chain strap.",
    "inStock": true,
    "badge": "HANDBAGS & CLUTCHES"
  },
  {
    "id": 86,
    "brand": "ModaKart",
    "name": "Women Metallic Party Box Clutch Bag",
    "category": "Accessories",
    "price": 1399,
    "originalPrice": 2899,
    "discountPercent": 51,
    "rating": 4.8,
    "ratingCount": "1.9k",
    "sizes": [
      "Onesize"
    ],
    "image": "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80",
    "description": "Rose gold hard-case metallic party clutch by ModaKart.",
    "inStock": true,
    "badge": "HANDBAGS & CLUTCHES"
  },
  {
    "id": 87,
    "brand": "Velora",
    "name": "Women Platform Chunky Heel Strap Sandals",
    "category": "Footwear",
    "price": 2299,
    "originalPrice": 4699,
    "discountPercent": 51,
    "rating": 4.6,
    "ratingCount": "2.1k",
    "sizes": [
      "36",
      "37",
      "38",
      "39"
    ],
    "image": "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=900&q=80",
    "description": "Bold black high-platform chunky block heels by Velora.",
    "inStock": true,
    "badge": "HEELS & FLATS"
  },
  {
    "id": 88,
    "brand": "Lumora",
    "name": "Women Strappy Metallic Kitten Heel Sandals",
    "category": "Footwear",
    "price": 1799,
    "originalPrice": 3699,
    "discountPercent": 51,
    "rating": 4.7,
    "ratingCount": "1.8k",
    "sizes": [
      "36",
      "37",
      "38",
      "39"
    ],
    "image": "https://images.unsplash.com/photo-1515347619252-60a4bf4fff4f?auto=format&fit=crop&w=900&q=80",
    "description": "Graceful silver metallic thin-strap kitten heels for evening wear.",
    "inStock": true,
    "badge": "HEELS & FLATS"
  },
  {
    "id": 12,
    "brand": "QuickCart",
    "name": "Boys Graphic Printed Cotton T-Shirt",
    "category": "Kids",
    "price": 449,
    "originalPrice": 999,
    "discountPercent": 55,
    "rating": 4.5,
    "ratingCount": "1.8k",
    "sizes": [
      "2-3Y",
      "4-5Y",
      "6-7Y",
      "8-9Y"
    ],
    "image": "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=80",
    "description": "Vibrant blue graphic cartoon print cotton tee by QuickCart for active young boys.",
    "inStock": true,
    "badge": "KIDS PICK"
  },
  {
    "id": 13,
    "brand": "NovaMart",
    "name": "Girls Floral Fit & Flare Party Dress",
    "category": "Kids",
    "price": 899,
    "originalPrice": 1899,
    "discountPercent": 52,
    "rating": 4.6,
    "ratingCount": "2.1k",
    "sizes": [
      "3-4Y",
      "5-6Y",
      "7-8Y"
    ],
    "image": "https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&w=900&q=80",
    "description": "Lovely pastel floral cotton frock by NovaMart with ribbon belt and cotton lining.",
    "inStock": true,
    "badge": "NEW ARRIVAL"
  },
  {
    "id": 14,
    "brand": "ShopVerse",
    "name": "Boys Solid Adjustable Denim Dungarees",
    "category": "Kids",
    "price": 1199,
    "originalPrice": 2499,
    "discountPercent": 52,
    "rating": 4.4,
    "ratingCount": "950",
    "sizes": [
      "4-5Y",
      "6-7Y",
      "8-9Y"
    ],
    "image": "https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?auto=format&fit=crop&w=900&q=80",
    "description": "Cute durable blue denim dungarees by ShopVerse with metal clasps and chest pocket.",
    "inStock": true,
    "badge": "POPULAR"
  },
  {
    "id": 35,
    "brand": "QuickCart",
    "name": "Boys Fleece Printed Hooded Sweatshirt Hoodie",
    "category": "Kids",
    "price": 699,
    "originalPrice": 1499,
    "discountPercent": 53,
    "rating": 4.6,
    "ratingCount": "1.2k",
    "sizes": [
      "4-5Y",
      "6-7Y",
      "8-9Y"
    ],
    "image": "https://images.unsplash.com/photo-1519457431-44ccd64a579b?auto=format&fit=crop&w=900&q=80",
    "description": "Warm yellow graphic fleece pullover hoodie for boys by QuickCart.",
    "inStock": true,
    "badge": "KIDS FAVORITE"
  },
  {
    "id": 40,
    "brand": "NovaMart",
    "name": "Girls Pastel Soft Fleece Hoodie",
    "category": "Kids",
    "price": 799,
    "originalPrice": 1699,
    "discountPercent": 52,
    "rating": 4.8,
    "ratingCount": "1.5k",
    "sizes": [
      "3-4Y",
      "5-6Y",
      "7-8Y"
    ],
    "image": "https://images.unsplash.com/photo-1543852786-1cf6624b9987?auto=format&fit=crop&w=900&q=80",
    "description": "Adorable light pink soft fleece winter hoodie for young girls by NovaMart.",
    "inStock": true,
    "badge": "NEW"
  },
  {
    "id": 41,
    "brand": "ShopVerse",
    "name": "Kids Unisex Full-Zip Thermal Winter Hoodie",
    "category": "Kids",
    "price": 849,
    "originalPrice": 1799,
    "discountPercent": 52,
    "rating": 4.7,
    "ratingCount": "980",
    "sizes": [
      "4-5Y",
      "6-7Y",
      "8-9Y"
    ],
    "image": "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=900&q=80",
    "description": "Navy blue warm zip-up thermal fleece hoodie for kids by ShopVerse.",
    "inStock": true,
    "badge": "TOP SELLER"
  },
  {
    "id": 49,
    "brand": "BuyNest",
    "name": "Girls Embroidered Cotton Lehenga Choli Set",
    "category": "Kids",
    "price": 1399,
    "originalPrice": 2999,
    "discountPercent": 53,
    "rating": 4.8,
    "ratingCount": "1.1k",
    "sizes": [
      "3-4Y",
      "5-6Y",
      "7-8Y"
    ],
    "image": "https://images.unsplash.com/photo-1617627143720-c8f2b7f7c6e1?auto=format&fit=crop&w=900&q=80",
    "description": "Bright yellow and pink festive silk lehenga set for girls by BuyNest.",
    "inStock": true,
    "badge": "ETHNIC"
  },
  {
    "id": 50,
    "brand": "Trendora",
    "name": "Boys Striped Polo Shirt & Shorts Set",
    "category": "Kids",
    "price": 899,
    "originalPrice": 1899,
    "discountPercent": 52,
    "rating": 4.5,
    "ratingCount": "1.4k",
    "sizes": [
      "2-3Y",
      "4-5Y",
      "6-7Y"
    ],
    "image": "https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?auto=format&fit=crop&w=900&q=80",
    "description": "Cute 2-piece summer polo tee and matching cotton shorts set for boys.",
    "inStock": true,
    "badge": "COMBO"
  },
  {
    "id": 15,
    "brand": "Lumora",
    "name": "Radiant Skin Matte Liquid Foundation",
    "category": "Beauty",
    "price": 599,
    "originalPrice": 999,
    "discountPercent": 40,
    "rating": 4.6,
    "ratingCount": "8.4k",
    "sizes": [
      "30ml"
    ],
    "image": "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80",
    "description": "Seamless coverage pore-blurring oil-free foundation by Lumora Beauty.",
    "inStock": true,
    "badge": "TOP RATED"
  },
  {
    "id": 16,
    "brand": "Zyvora",
    "name": "Velvet Matte Lipstick - Crimson Red",
    "category": "Beauty",
    "price": 699,
    "originalPrice": 1299,
    "discountPercent": 46,
    "rating": 4.7,
    "ratingCount": "6.2k",
    "sizes": [
      "3.5g"
    ],
    "image": "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=80",
    "description": "Richly pigmented non-drying crimson red matte bullet lipstick by Zyvora.",
    "inStock": true,
    "badge": "GLAM PICK"
  },
  {
    "id": 17,
    "brand": "Novexa",
    "name": "Vitamin C Hydrating Skin Serum Set",
    "category": "Beauty",
    "price": 899,
    "originalPrice": 1699,
    "discountPercent": 47,
    "rating": 4.5,
    "ratingCount": "4.9k",
    "sizes": [
      "50ml Pack"
    ],
    "image": "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80",
    "description": "Glowing skin glow booster hyaluronic serum infused with citrus extracts by Novexa.",
    "inStock": true,
    "badge": "SKINCARE BESTSELLER"
  },
  {
    "id": 51,
    "brand": "Shopora",
    "name": "Luxe Nude Eyeshadow Palette 18 Shades",
    "category": "Beauty",
    "price": 999,
    "originalPrice": 1999,
    "discountPercent": 50,
    "rating": 4.8,
    "ratingCount": "3.7k",
    "sizes": [
      "18g"
    ],
    "image": "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=900&q=80",
    "description": "Highly pigmented shimmer and matte nude eyeshadow palette by Shopora Beauty.",
    "inStock": true,
    "badge": "NEW"
  },
  {
    "id": 52,
    "brand": "Trendora",
    "name": "French Rose Eau De Parfum 100ml",
    "category": "Beauty",
    "price": 1499,
    "originalPrice": 2999,
    "discountPercent": 50,
    "rating": 4.7,
    "ratingCount": "5.3k",
    "sizes": [
      "100ml"
    ],
    "image": "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80",
    "description": "Long-lasting floral woody luxury eau de parfum spray by Trendora.",
    "inStock": true,
    "badge": "LUXURY"
  },
  {
    "id": 53,
    "brand": "QuickCart",
    "name": "Volumizing Waterproof Lash Mascara",
    "category": "Beauty",
    "price": 399,
    "originalPrice": 799,
    "discountPercent": 50,
    "rating": 4.4,
    "ratingCount": "8.1k",
    "sizes": [
      "10ml"
    ],
    "image": "https://images.unsplash.com/photo-1560700146-7253503d8d3f?auto=format&fit=crop&w=900&q=80",
    "description": "Intense black smudge-proof lengthening mascara by QuickCart Beauty.",
    "inStock": true,
    "badge": "MUST HAVE"
  },
  {
    "id": 54,
    "brand": "Velora",
    "name": "Hydrating Rose Water Face Toner Mist",
    "category": "Beauty",
    "price": 349,
    "originalPrice": 699,
    "discountPercent": 50,
    "rating": 4.6,
    "ratingCount": "4.1k",
    "sizes": [
      "200ml"
    ],
    "image": "https://images.unsplash.com/photo-1608248597260-6521635b57f4?auto=format&fit=crop&w=900&q=80",
    "description": "Pure steam-distilled natural rose water facial spray by Velora.",
    "inStock": true,
    "badge": "ORGANIC"
  },
  {
    "id": 18,
    "brand": "Cartiva",
    "name": "100% Premium Cotton King Size Bedsheet",
    "category": "Home & Living",
    "price": 999,
    "originalPrice": 2499,
    "discountPercent": 60,
    "rating": 4.5,
    "ratingCount": "5.1k",
    "sizes": [
      "King"
    ],
    "image": "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80",
    "description": "Soft 250 TC floral printed bedsheet by Cartiva with 2 matching pillow covers.",
    "inStock": true,
    "badge": "HOME ESSENTIAL"
  },
  {
    "id": 19,
    "brand": "CartSphere",
    "name": "Set of 2 Thermal Blackout Window Curtains",
    "category": "Home & Living",
    "price": 1399,
    "originalPrice": 2999,
    "discountPercent": 53,
    "rating": 4.4,
    "ratingCount": "2.7k",
    "sizes": [
      "7 Feet"
    ],
    "image": "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80",
    "description": "Noise-reducing light blocking drapes by CartSphere with eyelet rings.",
    "inStock": true,
    "badge": "BESTSELLER"
  },
  {
    "id": 20,
    "brand": "Zentro",
    "name": "Modern Solid Wood Bedside Table Lamp",
    "category": "Home & Living",
    "price": 1299,
    "originalPrice": 2799,
    "discountPercent": 53,
    "rating": 4.6,
    "ratingCount": "1.4k",
    "sizes": [
      "Standard"
    ],
    "image": "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80",
    "description": "Warm glow linen shade accent desk lamp by Zentro for living room and bedroom.",
    "inStock": true,
    "badge": "DECOR PICK"
  },
  {
    "id": 21,
    "brand": "TrendHive",
    "name": "Set of 5 Velvet Decorative Cushion Covers",
    "category": "Home & Living",
    "price": 699,
    "originalPrice": 1599,
    "discountPercent": 56,
    "rating": 4.3,
    "ratingCount": "3.2k",
    "sizes": [
      "16x16 inch"
    ],
    "image": "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=900&q=80",
    "description": "Luxurious square plush throw pillow covers by TrendHive with zip closure.",
    "inStock": true,
    "badge": "TRENDING DECOR"
  },
  {
    "id": 55,
    "brand": "Shopora",
    "name": "Handcrafted Ceramic Decorative Flower Vase",
    "category": "Home & Living",
    "price": 899,
    "originalPrice": 1999,
    "discountPercent": 55,
    "rating": 4.7,
    "ratingCount": "1.8k",
    "sizes": [
      "10 inch"
    ],
    "image": "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=80",
    "description": "Minimalist Nordic style matte white ceramic table vase by Shopora.",
    "inStock": true,
    "badge": "NEW"
  },
  {
    "id": 56,
    "brand": "BuyNest",
    "name": "Vintage Minimalist Silent Wall Clock",
    "category": "Home & Living",
    "price": 1199,
    "originalPrice": 2499,
    "discountPercent": 52,
    "rating": 4.6,
    "ratingCount": "2.3k",
    "sizes": [
      "12 inch"
    ],
    "image": "https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?auto=format&fit=crop&w=900&q=80",
    "description": "Non-ticking wooden sweep movement wall clock by BuyNest.",
    "inStock": true,
    "badge": "CLASSIC"
  },
  {
    "id": 57,
    "brand": "UrbanCart",
    "name": "Natural Handwoven Jute Area Rug",
    "category": "Home & Living",
    "price": 1899,
    "originalPrice": 3999,
    "discountPercent": 52,
    "rating": 4.5,
    "ratingCount": "1.1k",
    "sizes": [
      "4x6 Feet"
    ],
    "image": "https://images.unsplash.com/photo-1600121848594-d8644e57abab?auto=format&fit=crop&w=900&q=80",
    "description": "Rustic reversible natural eco-friendly braided floor mat by UrbanCart.",
    "inStock": true,
    "badge": "HANDMADE"
  },
  {
    "id": 23,
    "brand": "OrbitCart",
    "name": "Men Chronograph Stainless Steel Watch",
    "category": "Accessories",
    "price": 4999,
    "originalPrice": 9999,
    "discountPercent": 50,
    "rating": 4.7,
    "ratingCount": "2.1k",
    "sizes": [
      "Onesize"
    ],
    "image": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
    "description": "Matte black dial water-resistant analogue wrist watch by OrbitCart.",
    "inStock": true,
    "badge": "LUXURY"
  },
  {
    "id": 24,
    "brand": "Zylo",
    "name": "True Wireless Noise Cancelling Earbuds",
    "category": "Accessories",
    "price": 1499,
    "originalPrice": 3999,
    "discountPercent": 62,
    "rating": 4.4,
    "ratingCount": "12.5k",
    "sizes": [
      "Onesize"
    ],
    "image": "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80",
    "description": "36-hour playback low-latency Bluetooth 5.3 wireless earbuds by Zylo.",
    "inStock": true,
    "badge": "SUPER DEAL"
  },
  {
    "id": 60,
    "brand": "Trendora",
    "name": "Men Polarized UV400 Aviator Sunglasses",
    "category": "Accessories",
    "price": 999,
    "originalPrice": 2499,
    "discountPercent": 60,
    "rating": 4.5,
    "ratingCount": "2.9k",
    "sizes": [
      "Medium"
    ],
    "image": "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80",
    "description": "Gold metal frame polarized green lens sunglasses by Trendora.",
    "inStock": true,
    "badge": "CLASSIC"
  },
  {
    "id": 101,
    "brand": "WearNova",
    "name": "Men Air Cushion Performance Running Shoes",
    "category": "Footwear",
    "price": 2499,
    "originalPrice": 4999,
    "discountPercent": 50,
    "rating": 4.8,
    "ratingCount": "4.1k",
    "sizes": [
      "7",
      "8",
      "9",
      "10",
      "11"
    ],
    "image": "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=900&q=80",
    "description": "Red breathable knit upper athletic running shoes with responsive air cushioning sole.",
    "inStock": true,
    "badge": "TOP SELLER"
  },
  {
    "id": 102,
    "brand": "ALDO",
    "name": "Women Floral Printed Pointed Stiletto Pumps",
    "category": "Footwear",
    "price": 3999,
    "originalPrice": 7999,
    "discountPercent": 50,
    "rating": 4.7,
    "ratingCount": "1.9k",
    "sizes": [
      "36",
      "37",
      "38",
      "39"
    ],
    "image": "https://images.unsplash.com/photo-1596704017254-9b121068fb31?auto=format&fit=crop&w=900&q=80",
    "description": "Elegant floral print satin pointed-toe high heel pumps by ALDO.",
    "inStock": true,
    "badge": "LUXURY"
  },
  {
    "id": 103,
    "brand": "UrbanCart",
    "name": "Men Genuine Leather Chelsea Ankle Boots",
    "category": "Footwear",
    "price": 2999,
    "originalPrice": 5999,
    "discountPercent": 50,
    "rating": 4.9,
    "ratingCount": "2.3k",
    "sizes": [
      "7",
      "8",
      "9",
      "10",
      "11"
    ],
    "image": "https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=900&q=80",
    "description": "Premium handcrafted brown leather Chelsea boots with elastic side panels.",
    "inStock": true,
    "badge": "PREMIUM"
  },
  {
    "id": 104,
    "brand": "ChicNest",
    "name": "Women Strappy Suede Block Heel Sandals",
    "category": "Footwear",
    "price": 1899,
    "originalPrice": 3899,
    "discountPercent": 51,
    "rating": 4.6,
    "ratingCount": "3.2k",
    "sizes": [
      "36",
      "37",
      "38",
      "39"
    ],
    "image": "https://images.unsplash.com/photo-1581101767113-1677fc2beaa8?auto=format&fit=crop&w=900&q=80",
    "description": "Sophisticated black suede ankle strap block heels for party and evening wear.",
    "inStock": true,
    "badge": "NEW"
  },
  {
    "id": 105,
    "brand": "Trendora",
    "name": "Men Retro High-Top Canvas Casual Sneakers",
    "category": "Footwear",
    "price": 1299,
    "originalPrice": 2699,
    "discountPercent": 52,
    "rating": 4.5,
    "ratingCount": "2.8k",
    "sizes": [
      "7",
      "8",
      "9",
      "10"
    ],
    "image": "https://images.unsplash.com/photo-1607522370275-f14206abe5d3?auto=format&fit=crop&w=900&q=80",
    "description": "Classic high-top white canvas lifestyle sneakers by Trendora.",
    "inStock": true,
    "badge": "TRENDING"
  },
  {
    "id": 106,
    "brand": "Fashionora",
    "name": "Women Slip-On Soft Leather Ballerina Flats",
    "category": "Footwear",
    "price": 1599,
    "originalPrice": 3199,
    "discountPercent": 50,
    "rating": 4.7,
    "ratingCount": "2.1k",
    "sizes": [
      "36",
      "37",
      "38",
      "39"
    ],
    "image": "https://images.unsplash.com/photo-1560343090-f0409e92791a?auto=format&fit=crop&w=900&q=80",
    "description": "Ultra-comfortable cushioned leather ballerina casual flats.",
    "inStock": true,
    "badge": "POPULAR"
  },
  {
    "id": 107,
    "brand": "QuickCart",
    "name": "Men Lightweight Mesh Active Sports Shoes",
    "category": "Footwear",
    "price": 1399,
    "originalPrice": 2799,
    "discountPercent": 50,
    "rating": 4.6,
    "ratingCount": "3.5k",
    "sizes": [
      "7",
      "8",
      "9",
      "10"
    ],
    "image": "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=900&q=80",
    "description": "Breathable rapid-dry active training sports shoes by QuickCart.",
    "inStock": true,
    "badge": "SPORTS"
  },
  {
    "id": 108,
    "brand": "StyleNest",
    "name": "Women Genuine Leather Strap Floater Sandals",
    "category": "Footwear",
    "price": 1499,
    "originalPrice": 2999,
    "discountPercent": 50,
    "rating": 4.5,
    "ratingCount": "1.8k",
    "sizes": [
      "36",
      "37",
      "38",
      "39"
    ],
    "image": "https://images.unsplash.com/photo-1621996346565-e3def6164299?auto=format&fit=crop&w=900&q=80",
    "description": "Handcrafted tan leather velcro floaters sandals by StyleNest.",
    "inStock": true,
    "badge": "CASUAL"
  },
  {
    "id": 109,
    "brand": "Shopora",
    "name": "Men Waterproof Trail Hiking Trekking Boots",
    "category": "Footwear",
    "price": 2299,
    "originalPrice": 4599,
    "discountPercent": 50,
    "rating": 4.8,
    "ratingCount": "2.7k",
    "sizes": [
      "8",
      "9",
      "10",
      "11"
    ],
    "image": "https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=900&q=80",
    "description": "Heavy-duty high-traction waterproof trail outdoor sports shoes.",
    "inStock": true,
    "badge": "OUTDOOR"
  },
  {
    "id": 110,
    "brand": "ALDO",
    "name": "Women Glossy Patent Pointed-Toe Stiletto Heels Pumps",
    "category": "Footwear",
    "price": 3499,
    "originalPrice": 6999,
    "discountPercent": 50,
    "rating": 4.8,
    "ratingCount": "1.9k",
    "sizes": [
      "36",
      "37",
      "38",
      "39",
      "40"
    ],
    "image": "https://images.unsplash.com/photo-1518049362265-d5b2a6467637?auto=format&fit=crop&w=900&q=80",
    "description": "Sleek nude patent leather high stiletto heels pumps with pointed toe silhouette and cushioned footbed.",
    "inStock": true,
    "badge": "PARTY HEELS"
  },
  {
    "id": 111,
    "brand": "StyleNest",
    "name": "Women Velvet Strappy Ankle-Buckle Block Heels Sandals",
    "category": "Footwear",
    "price": 1899,
    "originalPrice": 3899,
    "discountPercent": 51,
    "rating": 4.7,
    "ratingCount": "2.5k",
    "sizes": [
      "36",
      "37",
      "38",
      "39"
    ],
    "image": "https://images.unsplash.com/photo-1573100925118-870b8efc799d?auto=format&fit=crop&w=900&q=80",
    "description": "Chic black velvet open-toe block heels sandals with adjustable metallic ankle buckle strap.",
    "inStock": true,
    "badge": "EVENING WEAR"
  },
  {
    "id": 112,
    "brand": "VogueCart",
    "name": "Women Braided Woven Platform Wedge Heels Mules",
    "category": "Footwear",
    "price": 2199,
    "originalPrice": 4499,
    "discountPercent": 51,
    "rating": 4.6,
    "ratingCount": "1.8k",
    "sizes": [
      "36",
      "37",
      "38",
      "39"
    ],
    "image": "https://images.unsplash.com/photo-1562183241-b937e95585b6?auto=format&fit=crop&w=900&q=80",
    "description": "Beige handcrafted braided straw open-back wedge heels for beach outings and resort wear.",
    "inStock": true,
    "badge": "SUMMER HEELS"
  },
  {
    "id": 113,
    "brand": "Steve Madden",
    "name": "Women Embellished Crystal Bow Satin Pointed High Heels",
    "category": "Footwear",
    "price": 4299,
    "originalPrice": 8999,
    "discountPercent": 52,
    "rating": 4.9,
    "ratingCount": "3.2k",
    "sizes": [
      "36",
      "37",
      "38",
      "39",
      "40"
    ],
    "image": "https://images.unsplash.com/photo-1576053139778-7e32f2ae3cfd?auto=format&fit=crop&w=900&q=80",
    "description": "Glamorous emerald green satin heels featuring sparkling crystal bow applique on the pointed toe.",
    "inStock": true,
    "badge": "BRIDAL & PARTY"
  },
  {
    "id": 114,
    "brand": "ModaKart",
    "name": "Women Metallic Champagne Gold Kitten Heels Mules",
    "category": "Footwear",
    "price": 1699,
    "originalPrice": 3499,
    "discountPercent": 51,
    "rating": 4.5,
    "ratingCount": "1.4k",
    "sizes": [
      "36",
      "37",
      "38",
      "39"
    ],
    "image": "https://images.unsplash.com/photo-1582845844300-b26a6d6d4592?auto=format&fit=crop&w=900&q=80",
    "description": "Elegant champagne gold kitten heel slide mules with padded insole and smooth metallic strap.",
    "inStock": true,
    "badge": "TRENDING HEELS"
  },
  {
    "id": 115,
    "brand": "ChicNest",
    "name": "Women Tan Suede Lace-Up Gladiator High Heels Sandals",
    "category": "Footwear",
    "price": 2499,
    "originalPrice": 4999,
    "discountPercent": 50,
    "rating": 4.7,
    "ratingCount": "2.1k",
    "sizes": [
      "36",
      "37",
      "38",
      "39"
    ],
    "image": "https://images.unsplash.com/photo-1549298916-f52d724204b4?auto=format&fit=crop&w=900&q=80",
    "description": "Statement tan suede criss-cross tie-up gladiator heels sandals with tall stiletto height.",
    "inStock": true,
    "badge": "HOT SELLER"
  },
  {
    "id": 116,
    "brand": "Lumora",
    "name": "Women Matte Black Leather Professional Office Pumps Heels",
    "category": "Footwear",
    "price": 1999,
    "originalPrice": 3999,
    "discountPercent": 50,
    "rating": 4.6,
    "ratingCount": "1.7k",
    "sizes": [
      "36",
      "37",
      "38",
      "39",
      "40"
    ],
    "image": "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=900&q=80",
    "description": "Professional mid-height block heel pumps in premium matte black genuine leather.",
    "inStock": true,
    "badge": "WORKWEAR"
  },
  {
    "id": 117,
    "brand": "Trendora",
    "name": "Women Ivory Silk Pearl-Embellished Strappy Bridal Block Heels",
    "category": "Footwear",
    "price": 2799,
    "originalPrice": 5999,
    "discountPercent": 53,
    "rating": 4.8,
    "ratingCount": "2.9k",
    "sizes": [
      "36",
      "37",
      "38",
      "39"
    ],
    "image": "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=80",
    "description": "Ivory silk satin sandals adorned with hand-stitched faux pearls and sturdy block heel.",
    "inStock": true,
    "badge": "WEDDING COLLECTION"
  },
  {
    "id": 118,
    "brand": "UrbanCart",
    "name": "Men Zippered Ankle Activewear Trackpants",
    "category": "Men",
    "price": 1299,
    "originalPrice": 2699,
    "discountPercent": 51,
    "rating": 4.7,
    "ratingCount": "3.1k",
    "sizes": [
      "30",
      "32",
      "34",
      "36"
    ],
    "image": "https://images.unsplash.com/photo-1483721063962-d278b87431e2?auto=format&fit=crop&w=900&q=80",
    "description": "Charcoal gray stretchable gym workout trackpants by UrbanCart with ankle zippers.",
    "inStock": true,
    "badge": "TRACKPANTS"
  },
  {
    "id": 119,
    "brand": "Shopora",
    "name": "Men Tapered Fit Dark Wash Stretchable Denim Jeans",
    "category": "Men",
    "price": 1699,
    "originalPrice": 3499,
    "discountPercent": 51,
    "rating": 4.6,
    "ratingCount": "3.5k",
    "sizes": [
      "30",
      "32",
      "34",
      "36",
      "38"
    ],
    "image": "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80",
    "description": "Deep indigo dark wash tapered stretchable denim jeans by Shopora with 5 pockets and zip fly.",
    "inStock": true,
    "badge": "BESTSELLER"
  },
  {
    "id": 120,
    "brand": "Trendora",
    "name": "Men Relaxed Fit Wide Leg Vintage Blue Denim Jeans",
    "category": "Men",
    "price": 1899,
    "originalPrice": 3999,
    "discountPercent": 52,
    "rating": 4.7,
    "ratingCount": "4.1k",
    "sizes": [
      "30",
      "32",
      "34",
      "36"
    ],
    "image": "https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=900&q=80",
    "description": "90s aesthetic streetwear wide leg relaxed fit jeans by Trendora in faded vintage wash.",
    "inStock": true,
    "badge": "TRENDING"
  },
  {
    "id": 121,
    "brand": "UrbanCart",
    "name": "Men Jet Black Super Skinny Stretchable Denim Jeans",
    "category": "Men",
    "price": 1599,
    "originalPrice": 3299,
    "discountPercent": 51,
    "rating": 4.5,
    "ratingCount": "2.8k",
    "sizes": [
      "28",
      "30",
      "32",
      "34",
      "36"
    ],
    "image": "https://images.unsplash.com/photo-1542272604-780c36856d64?auto=format&fit=crop&w=900&q=80",
    "description": "Sleek pitch black high-stretch skinny jeans by UrbanCart, non-fading denim fabric.",
    "inStock": true,
    "badge": "MUST HAVE"
  },
  {
    "id": 122,
    "brand": "BuyNest",
    "name": "Men Bootcut Flare Fit Retro Faded Denim Jeans",
    "category": "Men",
    "price": 1799,
    "originalPrice": 3699,
    "discountPercent": 51,
    "rating": 4.4,
    "ratingCount": "1.9k",
    "sizes": [
      "30",
      "32",
      "34",
      "36"
    ],
    "image": "https://images.unsplash.com/photo-1584370848010-d7fe6bc767ec?auto=format&fit=crop&w=900&q=80",
    "description": "Classic Western bootcut jeans with subtle whiskering and knee abrasion details.",
    "inStock": true,
    "badge": "RETRO STYLE"
  },
  {
    "id": 123,
    "brand": "Velora",
    "name": "Men Heavyweight Selvedge Raw Denim Straight Fit Jeans",
    "category": "Men",
    "price": 2299,
    "originalPrice": 4999,
    "discountPercent": 54,
    "rating": 4.8,
    "ratingCount": "3.2k",
    "sizes": [
      "30",
      "32",
      "34",
      "36",
      "38"
    ],
    "image": "https://images.unsplash.com/photo-1605518216938-7c31b7b14ad0?auto=format&fit=crop&w=900&q=80",
    "description": "Premium 14oz selvedge raw unwashed indigo jeans by Velora with red line selvedge cuff.",
    "inStock": true,
    "badge": "PREMIUM SELVEDGE"
  },
  {
    "id": 124,
    "brand": "NovaMart",
    "name": "Men Acid Wash Heavily Distressed Biker Denim Jeans",
    "category": "Men",
    "price": 1999,
    "originalPrice": 4299,
    "discountPercent": 53,
    "rating": 4.6,
    "ratingCount": "2.4k",
    "sizes": [
      "30",
      "32",
      "34",
      "36"
    ],
    "image": "https://images.unsplash.com/photo-1511105612320-2e62a04dd044?auto=format&fit=crop&w=900&q=80",
    "description": "Edgy acid wash gray biker denim jeans featuring ribbed knee panels and ripped details.",
    "inStock": true,
    "badge": "STREETWEAR"
  },
  {
    "id": 125,
    "brand": "Shopora",
    "name": "Men Light Ice Blue Wash Slim Fit Stretch Denim Jeans",
    "category": "Men",
    "price": 1399,
    "originalPrice": 2899,
    "discountPercent": 51,
    "rating": 4.5,
    "ratingCount": "3.7k",
    "sizes": [
      "28",
      "30",
      "32",
      "34",
      "36"
    ],
    "image": "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=900&q=80",
    "description": "Summer ice blue light wash stretchable jeans by Shopora with clean hem.",
    "inStock": true,
    "badge": "SUMMER ESSENTIAL"
  },
  {
    "id": 126,
    "brand": "TechVision",
    "name": "TCL 55 inch Ultra HD 4K Smart QLED TV",
    "category": "Electronics",
    "subcategory": "Televisions",
    "price": 38999,
    "originalPrice": 74990,
    "discountPercent": 48,
    "rating": 4.6,
    "ratingCount": "5.4k",
    "sizes": ["55 Inch", "65 Inch"],
    "image": "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=900&q=80",
    "description": "55-inch 4K QLED Smart TV with Dolby Atmos audio, HDR10+, Hands-Free Voice Control and Bezel-Less Metallic Design.",
    "inStock": true,
    "badge": "SMART TV"
  },
  {
    "id": 127,
    "brand": "Crompton",
    "name": "Crompton 25L Digital Storage Water Heater Geyser",
    "category": "Electronics",
    "subcategory": "Water Heaters & Geysers",
    "price": 6999,
    "originalPrice": 14999,
    "discountPercent": 53,
    "rating": 4.5,
    "ratingCount": "2.1k",
    "sizes": ["15 Litres", "25 Litres"],
    "image": "https://images.unsplash.com/photo-1542013936693-884638332954?auto=format&fit=crop&w=900&q=80",
    "description": "5-star rated 25L storage geyser with digital temperature display, anti-rust nano-polymer coated tank, and fast heating element.",
    "inStock": true,
    "badge": "TOP RATED"
  },
  {
    "id": 128,
    "brand": "LG",
    "name": "LG 1.5 Ton 5 Star AI Dual Inverter Split AC",
    "category": "Electronics",
    "subcategory": "Air Conditioners",
    "price": 36490,
    "originalPrice": 68990,
    "discountPercent": 47,
    "rating": 4.7,
    "ratingCount": "8.9k",
    "sizes": ["1.0 Ton", "1.5 Ton", "2.0 Ton"],
    "image": "/images/lg_split_ac_unit.png",
    "description": "Super convertible 6-in-1 cooling inverter split air conditioner with 4-way swing, HD filter, and anti-virus protection.",
    "inStock": true,
    "badge": "5 STAR ENERGY"
  },
  {
    "id": 129,
    "brand": "Samsung",
    "name": "Samsung 340L Frost Free Double Door Refrigerator",
    "category": "Electronics",
    "subcategory": "Refrigerators",
    "price": 31990,
    "originalPrice": 52990,
    "discountPercent": 40,
    "rating": 4.6,
    "ratingCount": "4.3k",
    "sizes": ["250L", "340L", "420L"],
    "image": "/images/samsung_refrigerator.png",
    "description": "Convertible 5-in-1 double door refrigerator with digital inverter technology, twin cooling plus, and stainless steel finish.",
    "inStock": true,
    "badge": "BESTSELLER"
  },
  {
    "id": 130,
    "brand": "Bosch",
    "name": "Bosch 8 kg Fully Automatic Front Load Washing Machine",
    "category": "Electronics",
    "subcategory": "Washing Machines",
    "price": 34990,
    "originalPrice": 57990,
    "discountPercent": 40,
    "rating": 4.8,
    "ratingCount": "6.7k",
    "sizes": ["7 kg", "8 kg", "9 kg"],
    "image": "/images/bosch_washing_machine.png",
    "description": "EcoSilence Drive motor washing machine with anti-tangle feature, 1200 RPM spin speed, and hygiene steam technology.",
    "inStock": true,
    "badge": "PREMIUM WASH"
  },
  {
    "id": 131,
    "brand": "IFB",
    "name": "IFB 28L Convection Microwave Oven with Grill",
    "category": "Electronics",
    "subcategory": "Microwave Ovens",
    "price": 12490,
    "originalPrice": 19990,
    "discountPercent": 38,
    "rating": 4.4,
    "ratingCount": "3.2k",
    "sizes": ["20L", "28L", "32L"],
    "image": "https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?auto=format&fit=crop&w=900&q=80",
    "description": "28 Litre multi-stage cooking convection microwave with 110 auto-cook menus, steam clean, and stainless steel cavity.",
    "inStock": true,
    "badge": "AUTO-COOK"
  },
  {
    "id": 132,
    "brand": "Dyson",
    "name": "Dyson V12 Cordless Vacuum Cleaner with HEPA Filter",
    "category": "Electronics",
    "subcategory": "Vacuum Cleaners",
    "price": 42900,
    "originalPrice": 55900,
    "discountPercent": 23,
    "rating": 4.9,
    "ratingCount": "1.8k",
    "sizes": ["Standard"],
    "image": "/images/dyson_vacuum_cleaner.png",
    "description": "Lightweight cordless stick vacuum cleaner with laser illumination, root cyclone technology, and 60 minutes run time.",
    "inStock": true,
    "badge": "HIGH TECH"
  },
  {
    "id": 133,
    "brand": "Philips",
    "name": "Philips Digital Air Fryer 4.5L with Rapid Air Tech",
    "category": "Electronics",
    "subcategory": "Air Fryers",
    "price": 7999,
    "originalPrice": 14995,
    "discountPercent": 47,
    "rating": 4.6,
    "ratingCount": "9.1k",
    "sizes": ["4.5L", "6.2L"],
    "image": "/images/philips_air_fryer.png",
    "description": "Healthy oil-free digital air fryer with touchscreen control, 90% less fat technology, and 7 preset cooking modes.",
    "inStock": true,
    "badge": "HEALTHY LIVING"
  },
  {
    "id": 134,
    "brand": "Philips",
    "name": "Philips 1.8L Electric Glass Tea Kettle with LED Light",
    "category": "Electronics",
    "subcategory": "Electric Kettles",
    "price": 1899,
    "originalPrice": 3499,
    "discountPercent": 46,
    "rating": 4.5,
    "ratingCount": "4.7k",
    "sizes": ["1.8L"],
    "image": "/images/philips_electric_kettle.png",
    "description": "Transparent borosilicate glass electric kettle with blue LED illumination, auto shut-off, and 1500W rapid boiling.",
    "inStock": true,
    "badge": "KITCHEN ESSENTIAL"
  },
  {
    "id": 135,
    "brand": "Exide",
    "name": "Exide Pure Sine Wave Home Inverter with 150Ah Battery",
    "category": "Electronics",
    "subcategory": "Inverters & Batteries",
    "price": 18490,
    "originalPrice": 28990,
    "discountPercent": 36,
    "rating": 4.6,
    "ratingCount": "2.8k",
    "sizes": ["150Ah", "200Ah"],
    "image": "/images/exide_inverter_battery.png",
    "description": "Heavy duty 1100VA pure sine wave inverter paired with 150Ah tall tubular battery for uninterrupted power backup.",
    "inStock": true,
    "badge": "POWER BACKUP"
  },
  {
    "id": 136,
    "brand": "Crompton",
    "name": "Crompton Enerion Silent BLDC Ceiling Fan with Remote",
    "category": "Electronics",
    "subcategory": "Ceiling Fans",
    "price": 3499,
    "originalPrice": 6299,
    "discountPercent": 44,
    "rating": 4.7,
    "ratingCount": "5.2k",
    "sizes": ["1200mm"],
    "image": "https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=900&q=80",
    "description": "Energy saving 28W BLDC motor ceiling fan with smart remote control, sleep timer, and aerodynamically balanced blades.",
    "inStock": true,
    "badge": "ENERGY SAVER"
  },
  {
    "id": 137,
    "brand": "Dyson",
    "name": "Dyson Pure Cool HEPA Air Purifier & Fan",
    "category": "Electronics",
    "subcategory": "Air Purifiers",
    "price": 29900,
    "originalPrice": 39900,
    "discountPercent": 25,
    "rating": 4.8,
    "ratingCount": "3.4k",
    "sizes": ["Standard"],
    "image": "/images/dyson_air_purifier.png",
    "description": "Captures 99.95% of ultrafine pollutants and allergens with 360-degree glass HEPA filter and real-time air quality monitoring.",
    "inStock": true,
    "badge": "AIR QUALITY"
  },
  {
    "id": 138,
    "brand": "Delonghi",
    "name": "Delonghi Dedica Pump Espresso Coffee Machine",
    "category": "Electronics",
    "subcategory": "Coffee Machines",
    "price": 19990,
    "originalPrice": 27990,
    "discountPercent": 29,
    "rating": 4.7,
    "ratingCount": "1.9k",
    "sizes": ["Standard"],
    "image": "/images/delonghi_espresso_machine.png",
    "description": "15-bar professional pressure espresso maker with manual milk frother for rich cappuccinos and lattes.",
    "inStock": true,
    "badge": "BARISTA SELECTION"
  },
  {
    "id": 139,
    "brand": "Sony",
    "name": "Sony HT-S20R 5.1ch Dolby Digital Soundbar",
    "category": "Electronics",
    "subcategory": "Soundbars & Audio",
    "price": 17990,
    "originalPrice": 24990,
    "discountPercent": 28,
    "rating": 4.7,
    "ratingCount": "12.4k",
    "sizes": ["5.1 Surround"],
    "image": "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=900&q=80",
    "description": "400W real 5.1 channel surround soundbar with subwoofer, rear speakers, Bluetooth streaming, and HDMI ARC.",
    "inStock": true,
    "badge": "CINEMATIC SOUND"
  },
  {
    "id": 140,
    "brand": "Sony",
    "name": "Sony WH-1000XM5 Wireless Noise Cancelling Headphones",
    "category": "Electronics",
    "subcategory": "Headphones & Audio",
    "price": 26990,
    "originalPrice": 34990,
    "discountPercent": 23,
    "rating": 4.9,
    "ratingCount": "15.8k",
    "sizes": ["Standard"],
    "image": "/images/sony_headphones.png",
    "description": "Industry leading active noise cancellation with 8 microphones, 30 hours battery life, and crystal clear hands-free calls.",
    "inStock": true,
    "badge": "AUDIO KING"
  },
  {
    "id": 141,
    "brand": "Sony",
    "name": "Sony Bravia 65 inch 4K Ultra HD Smart OLED TV",
    "category": "Electronics",
    "subcategory": "Televisions",
    "price": 134990,
    "originalPrice": 199990,
    "discountPercent": 33,
    "rating": 4.9,
    "ratingCount": "3.8k",
    "sizes": ["55 Inch", "65 Inch", "77 Inch"],
    "image": "https://images.unsplash.com/photo-1509281373149-e957c6296406?auto=format&fit=crop&w=900&q=80",
    "description": "Flagship 65-inch OLED 4K Smart TV with Cognitive Processor XR, Acoustic Surface Audio+, and Dolby Vision HDR.",
    "inStock": true,
    "badge": "OLED 4K"
  },
  {
    "id": 142,
    "brand": "Samsung",
    "name": "Samsung 43 inch Crystal 4K UHD Smart LED TV",
    "category": "Electronics",
    "subcategory": "Televisions",
    "price": 28990,
    "originalPrice": 47900,
    "discountPercent": 39,
    "rating": 4.5,
    "ratingCount": "7.1k",
    "sizes": ["43 Inch", "50 Inch"],
    "image": "https://images.unsplash.com/photo-1461151304267-38535e780c79?auto=format&fit=crop&w=900&q=80",
    "description": "43-inch Crystal Processor 4K UHD Smart TV with PurColor, Motion Xcelerator, and Q-Symphony sound compatibility.",
    "inStock": true,
    "badge": "CRYSTAL 4K"
  },
  {
    "id": 143,
    "brand": "JBL",
    "name": "JBL Bar 9.1 Wireless Surround Soundbar with Dolby Atmos",
    "category": "Electronics",
    "subcategory": "Soundbars & Audio",
    "price": 64990,
    "originalPrice": 89990,
    "discountPercent": 28,
    "rating": 4.8,
    "ratingCount": "2.4k",
    "sizes": ["9.1 Surround"],
    "image": "https://images.unsplash.com/photo-1543512214-318c7553f230?auto=format&fit=crop&w=900&q=80",
    "description": "820W 3D spatial surround soundbar with detachable wireless rear speakers and 10-inch wireless subwoofer.",
    "inStock": true,
    "badge": "DOLBY ATMOS"
  },
  {
    "id": 144,
    "brand": "Bose",
    "name": "Bose QuietComfort 45 Wireless Noise Cancelling Headphones",
    "category": "Electronics",
    "subcategory": "Headphones & Audio",
    "price": 24990,
    "originalPrice": 32900,
    "discountPercent": 24,
    "rating": 4.8,
    "ratingCount": "8.5k",
    "sizes": ["Standard"],
    "image": "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=80",
    "description": "Iconic quiet noise cancelling headphones with TriPort acoustic architecture, Aware Mode, and 24 hours battery life.",
    "inStock": true,
    "badge": "NOISE CANCELLING"
  },
  {
    "id": 145,
    "brand": "Apple",
    "name": "Apple AirPods Pro 2nd Gen Wireless Noise Cancelling Earbuds",
    "category": "Electronics",
    "subcategory": "Headphones & Audio",
    "price": 21990,
    "originalPrice": 26900,
    "discountPercent": 18,
    "rating": 4.9,
    "ratingCount": "21.3k",
    "sizes": ["Standard"],
    "image": "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=900&q=80",
    "description": "H2 chip powered active noise cancellation earbuds with Adaptive Audio, Personalized Spatial Audio, and MagSafe Case.",
    "inStock": true,
    "badge": "PRO AUDIO"
  },
  {
    "id": 146,
    "brand": "Daikin",
    "name": "Daikin 1.5 Ton 5 Star Inverter Split AC",
    "category": "Electronics",
    "subcategory": "Air Conditioners",
    "price": 38990,
    "originalPrice": 58400,
    "discountPercent": 33,
    "rating": 4.7,
    "ratingCount": "11.2k",
    "sizes": ["1.0 Ton", "1.5 Ton"],
    "image": "/images/daikin_split_ac_unit.png",
    "description": "5-star 3D airflow inverter split air conditioner with PM 2.5 filter, Dew Clean technology, and 100% copper condenser.",
    "inStock": true,
    "badge": "5 STAR"
  },
  {
    "id": 147,
    "brand": "Whirlpool",
    "name": "Whirlpool 265L 3 Star Inverter Frost Free Double Door Refrigerator",
    "category": "Electronics",
    "subcategory": "Refrigerators",
    "price": 24990,
    "originalPrice": 36800,
    "discountPercent": 32,
    "rating": 4.5,
    "ratingCount": "5.6k",
    "sizes": ["265L", "300L"],
    "image": "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=900&q=80",
    "description": "6th Sense Intellifresh technology double door fridge with Microblock technology and 15 days garden freshness.",
    "inStock": true,
    "badge": "FROST FREE"
  },
  {
    "id": 148,
    "brand": "Haier",
    "name": "Haier 570L Side by Side Smart Refrigerator",
    "category": "Electronics",
    "subcategory": "Refrigerators",
    "price": 56990,
    "originalPrice": 99990,
    "discountPercent": 43,
    "rating": 4.6,
    "ratingCount": "3.1k",
    "sizes": ["570L"],
    "image": "https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?auto=format&fit=crop&w=900&q=80",
    "description": "Ultra spacious side-by-side refrigerator with 90-degree door opening, digital control panel, and twin inverter technology.",
    "inStock": true,
    "badge": "SIDE BY SIDE"
  },
  {
    "id": 149,
    "brand": "Samsung",
    "name": "Samsung 7 kg Fully Automatic Top Load Washing Machine",
    "category": "Electronics",
    "subcategory": "Washing Machines",
    "price": 16990,
    "originalPrice": 24500,
    "discountPercent": 31,
    "rating": 4.6,
    "ratingCount": "9.4k",
    "sizes": ["6.5 kg", "7.0 kg"],
    "image": "https://images.unsplash.com/photo-1582735689369-4fe89db7114c?auto=format&fit=crop&w=900&q=80",
    "description": "Ecobubble top load washer with Digital Inverter Motor, Magic Filter, and Soft Closing toughened glass door.",
    "inStock": true,
    "badge": "TOP LOAD"
  },
  {
    "id": 150,
    "brand": "LG",
    "name": "LG 9 kg 5 Star AI Direct Drive Front Load Washing Machine",
    "category": "Electronics",
    "subcategory": "Washing Machines",
    "price": 38990,
    "originalPrice": 56990,
    "discountPercent": 31,
    "rating": 4.8,
    "ratingCount": "4.9k",
    "sizes": ["8.0 kg", "9.0 kg"],
    "image": "https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?auto=format&fit=crop&w=900&q=80",
    "description": "AI Direct Drive front load washing machine with 6 Motion DD technology, Steam Wash, and Wi-Fi ThinQ smart control.",
    "inStock": true,
    "badge": "AI DIRECT DRIVE"
  },
  {
    "id": 151,
    "brand": "Samsung",
    "name": "Samsung 23L Solo Microwave Oven",
    "category": "Electronics",
    "subcategory": "Microwave Ovens",
    "price": 6490,
    "originalPrice": 9990,
    "discountPercent": 35,
    "rating": 4.5,
    "ratingCount": "6.8k",
    "sizes": ["23L"],
    "image": "https://images.unsplash.com/photo-1586208958839-06c17cacdf08?auto=format&fit=crop&w=900&q=80",
    "description": "Triple Distribution System solo microwave with ceramic enamel cavity, quick defrost, and eco mode energy savings.",
    "inStock": true,
    "badge": "SOLO MICROWAVE"
  },
  {
    "id": 152,
    "brand": "Havells",
    "name": "Havells Air Fryer Pro 5.5L Digital",
    "category": "Electronics",
    "subcategory": "Air Fryers",
    "price": 8490,
    "originalPrice": 14995,
    "discountPercent": 43,
    "rating": 4.6,
    "ratingCount": "2.9k",
    "sizes": ["5.5L"],
    "image": "https://images.unsplash.com/photo-1584992236310-6edddc08acff?auto=format&fit=crop&w=900&q=80",
    "description": "Air fryer with 360-degree air circulation, 8 auto presets, digital touch display, and non-stick dishwasher-safe basket.",
    "inStock": true,
    "badge": "AIR FRYER"
  },
  {
    "id": 153,
    "brand": "Prestige",
    "name": "Prestige 1.5L Stainless Steel Electric Kettle",
    "category": "Electronics",
    "subcategory": "Electric Kettles",
    "price": 899,
    "originalPrice": 1595,
    "discountPercent": 43,
    "rating": 4.4,
    "ratingCount": "18.2k",
    "sizes": ["1.5L"],
    "image": "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=900&q=80",
    "description": "1500W electric kettle with automatic cut-off, 360-degree swivel base, single-touch lid locking, and concealed heating element.",
    "inStock": true,
    "badge": "ELECTRIC KETTLE"
  },
  {
    "id": 154,
    "brand": "NutriBullet",
    "name": "NutriBullet 1000W High Speed Blender & Smoothie Maker",
    "category": "Electronics",
    "subcategory": "Blenders & Mixers",
    "price": 6990,
    "originalPrice": 11990,
    "discountPercent": 41,
    "rating": 4.7,
    "ratingCount": "5.1k",
    "sizes": ["Standard"],
    "image": "https://images.unsplash.com/photo-1570222094114-d054a817e56b?auto=format&fit=crop&w=900&q=80",
    "description": "Nutrient extractor blender with 1000W motor, cyclonic action extractor blades, and BPA-free Tritan cups.",
    "inStock": true,
    "badge": "BLENDER"
  },
  {
    "id": 155,
    "brand": "Philips",
    "name": "Philips 750W Juicer Mixer Grinder with 4 Jars",
    "category": "Electronics",
    "subcategory": "Blenders & Mixers",
    "price": 4290,
    "originalPrice": 6995,
    "discountPercent": 38,
    "rating": 4.6,
    "ratingCount": "12.7k",
    "sizes": ["750W"],
    "image": "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=900&q=80",
    "description": "Turbo motor 750W mixer grinder with leak-proof stainless steel jars, tough ABS body, and specialized blade design.",
    "inStock": true,
    "badge": "MIXER GRINDER"
  },
  {
    "id": 156,
    "brand": "Havells",
    "name": "Havells Monza EC 15L Storage Water Heater Geyser",
    "category": "Electronics",
    "subcategory": "Water Heaters & Geysers",
    "price": 8490,
    "originalPrice": 14290,
    "discountPercent": 40,
    "rating": 4.6,
    "ratingCount": "3.9k",
    "sizes": ["15 Litres", "25 Litres"],
    "image": "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=900&q=80",
    "description": "Feroglas coated storage water heater with Incoloy heating element, Whirlflow technology, and adjustable temperature knob.",
    "inStock": true,
    "badge": "GEYSER"
  },
  {
    "id": 157,
    "brand": "Eureka Forbes",
    "name": "Eureka Forbes Cordless Handheld Vacuum Cleaner",
    "category": "Electronics",
    "subcategory": "Vacuum Cleaners",
    "price": 4990,
    "originalPrice": 8990,
    "discountPercent": 44,
    "rating": 4.5,
    "ratingCount": "2.8k",
    "sizes": ["Standard"],
    "image": "https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=900&q=80",
    "description": "Compact handheld vacuum cleaner with HEPA filter, dual suction modes, washable dust cup, and versatile crevice tools.",
    "inStock": true,
    "badge": "VACUUM"
  },
  {
    "id": 158,
    "brand": "Mi",
    "name": "Mi Smart Air Purifier 4 with True HEPA Filter",
    "category": "Electronics",
    "subcategory": "Air Purifiers",
    "price": 13999,
    "originalPrice": 19999,
    "discountPercent": 30,
    "rating": 4.7,
    "ratingCount": "6.3k",
    "sizes": ["Standard"],
    "image": "https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=900&q=80",
    "description": "Smart air purifier with OLED touch display, 3-in-1 True HEPA filter, voice control with Alexa & Google Assistant, CADR 400m³/h.",
    "inStock": true,
    "badge": "AIR PURIFIER"
  },
  {
    "id": 159,
    "brand": "Luminous",
    "name": "Luminous Zelio 1100 Sine Wave Inverter with 150Ah Battery",
    "category": "Electronics",
    "subcategory": "Inverters & Batteries",
    "price": 17990,
    "originalPrice": 26900,
    "discountPercent": 33,
    "rating": 4.6,
    "ratingCount": "4.2k",
    "sizes": ["150Ah"],
    "image": "https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=900&q=80",
    "description": "Smart home inverter with 32-bit DSP processor, LED display for battery time, and 150Ah tubular battery for long backup.",
    "inStock": true,
    "badge": "INVERTER"
  },
  {
    "id": 160,
    "brand": "Atomberg",
    "name": "Atomberg Renesa 1200mm BLDC Smart Ceiling Fan with Remote",
    "category": "Electronics",
    "subcategory": "Ceiling Fans",
    "price": 3690,
    "originalPrice": 5790,
    "discountPercent": 36,
    "rating": 4.8,
    "ratingCount": "8.9k",
    "sizes": ["1200mm"],
    "image": "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=900&q=80",
    "description": "Super energy-efficient 28W BLDC ceiling fan with smart remote control, timer function, boost mode, and 3-year warranty.",
    "inStock": true,
    "badge": "BLDC FAN"
  },
  {
    "id": 161,
    "brand": "Instant Pot",
    "name": "Instant Pot Vortex 6-in-1 Air Fryer 5.7L",
    "category": "Electronics",
    "subcategory": "Air Fryers",
    "price": 9990,
    "originalPrice": 16990,
    "discountPercent": 41,
    "rating": 4.8,
    "ratingCount": "4.1k",
    "sizes": ["5.7L"],
    "image": "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=900&q=80",
    "description": "Smart 6-in-1 digital air fryer that roasts, bakes, reheats, and dehydrates with one-touch EvenCrisp technology.",
    "inStock": true,
    "badge": "6-IN-1 SMART"
  },
  {
    "id": 162,
    "brand": "Inalsa",
    "name": "Inalsa Nutri Fry Digital Air Fryer 4.2L",
    "category": "Electronics",
    "subcategory": "Air Fryers",
    "price": 4990,
    "originalPrice": 9995,
    "discountPercent": 50,
    "rating": 4.5,
    "ratingCount": "3.8k",
    "sizes": ["4.2L"],
    "image": "/images/philips_air_fryer.png",
    "description": "1400W oil-free air fryer with 8 preset cooking programs, digital control panel, and rapid air circulation.",
    "inStock": true,
    "badge": "VALUE CHOICE"
  },
  {
    "id": 163,
    "brand": "Pigeon",
    "name": "Pigeon Healthifry Digital Air Fryer 4.2L",
    "category": "Electronics",
    "subcategory": "Air Fryers",
    "price": 3499,
    "originalPrice": 6995,
    "discountPercent": 50,
    "rating": 4.4,
    "ratingCount": "7.3k",
    "sizes": ["4.2L"],
    "image": "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=900&q=80",
    "description": "360 degree high-speed air circulation technology for guilt-free crispy snacks with up to 85% less oil.",
    "inStock": true,
    "badge": "HEALTHY SNACK"
  },
  {
    "id": 164,
    "brand": "Voltas",
    "name": "Voltas 1.5 Ton 3 Star Adjustable Inverter Split AC",
    "category": "Electronics",
    "subcategory": "Air Conditioners",
    "price": 32990,
    "originalPrice": 55990,
    "discountPercent": 41,
    "rating": 4.5,
    "ratingCount": "14.2k",
    "sizes": ["1.5 Ton"],
    "image": "/images/lg_split_ac_unit.png",
    "description": "Adjustable 4-in-1 cooling mode split AC with anti-microbial filter, 100% copper condenser, and low noise operation.",
    "inStock": true,
    "badge": "BESTSELLER"
  },
  {
    "id": 165,
    "brand": "Panasonic",
    "name": "Panasonic 1.5 Ton 5 Star Wi-Fi Twin-Cool Inverter Split AC",
    "category": "Electronics",
    "subcategory": "Air Conditioners",
    "price": 39990,
    "originalPrice": 61400,
    "discountPercent": 35,
    "rating": 4.7,
    "ratingCount": "8.4k",
    "sizes": ["1.5 Ton"],
    "image": "/images/daikin_split_ac_unit.png",
    "description": "MirAIe app Wi-Fi voice controlled smart split AC with nanoe-G air purification filter and 7-in-1 convertible cooling.",
    "inStock": true,
    "badge": "SMART WI-FI"
  },
  {
    "id": 166,
    "brand": "LG",
    "name": "LG 242L 3 Star Smart Inverter Double Door Refrigerator",
    "category": "Electronics",
    "subcategory": "Refrigerators",
    "price": 25990,
    "originalPrice": 37090,
    "discountPercent": 30,
    "rating": 4.6,
    "ratingCount": "9.8k",
    "sizes": ["242L"],
    "image": "/images/samsung_refrigerator.png",
    "description": "Smart Inverter compressor double door fridge with Multi Air Flow cooling, toughened glass shelves, and moist balance crisper.",
    "inStock": true,
    "badge": "SMART INVERTER"
  },
  {
    "id": 167,
    "brand": "IFB",
    "name": "IFB 7 kg 5 Star Fully Automatic Front Load Washing Machine",
    "category": "Electronics",
    "subcategory": "Washing Machines",
    "price": 28990,
    "originalPrice": 42990,
    "discountPercent": 32,
    "rating": 4.7,
    "ratingCount": "5.4k",
    "sizes": ["7 kg"],
    "image": "/images/bosch_washing_machine.png",
    "description": "Triadic Pulsator front load washer with 2X Power Dual Steam wash, Aqua Energie water softener, and 3D Wash system.",
    "inStock": true,
    "badge": "STEAM WASH"
  },
  {
    "id": 168,
    "brand": "Morphy Richards",
    "name": "Morphy Richards Europa Espresso & Cappuccino Coffee Maker",
    "category": "Electronics",
    "subcategory": "Coffee Machines",
    "price": 5490,
    "originalPrice": 8995,
    "discountPercent": 39,
    "rating": 4.5,
    "ratingCount": "6.2k",
    "sizes": ["Standard"],
    "image": "/images/delonghi_espresso_machine.png",
    "description": "800W pump espresso and cappuccino coffee maker with turbo nozzle steam frother, heat resistant glass carafe, and removable drip tray.",
    "inStock": true,
    "badge": "CAPPUCCINO"
  },
  {
    "id": 169,
    "brand": "Havells",
    "name": "Havells Calido 1.2L Stainless Steel Electric Kettle",
    "category": "Electronics",
    "subcategory": "Electric Kettles",
    "price": 1490,
    "originalPrice": 2495,
    "discountPercent": 40,
    "rating": 4.5,
    "ratingCount": "3.1k",
    "sizes": ["1.2L"],
    "image": "/images/philips_electric_kettle.png",
    "description": "Double wall stainless steel body electric kettle with cool touch exterior, auto shut-off, and dry boil protection.",
    "inStock": true,
    "badge": "COOL TOUCH"
  },
  {
    "id": 170,
    "brand": "Coway",
    "name": "Coway Mighty HEPA Air Purifier AP-1512HH",
    "category": "Electronics",
    "subcategory": "Air Purifiers",
    "price": 14990,
    "originalPrice": 23990,
    "discountPercent": 37,
    "rating": 4.8,
    "ratingCount": "7.9k",
    "sizes": ["Standard"],
    "image": "/images/dyson_air_purifier.png",
    "description": "4-stage filtration True HEPA air purifier with eco mode, real-time pollution sensor indicator light, and washable pre-filter.",
    "inStock": true,
    "badge": "HEPA KING"
  },
  {
    "id": 171,
    "brand": "Microtek",
    "name": "Microtek Luxe Sine Wave Inverter with 160Ah Battery",
    "category": "Electronics",
    "subcategory": "Inverters & Batteries",
    "price": 16990,
    "originalPrice": 25990,
    "discountPercent": 34,
    "rating": 4.6,
    "ratingCount": "3.5k",
    "sizes": ["160Ah"],
    "image": "/images/exide_inverter_battery.png",
    "description": "Smart digital microcontroller inverter with ultra-fast battery charging system and heavy duty tubular battery backup.",
    "inStock": true,
    "badge": "FAST CHARGE"
  },
  {
    "id": 172,
    "brand": "Orient Electric",
    "name": "Orient Electric BLDC Energy Saving Ceiling Fan",
    "category": "Electronics",
    "subcategory": "Ceiling Fans",
    "price": 3290,
    "originalPrice": 5490,
    "discountPercent": 40,
    "rating": 4.6,
    "ratingCount": "6.1k",
    "sizes": ["1200mm"],
    "image": "https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=900&q=80",
    "description": "Super efficient 26W BLDC motor ceiling fan with smart remote control and silent operation.",
    "inStock": true,
    "badge": "ENERGY EFFICIENT"
  },
  {
    "id": 174,
    "brand": "Apple",
    "name": "Apple Watch Series 9 GPS 45mm Smartwatch",
    "category": "Accessories",
    "subcategory": "Watches",
    "price": 41900,
    "originalPrice": 44900,
    "discountPercent": 7,
    "rating": 4.9,
    "ratingCount": "12.8k",
    "sizes": ["41mm", "45mm"],
    "image": "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=80",
    "description": "S9 SiP powered smartwatch with double tap gesture, brighter Always-On Retina display, advanced health tracking, and ECG.",
    "inStock": true,
    "badge": "APPLE WATCH"
  },
  {
    "id": 175,
    "brand": "Samsung",
    "name": "Samsung Galaxy Watch 6 Bluetooth 44mm",
    "category": "Accessories",
    "subcategory": "Watches",
    "price": 26999,
    "originalPrice": 36999,
    "discountPercent": 27,
    "rating": 4.7,
    "ratingCount": "8.3k",
    "sizes": ["40mm", "44mm"],
    "image": "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=900&q=80",
    "description": "Sapphire crystal glass smartwatch with BIA body composition analysis, personalized heart rate zones, and sleep coaching.",
    "inStock": true,
    "badge": "GALAXY WATCH"
  },
  {
    "id": 176,
    "brand": "Fossil",
    "name": "Fossil Gen 6 Stainless Steel Touchscreen Smartwatch",
    "category": "Accessories",
    "subcategory": "Watches",
    "price": 18495,
    "originalPrice": 24995,
    "discountPercent": 26,
    "rating": 4.5,
    "ratingCount": "4.2k",
    "sizes": ["44mm"],
    "image": "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&q=80",
    "description": "Snapdragon Wear 4100+ smartwatch with SPO2 blood oxygen tracking, rapid charging, and classic stainless steel bracelet.",
    "inStock": true,
    "badge": "LUXURY SMART"
  },
  {
    "id": 177,
    "brand": "Titan",
    "name": "Titan Regalia Premium Analog Gold Quartz Watch",
    "category": "Accessories",
    "subcategory": "Watches",
    "price": 8995,
    "originalPrice": 12995,
    "discountPercent": 31,
    "rating": 4.8,
    "ratingCount": "15.1k",
    "sizes": ["Standard"],
    "image": "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=900&q=80",
    "description": "Classic champagne gold dial analog watch with stainless steel strap, date display, and 50m water resistance.",
    "inStock": true,
    "badge": "ANALOG CLASSIC"
  },
  {
    "id": 178,
    "brand": "Casio",
    "name": "Casio G-Shock Tough Solar Analog-Digital Sport Watch",
    "category": "Accessories",
    "subcategory": "Watches",
    "price": 11995,
    "originalPrice": 14995,
    "discountPercent": 20,
    "rating": 4.8,
    "ratingCount": "19.4k",
    "sizes": ["Standard"],
    "image": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
    "description": "Shock resistant 200m water resistant Tough Solar powered watch with Bluetooth smartphone link and world time.",
    "inStock": true,
    "badge": "G-SHOCK"
  },
  {
    "id": 179,
    "brand": "Boat",
    "name": "Boat Wave Call Smartwatch with Bluetooth Calling",
    "category": "Accessories",
    "subcategory": "Watches",
    "price": 1799,
    "originalPrice": 7990,
    "discountPercent": 77,
    "rating": 4.4,
    "ratingCount": "25.6k",
    "sizes": ["1.69 Inch"],
    "image": "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=900&q=80",
    "description": "HD curved display smartwatch with dial pad, 550 nits brightness, 100+ sports modes, and IP68 water resistance.",
    "inStock": true,
    "badge": "BESTSELLER"
  },
  {
    "id": 180,
    "brand": "Ray-Ban",
    "name": "Ray-Ban Classic Polarized Aviator Sunglasses",
    "category": "Accessories",
    "subcategory": "Sunglasses",
    "price": 8990,
    "originalPrice": 10990,
    "discountPercent": 18,
    "rating": 4.9,
    "ratingCount": "9.7k",
    "sizes": ["Medium", "Large"],
    "image": "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80",
    "description": "Timeless metal frame G-15 green polarized lens aviator sunglasses with 100% UV400 protection.",
    "inStock": true,
    "badge": "RAY-BAN AVIATOR"
  },
  {
    "id": 181,
    "brand": "Ray-Ban",
    "name": "Ray-Ban Wayfarer Classic Black Sunglasses",
    "category": "Accessories",
    "subcategory": "Sunglasses",
    "price": 7990,
    "originalPrice": 9990,
    "discountPercent": 20,
    "rating": 4.8,
    "ratingCount": "14.2k",
    "sizes": ["Medium"],
    "image": "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=900&q=80",
    "description": "Iconic square black acetate frame wayfarer sunglasses with crystal green lenses and classic hinge details.",
    "inStock": true,
    "badge": "WAYFARER"
  },
  {
    "id": 182,
    "brand": "Oakley",
    "name": "Oakley Holbrook Square Polarized Sport Sunglasses",
    "category": "Accessories",
    "subcategory": "Sunglasses",
    "price": 9490,
    "originalPrice": 12490,
    "discountPercent": 24,
    "rating": 4.7,
    "ratingCount": "6.1k",
    "sizes": ["Standard"],
    "image": "https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&fit=crop&w=900&q=80",
    "description": "O Matter stress resistant frame sunglasses with Prizm lens technology for enhanced color and contrast.",
    "inStock": true,
    "badge": "PRIZM LENS"
  },
  {
    "id": 183,
    "brand": "Fastrack",
    "name": "Fastrack UV Protected Round Unisex Sunglasses",
    "category": "Accessories",
    "subcategory": "Sunglasses",
    "price": 1299,
    "originalPrice": 2499,
    "discountPercent": 48,
    "rating": 4.5,
    "ratingCount": "18.3k",
    "sizes": ["Medium"],
    "image": "https://images.unsplash.com/photo-1508296695146-257a814070b4?auto=format&fit=crop&w=900&q=80",
    "description": "Trendy round lightweight metal frame sunglasses with gradient polycarbonate lenses and 100% UV protection.",
    "inStock": true,
    "badge": "POPULAR STYLE"
  },
  {
    "id": 184,
    "brand": "Vincent Chase",
    "name": "Vincent Chase Polarized Clubmaster Sunglasses",
    "category": "Accessories",
    "subcategory": "Sunglasses",
    "price": 1499,
    "originalPrice": 3999,
    "discountPercent": 62,
    "rating": 4.6,
    "ratingCount": "7.8k",
    "sizes": ["Medium"],
    "image": "https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?auto=format&fit=crop&w=900&q=80",
    "description": "Retro clubmaster browline sunglasses with unbreakable TR90 material and polarized anti-glare lenses.",
    "inStock": true,
    "badge": "CLUBMASTER"
  },
  {
    "id": 185,
    "brand": "Sennheiser",
    "name": "Sennheiser Momentum 4 Wireless Noise Cancelling Headphones",
    "category": "Electronics",
    "subcategory": "Headphones & Audio",
    "price": 27990,
    "originalPrice": 34990,
    "discountPercent": 20,
    "rating": 4.9,
    "ratingCount": "4.6k",
    "sizes": ["Standard"],
    "image": "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=900&q=80",
    "description": "Audiophile grade 42mm transducer sound with Adaptive Noise Cancellation and 60-hour battery life.",
    "inStock": true,
    "badge": "AUDIOPHILE"
  },
  {
    "id": 186,
    "brand": "Boat",
    "name": "Boat Airdopes 141 TWS Earbuds with 42H Playback",
    "category": "Electronics",
    "subcategory": "Headphones & Audio",
    "price": 1299,
    "originalPrice": 4490,
    "discountPercent": 71,
    "rating": 4.5,
    "ratingCount": "89.4k",
    "sizes": ["Standard"],
    "image": "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80",
    "description": "True wireless earbuds with 8mm drivers, ENx environmental noise cancellation technology, and ASAP charge.",
    "inStock": true,
    "badge": "TOP SELLER"
  },
  {
    "id": 187,
    "brand": "JBL",
    "name": "JBL Tune 760NC Wireless Over-Ear Active Noise Cancelling Headphones",
    "category": "Electronics",
    "subcategory": "Headphones & Audio",
    "price": 5499,
    "originalPrice": 7999,
    "discountPercent": 31,
    "rating": 4.6,
    "ratingCount": "14.1k",
    "sizes": ["Standard"],
    "image": "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=80",
    "description": "Pure Bass sound wireless active noise cancelling headphones with multi-point connection and 35H battery.",
    "inStock": true,
    "badge": "JBL BASS"
  },
  {
    "id": 188,
    "brand": "Fossil",
    "name": "Fossil Women Soft Leather Crossbody Sling Bag",
    "category": "Accessories",
    "subcategory": "Clutches & Slings",
    "price": 4995,
    "originalPrice": 8995,
    "discountPercent": 44,
    "rating": 4.8,
    "ratingCount": "5.6k",
    "sizes": ["Standard"],
    "image": "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80",
    "description": "Genuine soft grained leather crossbody sling bag with adjustable strap, magnetic snap closure, and internal zip pockets.",
    "inStock": true,
    "badge": "LEATHER SLING"
  },
  {
    "id": 189,
    "brand": "Lavie",
    "name": "Lavie Women Quilted Mini Chain Sling Bag",
    "category": "Accessories",
    "subcategory": "Clutches & Slings",
    "price": 1499,
    "originalPrice": 3499,
    "discountPercent": 57,
    "rating": 4.6,
    "ratingCount": "9.2k",
    "sizes": ["Standard"],
    "image": "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=900&q=80",
    "description": "Chic quilted faux leather mini sling bag featuring gold-tone chain shoulder strap and turn-lock clasp.",
    "inStock": true,
    "badge": "PARTY SLING"
  },
  {
    "id": 190,
    "brand": "Baggit",
    "name": "Baggit Women Casual Canvas Travel Crossbody Sling Bag",
    "category": "Accessories",
    "subcategory": "Clutches & Slings",
    "price": 1199,
    "originalPrice": 2499,
    "discountPercent": 52,
    "rating": 4.5,
    "ratingCount": "7.8k",
    "sizes": ["Standard"],
    "image": "https://images.unsplash.com/photo-1605733513597-a8f8341084e6?auto=format&fit=crop&w=900&q=80",
    "description": "Durable water-resistant canvas travel sling bag with multi-zipper utility compartments and comfortable webbing strap.",
    "inStock": true,
    "badge": "DAILY TRAVEL"
  },
  {
    "id": 191,
    "brand": "Zouk",
    "name": "Zouk Printed Vegan Leather Round Sling Bag",
    "category": "Accessories",
    "subcategory": "Clutches & Slings",
    "price": 1699,
    "originalPrice": 3999,
    "discountPercent": 57,
    "rating": 4.7,
    "ratingCount": "11.4k",
    "sizes": ["Standard"],
    "image": "https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?auto=format&fit=crop&w=900&q=80",
    "description": "Handcrafted Indian ethnic motif printed 100% cruelty-free vegan leather circular sling bag.",
    "inStock": true,
    "badge": "VEGAN SLING"
  },
  {
    "id": 195,
    "brand": "Maybelline",
    "name": "Maybelline Superstay Liquid Lip Gloss & Matte Lip Color",
    "category": "Beauty",
    "subcategory": "Makeup & Lipstick",
    "price": 699,
    "originalPrice": 1299,
    "discountPercent": 46,
    "rating": 4.7,
    "ratingCount": "14.2k",
    "sizes": ["5ml"],
    "image": "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=80",
    "description": "Transfer-proof long lasting 16hr stay liquid lip gloss by Maybelline New York.",
    "inStock": true,
    "badge": "BESTSELLER"
  },
  {
    "id": 196,
    "brand": "L'Oreal",
    "name": "L'Oreal Paris Hyaluronic Acid Hydrating Face Serum",
    "category": "Beauty",
    "subcategory": "Skincare & Serums",
    "price": 799,
    "originalPrice": 1499,
    "discountPercent": 47,
    "rating": 4.8,
    "ratingCount": "18.5k",
    "sizes": ["30ml"],
    "image": "https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&w=900&q=80",
    "description": "1.5% Pure Hyaluronic Acid serum for intense skin hydration and plumping radiance.",
    "inStock": true,
    "badge": "HYDRATION HERO"
  },
  {
    "id": 197,
    "brand": "Neutrogena",
    "name": "Neutrogena Ultra Sheer Dry-Touch Sunscreen SPF 50+",
    "category": "Beauty",
    "subcategory": "Sun Care & SPF",
    "price": 549,
    "originalPrice": 999,
    "discountPercent": 45,
    "rating": 4.6,
    "ratingCount": "22.1k",
    "sizes": ["8088ml"],
    "image": "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=900&q=80",
    "description": "Waterproof broad-spectrum UVA/UVB non-comedogenic sunscreen lotion by Neutrogena.",
    "inStock": true,
    "badge": "DERMA APPROVED"
  },
  {
    "id": 198,
    "brand": "Minimalist",
    "name": "Minimalist 10% Vitamin C Face Serum for Glowing Skin",
    "category": "Beauty",
    "subcategory": "Skincare & Serums",
    "price": 699,
    "originalPrice": 1199,
    "discountPercent": 42,
    "rating": 4.7,
    "ratingCount": "16.8k",
    "sizes": ["30ml"],
    "image": "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80",
    "description": "Potent 10% Ethyl Ascorbic Acid serum with Acetyl Glucosamine for radiant complexion.",
    "inStock": true,
    "badge": "GLOW BOOSTER"
  },
  {
    "id": 199,
    "brand": "Plum",
    "name": "Plum Green Tea Pore Cleansing Gentle Face Wash",
    "category": "Beauty",
    "subcategory": "Cleansers & Face Wash",
    "price": 349,
    "originalPrice": 599,
    "discountPercent": 42,
    "rating": 4.5,
    "ratingCount": "9.7k",
    "sizes": ["120ml"],
    "image": "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80",
    "description": "Soap-free foaming face wash with green tea extracts and glycolic acid for acne control.",
    "inStock": true,
    "badge": "VEGAN SKINCARE"
  },
  {
    "id": 200,
    "brand": "MAC",
    "name": "MAC Cosmetics Studio Fix Powder Plus Compact Foundation",
    "category": "Beauty",
    "subcategory": "Face Makeup",
    "price": 2950,
    "originalPrice": 3950,
    "discountPercent": 25,
    "rating": 4.9,
    "ratingCount": "12.4k",
    "sizes": ["15g"],
    "image": "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=900&q=80",
    "description": "One-step powder and foundation that gives skin a smooth 12-hour matte finish.",
    "inStock": true,
    "badge": "LUXURY MAKEUP"
  },
  {
    "id": 201,
    "brand": "Forest Essentials",
    "name": "Forest Essentials Ayurvedic Cold Pressed Hair Nourishing Oil",
    "category": "Beauty",
    "subcategory": "Hair Care",
    "price": 1475,
    "originalPrice": 2200,
    "discountPercent": 33,
    "rating": 4.8,
    "ratingCount": "7.3k",
    "sizes": ["200ml"],
    "image": "https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=900&q=80",
    "description": "Traditional Ayurvedic hot oil treatment infused with Bhringraj and Japapatti herbs.",
    "inStock": true,
    "badge": "AYURVEDIC LUXURY"
  },
  {
    "id": 202,
    "brand": "Mamaearth",
    "name": "Mamaearth Rice Water Night Face Cream for Glass Skin",
    "category": "Beauty",
    "subcategory": "Moisturizers & Creams",
    "price": 499,
    "originalPrice": 899,
    "discountPercent": 44,
    "rating": 4.6,
    "ratingCount": "11.2k",
    "sizes": ["50g"],
    "image": "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=900&q=80",
    "description": "Nourishing night cream infused with Rice Water & Niacinamide for clear glass skin.",
    "inStock": true,
    "badge": "TOXIN FREE"
  },
  {
    "id": 203,
    "brand": "YSL",
    "name": "Yves Saint Laurent Black Opium Eau De Parfum Luxury Spray",
    "category": "Beauty",
    "subcategory": "Fragrance & Perfume",
    "price": 7800,
    "originalPrice": 9900,
    "discountPercent": 21,
    "rating": 4.9,
    "ratingCount": "8.9k",
    "sizes": ["90ml"],
    "image": "https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?auto=format&fit=crop&w=900&q=80",
    "description": "Seductively intoxicating luxury fragrance with notes of adrenaline-rich coffee and sweet vanilla.",
    "inStock": true,
    "badge": "ICONIC FRAGRANCE"
  },
  {
    "id": 204,
    "brand": "Nykaa",
    "name": "Nykaa Matte to Last Liquid Lipstick Set of 4 Shades",
    "category": "Beauty",
    "subcategory": "Makeup & Lipstick",
    "price": 1199,
    "originalPrice": 2399,
    "discountPercent": 50,
    "rating": 4.7,
    "ratingCount": "15.6k",
    "sizes": ["4x5ml"],
    "image": "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=900&q=80",
    "description": "Ultra-lightweight kiss-proof mini matte liquid lipsticks set by Nykaa Beauty.",
    "inStock": true,
    "badge": "VALUE PACK"
  }
]

export function getStoredProducts() {
  const applySanitizers = (item) => {
    if (!item || !item.id) return item
    if (item.id === 2) return { ...item, image: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=80' }
    if (item.id === 128) return { ...item, image: '/images/lg_split_ac_unit.png' }
    if (item.id === 146) return { ...item, image: '/images/daikin_split_ac_unit.png' }
    if (item.id === 129) return { ...item, image: '/images/samsung_refrigerator.png' }
    if (item.id === 147) return { ...item, image: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=900&q=80' }
    if (item.id === 148) return { ...item, image: 'https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?auto=format&fit=crop&w=900&q=80' }
    if (item.id === 133) return { ...item, image: '/images/philips_air_fryer.png' }
    if (item.id === 152) return { ...item, image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=900&q=80' }
    if (item.id === 53) return { ...item, image: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=900&q=80' }
    if (item.id === 54) return { ...item, image: 'https://images.unsplash.com/photo-1608248597260-6521635b57f4?auto=format&fit=crop&w=900&q=80' }
    if (item.id === 15) return { ...item, image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80' }
    if ([85, 86, 90].includes(item.id)) {
      const updated = { ...item, subcategory: 'Clutches' }
      if (item.id === 90) updated.image = 'https://images.unsplash.com/photo-1605733513597-a8f8341084e6?auto=format&fit=crop&w=900&q=80'
      if (item.id === 85) updated.image = 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=900&q=80'
      if (item.id === 86) updated.image = 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80'
      return updated
    }
    if ([89, 188, 189, 190, 191].includes(item.id)) {
      const updated = { ...item, subcategory: 'Sling Bags' }
      if (item.id === 89) updated.image = 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80'
      if (item.id === 188) updated.image = 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80'
      if (item.id === 189) updated.image = 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=900&q=80'
      if (item.id === 190) updated.image = 'https://images.unsplash.com/photo-1605733513597-a8f8341084e6?auto=format&fit=crop&w=900&q=80'
      if (item.id === 191) updated.image = 'https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?auto=format&fit=crop&w=900&q=80'
      return updated
    }
    if ([58, 91, 92, 93, 94].includes(item.id)) {
      const updated = { ...item, subcategory: 'Handbags & Totes' }
      if (item.id === 58) updated.image = 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80'
      if (item.id === 91) updated.image = 'https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?auto=format&fit=crop&w=900&q=80'
      if (item.id === 92) updated.image = 'https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=900&q=80'
      if (item.id === 93) updated.image = 'https://images.unsplash.com/photo-1575032617751-6ddec2089882?auto=format&fit=crop&w=900&q=80'
      if (item.id === 94) updated.image = 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80'
      return updated
    }
    return item
  }

  try {
    const version = window.localStorage.getItem('serc-products-version-key')
    if (version === 'v40000_updated_tshirt_photo') {
      const stored = window.localStorage.getItem('serc-admin-products')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed) && parsed.length >= products.length) {
          const seen = new Set()
          const deduped = parsed.filter(p => {
            if (!p || !p.id || seen.has(p.id)) return false
            seen.add(p.id)
            return true
          })
          return deduped.map(applySanitizers)
        }
      }
    }
  } catch (err) {
    console.error('Failed loading stored products:', err)
  }
  
  const seen = new Set()
  const cleanProducts = products.filter(p => {
    if (!p || !p.id || seen.has(p.id)) return false
    seen.add(p.id)
    return true
  }).map(applySanitizers)

  try {
    window.localStorage.removeItem('serc-admin-products')
    window.localStorage.removeItem('serc-products-version-key')
    window.localStorage.setItem('serc-admin-products', JSON.stringify(cleanProducts))
    window.localStorage.setItem('serc-products-version-key', 'v40000_updated_tshirt_photo')
  } catch (e) {
    // ignore
  }

  return cleanProducts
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
