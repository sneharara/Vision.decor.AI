import Product from '../models/productModel.js';
import fs from 'fs';
import path from 'path';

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

/**
 * @desc    Create a new product
 * @route   POST /api/products
 * @access  Private/Admin
 */
export const createProduct = async (req, res) => {
  try {
    const { category, name, description, price, platform, purchaseLink } = req.body;

    if (!category || !name || !description || !price || !platform || !purchaseLink) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    let image = '';
    if (req.file) {
      image = `/uploads/${req.file.filename}`;
    } else if (req.body.image) {
      image = req.body.image;
    } else {
      return res.status(400).json({ message: 'Product image is required.' });
    }

    const product = await Product.create({
      category,
      name,
      description,
      price: Number(price),
      platform,
      image,
      purchaseLink
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Update a product
 * @route   PUT /api/products/:id
 * @access  Private/Admin
 */
export const updateProduct = async (req, res) => {
  try {
    const { category, name, description, price, platform, purchaseLink } = req.body;
    
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    if (category) product.category = category;
    if (name) product.name = name;
    if (description) product.description = description;
    if (price) product.price = Number(price);
    if (platform) product.platform = platform;
    if (purchaseLink) product.purchaseLink = purchaseLink;

    if (req.file) {
      // Delete old local file if any
      if (product.image && product.image.startsWith('/uploads/')) {
        const oldFilename = product.image.replace('/uploads/', '');
        const oldPath = path.join(process.cwd(), 'uploads', oldFilename);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      product.image = `/uploads/${req.file.filename}`;
    } else if (req.body.image) {
      product.image = req.body.image;
    }

    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Delete a product
 * @route   DELETE /api/products/:id
 * @access  Private/Admin
 */
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    // Delete local file if it was uploaded
    if (product.image && product.image.startsWith('/uploads/')) {
      const filename = product.image.replace('/uploads/', '');
      const filePath = path.join(process.cwd(), 'uploads', filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Product removed successfully.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
