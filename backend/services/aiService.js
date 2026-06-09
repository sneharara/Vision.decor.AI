/**
 * AI Service Abstraction Layer — VisionDecor AI
 *
 * SOLUTION FOR STRUCTURE-PRESERVING ROOM REDESIGN:
 * ─────────────────────────────────────────────────
 * Uses Stability AI's "Structure Control" API:
 *   POST https://api.stability.ai/v2beta/stable-image/control/structure
 *
 * This model extracts the depth/edge map from the uploaded room image
 * and uses it as a structural constraint during generation.
 * Result: same room layout, walls, windows, furniture positions —
 *         only colors, textures, materials, and lighting change.
 *
 * Uses Node.js built-in FormData (Node 18+) with native fetch to
 * correctly set multipart boundaries — avoids the form-data package
 * boundary bug.
 *
 * FREE CREDITS: Sign up at https://platform.stability.ai (25 free credits)
 * COST: ~3-4 credits per structure redesign (~6-8 free generations)
 */

import fs   from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

// ─── Configuration ─────────────────────────────────────────────

const STABILITY_API_KEY  = process.env.STABILITY_API_KEY || '';
const STRUCTURE_ENDPOINT = 'https://api.stability.ai/v2beta/stable-image/control/structure';

if (STABILITY_API_KEY) {
  console.log('✅ Stability AI client initialized');
  console.log('   Endpoint: Structure Control (structure-preserving redesign)');
} else {
  console.warn('⚠️  STABILITY_API_KEY not set — using mock images');
  console.warn('   Get 25 free credits at: https://platform.stability.ai');
}

// ─── Mock Data (used when no API key is set) ───────────────────

const STYLE_MOCK_IMAGES = {
  Modern:       'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
  Minimalist:   'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
  Scandinavian: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=80',
  Luxury:       'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
  Traditional:  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
};

const STYLE_MOCK_ITEMS = {
  Modern:       ['Wooden Wallpaper', 'Ergonomic Chair', 'Study Table', 'Floating Shelves', 'Warm Lighting'],
  Minimalist:   ['Textured Wallpaper', 'Sleek Metal Desk', 'Minimalist Stool', 'Floating Shelf', 'LED Desk Lamp'],
  Scandinavian: ['Oak Wood Wallpaper', 'White Pine Study Table', 'Comfy Fabric Chair', 'Ladder Bookshelf', 'Pendant Lighting'],
  Luxury:       ['Marble Accent Wallpaper', 'Mahogany Study Desk', 'Leather Executive Chair', 'Built-in Bookcase', 'Crystal Desk Chandelier'],
  Traditional:  ['Vintage Damask Wallpaper', 'Classic Walnut Desk', 'Tufted Leather Chair', 'Heavy Wood Bookshelf', 'Brass Table Lamp'],
};

// ─── Prompt Builder ─────────────────────────────────────────────

function buildPrompt(userPrompt, style) {
  const styleDetails = {
    Modern:       'modern minimalist interior, clean lines, neutral beige and grey tones, warm ambient LED lighting, polished flooring, sleek contemporary furniture',
    Minimalist:   'minimalist interior, pure white walls, open airy space, simple functional furniture, soft diffused natural daylight, Japandi aesthetic',
    Scandinavian: 'Scandinavian hygge interior, light birch wood textures, white walls, cozy knit textiles, indoor potted plants, warm pendant lighting',
    Luxury:       'luxury contemporary interior, marble wall panels, brushed gold accents, velvet upholstered furniture, crystal pendant chandelier, herringbone parquet floor',
    Traditional:  'classic traditional interior, rich dark mahogany wood furniture, ornate crown moulding, Persian area rug, warm brass table lamp, vintage wallpaper',
  };

  return [
    userPrompt,
    styleDetails[style] || styleDetails.Modern,
    'interior design photography',
    'photorealistic',
    'professional lighting',
    'high resolution 4K',
    'architectural magazine quality',
  ].join(', ');
}

