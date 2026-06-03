/**
 * AI Service Abstraction Layer
 * 
 * This service is designed to isolate the AI generation logic from controllers.
 * Currently, it serves mock data mimicking the results of an AI room generation model.
 * 
 * FUTURE INTEGRATION PATHWAYS:
 * 1. OpenAI Image Generation:
 *    Integrate `openai.images.generate()` (DALL-E 3) inside `generateDesign` by uploading the original 
 *    image as a variation or using a detailed image-to-image pipeline, passing the user prompt, 
 *    style, and budget details to standardise the generated room layout.
 * 
 * 2. Prompt Analysis & Furniture Extraction:
 *    Integrate OpenAI GPT-4o with structured JSON outputs. Send the prompt text to GPT-4o 
 *    asking it to analyze the text and extract furniture or decor items to purchase.
 *    E.g. Prompt: "Transform this room into a study with wooden wallpaper and an ergonomic chair"
 *    Output: ["Wallpaper", "Chair"] or specific tags.
 * 
 * 3. Product Recommendation Engine:
 *    Query the DB `Product` collection using the extracted items to match products matching the
 *    extracted categories and user's budget range.
 */

const STYLE_MOCK_IMAGES = {
  Modern: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
  Minimalist: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
  Scandinavian: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=80',
  Luxury: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
  Traditional: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80'
};

const STYLE_MOCK_ITEMS = {
  Modern: ['Wooden Wallpaper', 'Ergonomic Chair', 'Study Table', 'Floating Shelves', 'Warm Lighting'],
  Minimalist: ['Textured Wallpaper', 'Sleek Metal Desk', 'Minimalist Stool', 'Floating Shelf', 'LED Desk Lamp'],
  Scandinavian: ['Oak Wood Wallpaper', 'White Pine Study Table', 'Comfy Fabric Chair', 'Ladder Bookshelf', 'Pendant Lighting'],
  Luxury: ['Marble Accent Wallpaper', 'Mahogany Study Desk', 'Leather Executive Chair', 'Built-in Bookcase', 'Crystal Desk Chandelier'],
  Traditional: ['Vintage Damask Wallpaper', 'Classic Walnut Desk', 'Tufted Leather Chair', 'Heavy Wood Bookshelf', 'Brass Table Lamp']
};

/**
 * Generates a redesigned room interior based on prompt, style, and budget.
 * 
 * @param {string} uploadedImagePath Path or URL of the original uploaded image
 * @param {string} prompt Text prompt containing instructions
 * @param {string} style Selected style (e.g., Modern, Minimalist)
 * @param {string} budget Selected budget (e.g., ₹25,000)
 * @returns {Promise<{generatedImage: string, addedItems: string[]}>} Mocked or generated design results
 */
export const generateDesign = async (uploadedImagePath, prompt, style, budget) => {
  // Simulate API delay (e.g., 2 seconds) to mimic AI generation latency
  await new Promise((resolve) => setTimeout(resolve, 2000));

  // Determine mock output image based on selected style, fallback to Modern
  const generatedImage = STYLE_MOCK_IMAGES[style] || STYLE_MOCK_IMAGES.Modern;
  
  // Extract mock items based on style
  const addedItems = STYLE_MOCK_ITEMS[style] || STYLE_MOCK_ITEMS.Modern;

  return {
    generatedImage,
    addedItems
  };
};

export default {
  generateDesign
};
