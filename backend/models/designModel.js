import mongoose from 'mongoose';

const designSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    uploadedImage: {
      type: String,
      required: true,
    },
    prompt: {
      type: String,
      required: true,
    },
    style: {
      type: String,
      required: true,
      enum: ['Modern', 'Minimalist', 'Scandinavian', 'Luxury', 'Traditional'],
    },
    budget: {
      type: String,
      required: true,
      enum: ['₹10,000', '₹25,000', '₹50,000', '₹100,000+'],
    },
    generatedImage: {
      type: String,
      required: true,
    },
    addedItems: {
      type: [String],
      default: [],
    },
    isSaved: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const Design = mongoose.model('Design', designSchema);

export default Design;