const NEGATIVE_PROMPT = [
  'blurry', 'low quality', 'distorted', 'deformed',
  'watermark', 'text', 'cartoon', 'painting', 'anime', 'sketch',
  'oversaturated', 'overexposed', 'different room', 'different angle',
].join(', ');

// ─── Item Extractor ─────────────────────────────────────────────

function extractItemsFromPrompt(prompt, style) {
  const keywords = {
    'wallpaper': 'Wallpaper',   'wall color': 'Wall Paint',
    'desk': 'Study Table',      'table': 'Study Table',
    'chair': 'Chair',           'ergonomic': 'Ergonomic Chair',
    'bookshelf': 'Bookshelf',   'shelf': 'Floating Shelves',
    'lighting': 'Warm Lighting','light': 'Warm Lighting',
    'lamp': 'Desk Lamp',        'pendant': 'Pendant Lighting',
    'chandelier': 'Crystal Chandelier',
    'sofa': 'Sofa',             'couch': 'Sofa',
    'bed': 'Bed Frame',         'rug': 'Area Rug',
    'carpet': 'Area Rug',       'curtain': 'Curtains',
    'plant': 'Indoor Plants',   'mirror': 'Wall Mirror',
    'wardrobe': 'Wardrobe',     'flooring': 'Flooring',
    'hardwood': 'Hardwood Flooring',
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
    if (!fs.existsSync(absolutePath)) throw new Error(`Image not found: ${absolutePath}`);
    const buf = fs.readFileSync(absolutePath);
    console.log(`   📦 Image loaded: ${(buf.length / 1024).toFixed(1)} KB`);
    return buf;
  } else if (uploadedImagePath.startsWith('http')) {
    console.log(`   🌐 Fetching from URL: ${uploadedImagePath}`);
    const res = await fetch(uploadedImagePath);
    if (!res.ok) throw new Error(`Failed to fetch image: ${res.statusText}`);
    const buf = Buffer.from(await res.arrayBuffer());
    console.log(`   📦 Image loaded: ${(buf.length / 1024).toFixed(1)} KB`);
    return buf;
  }
  throw new Error(`Invalid image path: ${uploadedImagePath}`);
}

// ─── Image Saver ─────────────────────────────────────────────────

async function saveOutputImage(buffer) {
  const fileName   = `generated-${Date.now()}-${Math.round(Math.random() * 1e6)}.png`;
  const uploadsDir = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
  fs.writeFileSync(path.join(uploadsDir, fileName), buffer);
  console.log(`   💾 Saved: uploads/${fileName} (${(buffer.length / 1024).toFixed(1)} KB)`);
  return `/uploads/${fileName}`;
}

// ─── Stability AI — Structure Control ────────────────────────────

/**
 * Uses Node.js built-in FormData + Blob (Node 18+) to build
 * the multipart request correctly. This avoids the boundary-string
 * bug that occurs when mixing the 'form-data' npm package with
 * native fetch.
 */
