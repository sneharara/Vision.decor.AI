/**
 * Product Extraction Service — VisionDecor AI
 * 
 * Responsibilities:
 * - extractFurniture(prompt) parses the design prompt to extract specific furniture/decor item descriptions.
 * - Centralizes prompt analysis.
 * - Extensible architecture: Default uses a high-fidelity local keyword and phrase-adjective 
 *   extractor, but it is structured to easily plug in OpenAI GPT or Gemini API calls.
 */

import dotenv from 'dotenv';
dotenv.config();

/**
 * Parses user prompt to extract furniture and decor elements.
 * 
 * @param {string} prompt - User's redesign text instruction
 * @returns {Promise<string[]>} List of extracted items
 */
export const extractFurniture = async (prompt) => {
  if (!prompt) return [];

  // Future Upgrade hook: If an LLM API key is available, we can call Gemini/OpenAI
  if (process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY) {
    try {
      console.log('🔮 [EXTRACTION SERVICE] LLM API Key detected — preparing LLM prompt extraction...');
      // Code to invoke Gemini / OpenAI API:
      // const response = await callLLMToExtract(prompt);
      // return response;
    } catch (err) {
      console.warn('⚠️ [EXTRACTION SERVICE] LLM call failed, falling back to rule-based engine', err.message);
    }
  }

  const lowerPrompt = prompt.toLowerCase();
  
  // Clean up standard introduction phrases
  let cleanPrompt = lowerPrompt
    .replace(/transform this room into a \w+ \w+ with:?/g, '')
    .replace(/transform this room into a \w+ with:?/g, '')
    .replace(/transform this room with:?/g, '')
    .replace(/i want a \w+ with:?/g, '')
    .replace(/change the room to:?/g, '');

  // Core nouns to look for
  const targetNouns = [
    'chair', 'sofa', 'couch', 'stool', 'seating', 'recliner',
    'desk', 'table', 'workstation',
    'bookshelf', 'shelf', 'shelves', 'bookcase',
    'light', 'lighting', 'lamp', 'pendant', 'chandelier', 'led',
    'wallpaper', 'paint', 'wall color', 'flooring', 'floor', 'curtains'
  ];

  // Adjectives to match preceding nouns
  const adjectives = [
    'wooden', 'wood', 'oak', 'walnut', 'mahogany', 'ergonomic', 'mesh', 'leather', 'fabric',
    'minimalist', 'modern', 'traditional', 'luxury', 'cozy', 'warm', 'led', 'ambient',
    'rustic', 'geometric', 'gray', 'grey', 'white', 'cream', 'beige', 'textured', 'built-in', 'floating',
    'study', 'writing', 'office', 'globe', 'dome', 'peel', 'stick', 'accent', 'book'
  ];

  const items = [];

  // First, check if prompt contains multiple target nouns.
  // If it does, we will extract them individually using adjective + noun matching to avoid grouping them into a single phrase.
  let nounsCount = 0;
  targetNouns.forEach(noun => {
    // Match word boundaries to avoid matching "shelf" inside "bookshelf" twice
    const regex = new RegExp(`\\b${noun}\\b`, 'g');
    const matches = cleanPrompt.match(regex);
    if (matches) nounsCount += matches.length;
  });

  // If there are multiple nouns, or if there are no list separators (commas, newlines, semicolons, dashes),
  // we do adjective-noun sequence extraction.
  const hasSeparators = /[\n,;\-*•+]+/.test(cleanPrompt);
  
  if (nounsCount > 1 || !hasSeparators) {
    console.log(`[EXTRACTION SERVICE] Multiple target nouns (${nounsCount}) or lack of separators detected. Using word-by-word scanner.`);
    
    // For each noun, search for it and extract the preceding adjective if present
    targetNouns.forEach(noun => {
      // Find all occurrences of the noun
      const regex = new RegExp(`\\b(${adjectives.join('|')})?\\s*\\b${noun}\\b`, 'g');
      let match;
      while ((match = regex.exec(cleanPrompt)) !== null) {
        const matchedStr = match[0].trim();
        // Skip very short matches or duplicate mappings (e.g. if we matched "bookshelf" and "shelf", avoid duplicate sub-matches)
        if (matchedStr.length > 2) {
          // Check if we already have a more specific item (e.g. if we have "built-in bookshelf", skip "bookshelf")
          const isDuplicate = items.some(item => item.includes(matchedStr) || matchedStr.includes(item));
          if (!isDuplicate) {
            items.push(matchedStr);
          } else {
            // If the matched string is more specific than an existing item, replace the existing item
            const idx = items.findIndex(item => matchedStr.includes(item) && matchedStr !== item);
            if (idx !== -1) {
              items[idx] = matchedStr;
            }
          }
        }
      }
    });
  }

  // If the scanner didn't find anything, or we have clear bullet points/separators,
  // split by separators and clean up segments.
  if (items.length === 0) {
    const segments = cleanPrompt.split(/[\n,;\-*•+]+|and\b/);
    const stopWords = [
      'a', 'an', 'the', 'some', 'add', 'replace', 'install', 'with', 'new', 'modern', 'beautiful', 'style'
    ];

    for (let segment of segments) {
      segment = segment.trim();
      if (!segment) continue;

      const hasTargetNoun = targetNouns.some(noun => segment.includes(noun));
      if (hasTargetNoun) {
        let cleaned = segment
          .replace(/^[^a-zA-Z0-9]+/, '')
          .replace(/[^a-zA-Z0-9\s]/g, '')
          .trim();

        let words = cleaned.split(/\s+/);
        while (words.length > 0 && stopWords.includes(words[0])) {
          words.shift();
        }
        cleaned = words.join(' ');

        if (cleaned.length > 2 && !items.includes(cleaned)) {
          items.push(cleaned);
        }
      }
    }
  }

  console.log(`[EXTRACTION SERVICE] Smart extracted items:`, items);
  return items;
};

export default { extractFurniture };
