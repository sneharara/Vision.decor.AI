import Product from '../models/productModel.js';

/**
 * @desc    Get all products
 * @route   GET /api/products
 * @access  Public
 */
export const getProducts = async (req, res) => {
  try {
    const products = await Product.find({});
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get products by category
 * @route   GET /api/products/:category
 * @access  Public
 */
export const getProductsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    
    // Perform a search on category
    const products = await Product.find({ category: category });
    
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
