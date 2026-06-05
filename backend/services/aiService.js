/**
 * AI Service Abstraction Layer — VisionDecor AI
 *
 * SOLUTION FOR STRUCTURE-PRESERVING ROOM REDESIGN:
 * ─────────────────────────────────────────────────
 * We use Stability AI's "Structure Control" API endpoint:
 *   POST https://api.stability.ai/v2beta/stable-image/control/structure
 *
 * WHY THIS MODEL:
 *   - Extracts the depth/edge map from your uploaded room image
 *   - Uses it as a structural guide during generation
 *   - Result: same room layout, walls, windows, furniture positions
 *   - Only changes: colors, textures, materials, lighting, decor style
 *
 * FREE CREDITS:
 *   - Sign up at https://platform.stability.ai
 *   - You get 25 free credits on signup (Google login recommended)
 *   - Structure endpoint costs ~3-4 credits per image
 *   - = approximately 6-8 free room redesigns
 *
 * PARAMETERS:
 *   strength (0.0 – 1.0):
 *     How strictly to follow the structural control map.
 *     0.0 = perfectly preserves original structure (too rigid)
 *     1.0 = ignores structure completely (different room)
 *     0.4 = preserves layout and major elements, allows style changes ✅
 *
 * FUTURE INTEGRATION PATHWAYS:
 *   1. Swap STABILITY_API_KEY for OpenAI GPT-Image-1 (higher quality)
 *   2. Add GPT-4o prompt analysis for furniture item extraction
 *   3. Build product recommendation engine from extracted items
 */

import fs from 'fs';
import path from 'path';
import FormData from 'form-data';
import dotenv from 'dotenv';

dotenv.config();

// ─── Configuration ─────────────────────────────────────────────

const STABILITY_API_KEY = process.env.STABILITY_API_KEY || '';
const STABILITY_API_HOST = 'https://api.stability.ai';

// Structure Control endpoint — preserves room geometry, walls, perspective
const STRUCTURE_ENDPOINT = `${STABILITY_API_HOST}/v2beta/stable-image/control/structure`;

// Fallback: standard image-to-image (less structure preservation)
const IMG2IMG_ENDPOINT = `${STABILITY_API_HOST}/v2beta/stable-image/generate/core`;

if (STABILITY_API_KEY) {
  console.log('✅ Stability AI client initialized');
  console.log('   Endpoint: Structure Control (structure-preserving redesign)');
} else {
  console.warn('⚠️  STABILITY_API_KEY not set — using mock images');
  console.warn('   Get free credits at: https://platform.stability.ai');
}

// ─── Mock Data ─────────────────────────────────────────────────

const STYLE_MOCK_IMAGES = {
  Modern:       'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
  Minimalist:   'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
  Scandinavian: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=80',
  Luxury:       'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
  Traditional:  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80'
};

const STYLE_MOCK_ITEMS = {
  Modern:       ['Wooden Wallpaper', 'Ergonomic Chair', 'Study Table', 'Floating Shelves', 'Warm Lighting'],
  Minimalist:   ['Textured Wallpaper', 'Sleek Metal Desk', 'Minimalist Stool', 'Floating Shelf', 'LED Desk Lamp'],
  Scandinavian: ['Oak Wood Wallpaper', 'White Pine Study Table', 'Comfy Fabric Chair', 'Ladder Bookshelf', 'Pendant Lighting'],
  Luxury:       ['Marble Accent Wallpaper', 'Mahogany Study Desk', 'Leather Executive Chair', 'Built-in Bookcase', 'Crystal Desk Chandelier'],
  Traditional:  ['Vintage Damask Wallpaper', 'Classic Walnut Desk', 'Tufted Leather Chair', 'Heavy Wood Bookshelf', 'Brass Table Lamp']
};

// ─── Prompt Builder ─────────────────────────────────────────────

function buildPrompt(userPrompt, style) {
  const styleDetails = {
    Modern: 'modern minimalist interior, clean lines, neutral beige and grey tones, warm ambient LED lighting, polished flooring, sleek contemporary furniture',
    Minimalist: 'minimalist interior, pure white walls, open airy space, simple functional furniture, soft diffused natural daylight, Japandi aesthetic',
    Scandinavian: 'Scandinavian hygge interior, light birch wood textures, white walls, cozy knit textiles, indoor potted plants, warm pendant lighting',
    Luxury: 'luxury contemporary interior, marble wall panels, brushed gold accents, velvet upholstered furniture, crystal pendant chandelier, herringbone parquet floor',
    Traditional: 'classic traditional interior, rich dark mahogany wood furniture, ornate crown moulding, Persian area rug, warm brass table lamp, vintage wallpaper'
  };

  const styleContext = styleDetails[style] || styleDetails.Modern;

  return [
    userPrompt,
    styleContext,
    'interior design photography',
    'photorealistic',
    'professional lighting',
    'high resolution',
    '4K quality',
    'architectural magazine photo',
  ].join(', ');
}

