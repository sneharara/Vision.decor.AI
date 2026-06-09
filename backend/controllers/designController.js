import Design from '../models/designModel.js';
import aiService from '../services/aiService.js';
import productExtractionService from '../services/productExtractionService.js';
import productRecommendationService from '../services/productRecommendationService.js';
import fs from 'fs';
import path from 'path';

/**
 * @desc    Create a new room design
 * @route   POST /api/designs
 * @access  Private
 */
export const createDesign = async (req, res) => {
  try {
    const { prompt, style, budget, projectName } = req.body;

    if (!prompt || !style || !budget) {
      return res.status(400).json({ message: 'Prompt, style, and budget are required.' });
    }

    // Determine uploaded image path. Use uploaded file, or fallback if none provided.
    let uploadedImage = '';
    if (req.file) {
      // Relative path that can be served statically
      uploadedImage = `/uploads/${req.file.filename}`;
    } else if (req.body.uploadedImage) {
      // Direct base64 or external url fallback
      uploadedImage = req.body.uploadedImage;
    } else {
      // Default placeholder if nothing is supplied
      uploadedImage = 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80';
    }

    // Call the AI Service abstraction layer
    const aiResult = await aiService.generateDesign(
      uploadedImage,
      prompt,
      style,
      budget
    );

    // Extract furniture/decor elements from prompt
    const extracted = await productExtractionService.extractFurniture(prompt);

    // Get recommendations from matched products
    const recommendations = await productRecommendationService.getRecommendations(extracted, budget);

    // Save to MongoDB
    const design = await Design.create({
      userId: req.user._id,
      uploadedImage,
      prompt,
      style,
      budget,
      projectName: projectName || 'My Studio',
      generatedImage: aiResult.generatedImage,
      addedItems: aiResult.addedItems && aiResult.addedItems.length > 0 ? aiResult.addedItems : extracted,
      extractedItems: extracted,
      recommendedProducts: recommendations,
      isSaved: false
    });

    res.status(201).json(design);
  } catch (error) {
    console.error('Error creating design:', error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get all designs for the authenticated user
 * @route   GET /api/designs
 * @access  Private
 */
export const getDesigns = async (req, res) => {
  try {
    const designs = await Design.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(designs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get a single design by ID
 * @route   GET /api/designs/:id
 * @access  Private
 */
export const getDesignById = async (req, res) => {
  try {
    const design = await Design.findById(req.params.id);

    if (!design) {
      return res.status(404).json({ message: 'Design not found' });
    }

    // Check if the design belongs to the authenticated user
    if (design.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    res.json(design);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Toggle saved status of a design
 * @route   PUT /api/designs/:id/save
 * @access  Private
 */
export const toggleSaveDesign = async (req, res) => {
  try {
    const design = await Design.findById(req.params.id);

    if (!design) {
      return res.status(404).json({ message: 'Design not found' });
    }

    if (design.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    design.isSaved = !design.isSaved;
    await design.save();

    res.json(design);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Delete a design by ID
 * @route   DELETE /api/designs/:id
 * @access  Private
 */
export const deleteDesign = async (req, res) => {
  try {
    const design = await Design.findById(req.params.id);

    if (!design) {
      return res.status(404).json({ message: 'Design not found' });
    }

    if (design.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    // Try to delete local file if it was uploaded locally
    if (design.uploadedImage.startsWith('/uploads/')) {
      const filename = design.uploadedImage.replace('/uploads/', '');
      const filePath = path.join(process.cwd(), 'uploads', filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await Design.findByIdAndDelete(req.params.id);

    res.json({ message: 'Design removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
