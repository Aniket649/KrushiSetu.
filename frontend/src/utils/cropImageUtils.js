// Verified high-quality genuine agricultural photography
// Sourced from reputable creative-commons/commercial permitted Unsplash CDN

export const AGRI_HERO_IMAGES = {
  // Real Indian farmer standing in lush green crop field with natural golden sunlight
  primary: 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?w=1920&auto=format&fit=crop&q=80',
  // Farmer inspecting golden wheat / grains in field
  farmerWheat: 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?w=1920&auto=format&fit=crop&q=80',
  // Sunrise panoramic view over sprawling agricultural fields
  sunriseFields: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=1920&auto=format&fit=crop&q=80',
  // Golden harvest wheat stalks in natural sunlight
  goldenWheat: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=1920&auto=format&fit=crop&q=80',
};

export const CROP_CATEGORY_IMAGES = {
  Vegetables: 'https://images.unsplash.com/photo-1597362925123-77861d3fbac7?w=800&auto=format&fit=crop&q=80',
  Grains: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=800&auto=format&fit=crop&q=80',
  Fruits: 'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?w=800&auto=format&fit=crop&q=80',
  Pulses: 'https://images.unsplash.com/photo-1515942400420-2b98fed1f515?w=800&auto=format&fit=crop&q=80',
  Spices: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800&auto=format&fit=crop&q=80',
  'Agricultural Products': 'https://images.unsplash.com/photo-1606787366850-de6330128bfc?w=800&auto=format&fit=crop&q=80',
  Default: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=800&auto=format&fit=crop&q=80',
};

export const AGRI_ACTIVITY_IMAGES = {
  harvest: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?w=1200&auto=format&fit=crop&q=80',
  mandiMarket: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=1200&auto=format&fit=crop&q=80',
  farmerField: 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?w=1200&auto=format&fit=crop&q=80',
};

// Specific crop keyword matching
const CROP_KEYWORD_MAP = [
  { keywords: ['wheat', 'gehun', 'sharbati', 'atta'], url: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=800&auto=format&fit=crop&q=80' },
  { keywords: ['rice', 'basmati', 'paddy', 'chawal'], url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800&auto=format&fit=crop&q=80' },
  { keywords: ['tomato', 'tamatar'], url: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=800&auto=format&fit=crop&q=80' },
  { keywords: ['onion', 'pyaz', 'garwa', 'kanda'], url: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=800&auto=format&fit=crop&q=80' },
  { keywords: ['potato', 'aloo', 'batata'], url: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=800&auto=format&fit=crop&q=80' },
  { keywords: ['capsicum', 'pepper', 'shimla'], url: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=800&auto=format&fit=crop&q=80' },
  { keywords: ['garlic', 'lahsun', 'ooty'], url: 'https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?w=800&auto=format&fit=crop&q=80' },
  { keywords: ['chilli', 'chili', 'mirchi'], url: 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?w=800&auto=format&fit=crop&q=80' },
  { keywords: ['coconut', 'nariyal'], url: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=800&auto=format&fit=crop&q=80' },
  { keywords: ['banana', 'kela'], url: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=800&auto=format&fit=crop&q=80' },
  { keywords: ['mango', 'aam', 'alphonso', 'kesar'], url: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=800&auto=format&fit=crop&q=80' },
  { keywords: ['orange', 'santara', 'mosambi', 'citrus'], url: 'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?w=800&auto=format&fit=crop&q=80' },
  { keywords: ['apple', 'seb'], url: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=800&auto=format&fit=crop&q=80' },
  { keywords: ['soybean', 'soya'], url: 'https://images.unsplash.com/photo-1515942400420-2b98fed1f515?w=800&auto=format&fit=crop&q=80' },
  { keywords: ['cotton', 'kapas', 'shankar'], url: 'https://images.unsplash.com/photo-1606787366850-de6330128bfc?w=800&auto=format&fit=crop&q=80' },
  { keywords: ['sugarcane', 'ganna'], url: 'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=800&auto=format&fit=crop&q=80' },
  { keywords: ['corn', 'maize', 'makka'], url: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=800&auto=format&fit=crop&q=80' },
  { keywords: ['pulse', 'dal', 'chana', 'gram', 'lentil', 'toor'], url: 'https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?w=800&auto=format&fit=crop&q=80' },
  { keywords: ['spice', 'turmeric', 'haldi', 'ginger', 'adrak'], url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800&auto=format&fit=crop&q=80' },
];

/**
 * Returns a high-quality verified agricultural photograph matching the crop name or category.
 * @param {string} cropName - Title or crop identifier
 * @param {string} category - Category string
 * @returns {string} Image URL
 */
export function getCropFallbackImage(cropName = '', category = '') {
  const normalized = (cropName || '').toLowerCase();

  for (const entry of CROP_KEYWORD_MAP) {
    if (entry.keywords.some((kw) => normalized.includes(kw))) {
      return entry.url;
    }
  }

  if (category && CROP_CATEGORY_IMAGES[category]) {
    return CROP_CATEGORY_IMAGES[category];
  }

  return CROP_CATEGORY_IMAGES.Default;
}

/**
 * Given a product object, resolves the primary image or appropriate crop fallback.
 * @param {object} product - Product or Produce object
 * @returns {string} Resolved Image URL
 */
export function resolveProductImage(product) {
  if (!product) return CROP_CATEGORY_IMAGES.Default;

  // Use existing valid uploaded image if present
  const existingImg = product.images?.[0] || product.image || product.photoUrl;
  if (existingImg && typeof existingImg === 'string' && existingImg.startsWith('http')) {
    return existingImg;
  }

  const name = product.title || product.crop || product.name || '';
  const cat = product.category || '';
  return getCropFallbackImage(name, cat);
}