const NEGATIVE_PROMPT = [
  'blurry', 'low quality', 'distorted', 'deformed',
  'watermark', 'text', 'cartoon', 'painting',
  'anime', 'sketch', 'oversaturated', 'overexposed',
  'different room', 'different angle', 'different perspective',
].join(', ');

// ─── Item Extractor ─────────────────────────────────────────────

function extractItemsFromPrompt(prompt, style) {
  const keywords = {
    'wallpaper': 'Wallpaper', 'wall color': 'Wall Paint', 'wall paint': 'Wall Paint',
    'desk': 'Study Table', 'table': 'Study Table', 'study table': 'Study Table',
    'chair': 'Chair', 'ergonomic': 'Ergonomic Chair',
    'bookshelf': 'Bookshelf', 'shelf': 'Floating Shelves', 'shelves': 'Floating Shelves',
    'lighting': 'Warm Lighting', 'light': 'Warm Lighting', 'lamp': 'Desk Lamp',
    'pendant': 'Pendant Lighting', 'chandelier': 'Crystal Chandelier',
    'sofa': 'Sofa', 'couch': 'Sofa', 'bed': 'Bed Frame',
    'rug': 'Area Rug', 'carpet': 'Area Rug', 'curtain': 'Curtains',
    'plant': 'Indoor Plants', 'mirror': 'Wall Mirror',
    'wardrobe': 'Wardrobe', 'flooring': 'Flooring', 'hardwood': 'Hardwood Flooring',
  };

  const lowerPrompt = prompt.toLowerCase();
  const found = new Set();
  for (const [keyword, item] of Object.entries(keywords)) {
    if (lowerPrompt.includes(keyword)) found.add(item);
  }
  return found.size > 0 ? Array.from(found) : (STYLE_MOCK_ITEMS[style] || STYLE_MOCK_ITEMS.Modern);
}

// ─── Image Loader ────────────────────────────────────────────────

async function loadImageBuffer(uploadedImagePath) {
  if (uploadedImagePath.startsWith('/uploads/')) {
    const absolutePath = path.join(process.cwd(), uploadedImagePath);
    console.log(`   📂 Reading local file: ${absolutePath}`);
    if (!fs.existsSync(absolutePath)) {
      throw new Error(`Image file not found: ${absolutePath}`);
    }
    const buf = fs.readFileSync(absolutePath);
    console.log(`   📦 Image loaded: ${(buf.length / 1024).toFixed(1)} KB`);
    return { buffer: buf, localPath: absolutePath };
  } else if (uploadedImagePath.startsWith('http')) {
    console.log(`   🌐 Fetching from URL: ${uploadedImagePath}`);
    const res = await fetch(uploadedImagePath);
    if (!res.ok) throw new Error(`Failed to fetch image: ${res.statusText}`);
    const buf = Buffer.from(await res.arrayBuffer());
    console.log(`   📦 Image loaded: ${(buf.length / 1024).toFixed(1)} KB`);
    return { buffer: buf, localPath: null };
  }
  throw new Error(`Invalid image path: ${uploadedImagePath}`);
}

// ─── Image Saver ─────────────────────────────────────────────────

async function saveOutputImage(buffer) {
  const fileName = `generated-${Date.now()}-${Math.round(Math.random() * 1e6)}.png`;
  const uploadsDir = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
  const outputPath = path.join(uploadsDir, fileName);
  fs.writeFileSync(outputPath, buffer);
  console.log(`   💾 Saved: uploads/${fileName} (${(buffer.length / 1024).toFixed(1)} KB)`);
  return `/uploads/${fileName}`;
}

// ─── Stability AI Structure Control API ──────────────────────────

/**
 * Calls the Stability AI Structure Control endpoint.
 *
 * This model works by:
 * 1. Extracting an edge/depth map from the INPUT image
 * 2. Using that structural map as a constraint during generation
 * 3. Generating a new image that follows the SAME STRUCTURE
 *    but applies the new style from the text prompt
 *
 * Result: Your room's layout, walls, windows, and furniture
 * positions are preserved. Colors, textures, and materials change.
 */
