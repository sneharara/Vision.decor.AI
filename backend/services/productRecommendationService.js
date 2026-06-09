/**
 * Product Recommendation Service — VisionDecor AI
 * 
 * Responsibilities:
 * - getRecommendations(items) retrieves relevant products from the database or external APIs based on extracted items.
 * - Categories: Wallpaper, Study Table, Chair, Bookshelf, Lighting.
 * - Scores and ranks matches to calculate confidence.
 * - Extensible architecture: Default queries the local MongoDB catalog (seeded from real platforms),
 *   but is structured to easily integrate real Amazon, IKEA, or Pepperfry search APIs.
 */

import Product from '../models/productModel.js';

// Map item phrases to our database catalog categories
const mapItemToCategory = (item) => {
  const lower = item.toLowerCase();
  if (lower.includes('wallpaper') || lower.includes('paint') || lower.includes('wall')) return 'Wallpaper';
  if (lower.includes('table') || lower.includes('desk') || lower.includes('workstation')) return 'Study Table';
  if (lower.includes('chair') || lower.includes('sofa') || lower.includes('couch') || lower.includes('seating') || lower.includes('stool')) return 'Chair';
  if (lower.includes('bookshelf') || lower.includes('shelf') || lower.includes('shelves') || lower.includes('bookcase')) return 'Bookshelf';
  if (lower.includes('lighting') || lower.includes('light') || lower.includes('lamp') || lower.includes('pendant') || lower.includes('chandelier') || lower.includes('led')) return 'Lighting';
  return null;
};

// Target price ranges for product categories under each budget tier
const BUDGET_TIERS = {
  '₹10,000': {
    'Wallpaper': { min: 0, max: 900 },
    'Study Table': { min: 0, max: 5000 },
    'Chair': { min: 0, max: 4000 },
    'Bookshelf': { min: 0, max: 3000 },
    'Lighting': { min: 0, max: 1500 }
  },
  '₹25,000': {
    'Wallpaper': { min: 700, max: 1500 },
    'Study Table': { min: 4000, max: 8000 },
    'Chair': { min: 2000, max: 9000 },
    'Bookshelf': { min: 1000, max: 6000 },
    'Lighting': { min: 1000, max: 2500 }
  },
  '₹50,000': {
    'Wallpaper': { min: 800, max: 2000 },
    'Study Table': { min: 6000, max: 16000 },
    'Chair': { min: 5000, max: 12000 },
    'Bookshelf': { min: 3000, max: 20000 },
    'Lighting': { min: 1500, max: 4000 }
  },
  'default': { // For ₹100,000+ or fallback
    'Wallpaper': { min: 1000, max: 5000 },
    'Study Table': { min: 7000, max: 30000 },
    'Chair': { min: 8000, max: 20000 },
    'Bookshelf': { min: 4000, max: 30000 },
    'Lighting': { min: 2000, max: 10000 }
  }
};

/**
 * Searches and retrieves product recommendations for a list of design items.
 * 
 * @param {string[]} items - List of extracted item descriptions (e.g. ['ergonomic chair', 'wooden table'])
 * @param {string} budgetTier - Design budget tier (e.g. '₹10,000', '₹25,000')
 * @returns {Promise<Object[]>} List of recommended product objects with confidence scores
 */
export const getRecommendations = async (items, budgetTier = '₹25,000') => {
  if (!items || items.length === 0) return [];

  const recommendations = [];
  const selectedTier = BUDGET_TIERS[budgetTier] || BUDGET_TIERS['default'];

  for (const item of items) {
    const category = mapItemToCategory(item);
    if (!category) continue;

    try {
      // Fetch products belonging to the matched category
      const products = await Product.find({ category });
      if (products.length === 0) continue;

      // Extract search keywords
      const itemKeywords = item.toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .split(/\s+/)
        .filter(w => w.length > 2);

      // Score and rank each product
      const scoredProducts = products.map(prod => {
        const prodName = prod.name.toLowerCase();
        const prodDesc = prod.description.toLowerCase();

        // 1. Keyword Relevance Score
        let matchCount = 0;
        itemKeywords.forEach(kw => {
          if (prodName.includes(kw) || prodDesc.includes(kw)) {
            matchCount++;
          }
        });

        // 2. Budget Alignment Score
        const range = selectedTier[category] || { min: 0, max: 100000 };
        let budgetScore = 0;
        if (prod.price >= range.min && prod.price <= range.max) {
          budgetScore = 3; // Fits budget range perfectly
        } else if (prod.price < range.min) {
          budgetScore = 1.5; // Under budget (acceptable)
        } else {
          budgetScore = -2; // Over budget (penalized)
        }

        // Total score combines keyword match and budget fit
        const totalScore = matchCount + budgetScore;

        // Calculate confidence based on keyword match
        let confidence = 0.65;
        if (itemKeywords.length > 0) {
          const matchRatio = matchCount / itemKeywords.length;
          if (matchRatio === 1) confidence = 0.95;
          else if (matchRatio > 0) confidence = 0.80;
        }

        // Adjust confidence slightly if the item is over budget
        if (prod.price > range.max) {
          confidence = Math.max(0.5, confidence - 0.15);
        }

        return {
          product: prod,
          score: totalScore,
          confidence
        };
      });

      // Sort by score (descending) and confidence (descending)
      scoredProducts.sort((a, b) => b.score - a.score || b.confidence - a.confidence);

      // Take top 2 matches to provide choice variety in recommendations
      const topMatches = scoredProducts.slice(0, 2);

      topMatches.forEach(match => {
        const prod = match.product;
        // Check if we already recommended this product
        const isAlreadyAdded = recommendations.some(r => r.url === prod.purchaseLink);
        if (!isAlreadyAdded) {
          recommendations.push({
            name: prod.name,
            category: prod.category,
            image: prod.image,
            platform: prod.platform,
            price: `₹${prod.price.toLocaleString('en-IN')}`,
            url: prod.purchaseLink,
            confidence: match.confidence,
            matchedFrom: item
          });
        }
      });

    } catch (err) {
      console.error(`Error matching products for item "${item}":`, err.message);
    }
  }

  console.log(`[RECOMMENDATION SERVICE] Found ${recommendations.length} recommendations`);
  return recommendations;
};

export default { getRecommendations };
