import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      required: true,
      enum: ['Wallpaper', 'Study Table', 'Chair', 'Bookshelf', 'Lighting'],
    },
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    platform: {
      type: String,
      required: true,
      enum: ['Amazon', 'Flipkart', 'Meesho'],
    },
    image: {
      type: String,
      required: true,
    },
    purchaseLink: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Product = mongoose.model('Product', productSchema);

export default Product;