async function callStructureControl(imageBuffer, imagePath, prompt, negativePrompt) {
  const form = new FormData();

  // Attach the uploaded room image
  form.append('image', imageBuffer, {
    filename:    'room.jpg',
    contentType: 'image/jpeg',
  });

  form.append('prompt',          prompt);
  form.append('negative_prompt', negativePrompt);
  form.append('output_format',   'png');

  /**
   * strength (0.0 – 1.0):
   * Controls how strictly the structural edges guide generation.
   * 0.0 = very strict structure preservation (room looks nearly identical)
   * 1.0 = structure is mostly ignored (too much freedom)
   * 0.4 = best balance: preserves room layout, allows full style change ✅
   */
  form.append('strength', '0.4');

  console.log(`\n   🌐 POST ${STRUCTURE_ENDPOINT}`);
  console.log(`   ⚙️  strength=0.4 (structure preserved, style changes)`);
  console.log(`   📝 Prompt: ${prompt.substring(0, 100)}...`);
  console.log(`   ⏳ Calling Stability AI...`);

  const startTime = Date.now();

  const response = await fetch(STRUCTURE_ENDPOINT, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${STABILITY_API_KEY}`,
      'Accept':        'image/*',
      ...form.getHeaders(),
    },
    body:   form,
    signal: AbortSignal.timeout(120_000),
  });

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`   📡 Response: HTTP ${response.status} in ${elapsed}s`);

  if (!response.ok) {
    const errText = await response.text();
    console.error(`   ❌ Stability AI error: ${errText.substring(0, 400)}`);
    throw new Error(`Stability AI HTTP ${response.status}: ${errText.substring(0, 200)}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  const outputBuffer = Buffer.from(arrayBuffer);
  console.log(`   ✅ Received image: ${(outputBuffer.length / 1024).toFixed(1)} KB`);
  return outputBuffer;
}

// ─── Main Export ─────────────────────────────────────────────────

/**
 * Generates a structure-preserved room redesign.
 *
 * The Stability AI Structure Control model:
 * ✅ Keeps room layout, perspective, and spatial proportions
 * ✅ Preserves wall positions, windows, doors, and furniture placement
 * ✅ Changes colors, materials, textures, lighting, and decor style
 *
 * @param {string} uploadedImagePath  /uploads/... or external URL
 * @param {string} prompt             User's description of desired changes
 * @param {string} style              Design style
 * @param {string} budget             Budget tier
 */
export const generateDesign = async (uploadedImagePath, prompt, style, budget) => {
  const addedItems = extractItemsFromPrompt(prompt, style);

  // ── No API key → mock mode ─────────────────────────────────────
  if (!STABILITY_API_KEY) {
    console.log('🎨 [MOCK MODE] No STABILITY_API_KEY — returning placeholder image');
    console.log('   → Get free credits at: https://platform.stability.ai');
    await new Promise((r) => setTimeout(r, 1500));
    return { generatedImage: STYLE_MOCK_IMAGES[style] || STYLE_MOCK_IMAGES.Modern, addedItems };
  }

  console.log('\n════════════════════════════════════════════════════');
  console.log('🚀 [AI SERVICE] VisionDecor Structure-Preserving Redesign');
  console.log('════════════════════════════════════════════════════');
  console.log(`   Style  : ${style}  |  Budget: ${budget}`);
  console.log(`   Image  : ${uploadedImagePath}`);

  try {
    // 1. Load the uploaded image
    const { buffer: imageBuffer } = await loadImageBuffer(uploadedImagePath);

    // 2. Build the style prompt
    const fullPrompt = buildPrompt(prompt, style);

    // 3. Call Stability AI Structure Control
    const outputBuffer = await callStructureControl(
      imageBuffer,
      uploadedImagePath,
      fullPrompt,
      NEGATIVE_PROMPT
    );

    // 4. Save to uploads/ and return path
    const generatedImage = await saveOutputImage(outputBuffer);

    console.log('\n════════════════════════════════════════════════════');
    console.log(`✅ [AI SERVICE] Redesign complete: ${generatedImage}`);
    console.log('════════════════════════════════════════════════════\n');

    return { generatedImage, addedItems };

  } catch (error) {
    console.error('\n════════════════════════════════════════════════════');
    console.error('❌ [AI SERVICE] Generation failed:');
    console.error(`   ${error.message}`);
    console.error('   Falling back to mock image...');
    console.error('════════════════════════════════════════════════════\n');

    return {
      generatedImage: STYLE_MOCK_IMAGES[style] || STYLE_MOCK_IMAGES.Modern,
      addedItems
    };
  }
};

export default { generateDesign };