async function callStructureControl(imageBuffer, prompt, negativePrompt) {
  // Determine MIME type from buffer magic bytes
  // JPEG starts with FF D8, PNG starts with 89 50
  const isJpeg = imageBuffer[0] === 0xFF && imageBuffer[1] === 0xD8;
  const mimeType = isJpeg ? 'image/jpeg' : 'image/png';
  const fileName  = isJpeg ? 'room.jpg'  : 'room.png';

  console.log(`   🖼️  Image type detected: ${mimeType}`);

  // Build FormData using Node.js built-in (NOT the npm package)
  // This ensures fetch sets the Content-Type boundary correctly
  const form = new FormData();
  form.append('image',           new Blob([imageBuffer], { type: mimeType }), fileName);
  form.append('prompt',          prompt);
  form.append('negative_prompt', negativePrompt);
  form.append('output_format',   'png');
  form.append('strength',        '0.4'); // 0.4 = preserves structure, allows style change

  console.log(`\n   🌐 POST ${STRUCTURE_ENDPOINT}`);
  console.log(`   ⚙️  strength=0.4 | output_format=png`);
  console.log(`   📝 Prompt (truncated): ${prompt.substring(0, 100)}...`);
  console.log(`   ⏳ Calling Stability AI Structure Control...`);

  const startTime = Date.now();

  const response = await fetch(STRUCTURE_ENDPOINT, {
    method:  'POST',
    headers: {
      'Authorization': `Bearer ${STABILITY_API_KEY}`,
      'Accept':        'image/*',
      // ⚠️ Do NOT manually set Content-Type here —
      // fetch sets it automatically with the correct boundary
    },
    body:   form,
    signal: AbortSignal.timeout(120_000), // 2 minute timeout
  });

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`   📡 HTTP ${response.status} received in ${elapsed}s`);

  if (!response.ok) {
    const errText = await response.text();
    console.error(`   ❌ Error body: ${errText.substring(0, 400)}`);
    throw new Error(`Stability AI HTTP ${response.status}: ${errText.substring(0, 200)}`);
  }

  const arrayBuffer  = await response.arrayBuffer();
  const outputBuffer = Buffer.from(arrayBuffer);
  console.log(`   ✅ Image received: ${(outputBuffer.length / 1024).toFixed(1)} KB`);
  return outputBuffer;
}

// ─── Main Export ─────────────────────────────────────────────────

/**
 * Generates a structure-preserved room redesign using Stability AI.
 *
 * ✅ Keeps: room layout, perspective, walls, windows, furniture positions
 * ✅ Changes: colors, materials, textures, lighting, decor style
 *
 * @param {string} uploadedImagePath  /uploads/... path or external URL
 * @param {string} prompt             User's redesign instruction
 * @param {string} style              Design style (Modern, Luxury, etc.)
 * @param {string} budget             Budget tier
 */
export const generateDesign = async (uploadedImagePath, prompt, style, budget) => {
  const addedItems = extractItemsFromPrompt(prompt, style);

  // ── No API key → mock mode ────────────────────────────────────
  if (!STABILITY_API_KEY) {
    console.log('🎨 [MOCK MODE] No STABILITY_API_KEY — returning placeholder');
    await new Promise((r) => setTimeout(r, 1500));
    return { generatedImage: STYLE_MOCK_IMAGES[style] || STYLE_MOCK_IMAGES.Modern, addedItems };
  }

  console.log('\n════════════════════════════════════════════════════');
  console.log('🚀 [AI SERVICE] VisionDecor Structure-Preserving Redesign');
  console.log('════════════════════════════════════════════════════');
  console.log(`   Style  : ${style}  |  Budget: ${budget}`);
  console.log(`   Image  : ${uploadedImagePath}`);

  try {
    const imageBuffer = await loadImageBuffer(uploadedImagePath);
    const fullPrompt  = buildPrompt(prompt, style);
    const outputBuffer = await callStructureControl(imageBuffer, fullPrompt, NEGATIVE_PROMPT);
    const generatedImage = await saveOutputImage(outputBuffer);

    console.log('\n════════════════════════════════════════════════════');
    console.log(`✅ [AI SERVICE] Redesign complete → ${generatedImage}`);
    console.log('════════════════════════════════════════════════════\n');

    return { generatedImage, addedItems };

  } catch (error) {
    console.error('\n════════════════════════════════════════════════════');
    console.error(`❌ [AI SERVICE] Failed: ${error.message}`);
    console.error('   Falling back to mock image...');
    console.error('════════════════════════════════════════════════════\n');
    return { generatedImage: STYLE_MOCK_IMAGES[style] || STYLE_MOCK_IMAGES.Modern, addedItems };
  }
};

export default { generateDesign };
