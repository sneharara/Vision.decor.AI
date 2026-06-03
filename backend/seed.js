import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './models/productModel.js';

dotenv.config();

const products = [
  // Wallpaper
  {
    category: 'Wallpaper',
    name: 'Rustic Wooden Planks Wallpaper',
    description: 'Self-adhesive peel and stick wallpaper with realistic wood grain texture. Waterproof and easy to clean, perfect for creating cozy accent walls.',
    price: 899,
    platform: 'Amazon',
    image: 'https://images.unsplash.com/photo-1531685222403-f928502d2b30?auto=format&fit=crop&w=600&q=80',
    purchaseLink: 'https://www.amazon.in/s?k=wooden+wallpaper',
  },
  {
    category: 'Wallpaper',
    name: 'Minimalist Geometric Gray Wallpaper',
    description: 'Premium modern geometric patterned wallpaper. Ideal for living rooms, study spaces, or bedroom feature walls.',
    price: 699,
    platform: 'Flipkart',
    image: 'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=600&q=80',
    purchaseLink: 'https://www.flipkart.com/search?q=geometric+wallpaper',
  },

  // Study Table
  {
    category: 'Study Table',
    name: 'Modern Wood Study Desk with Metal Legs',
    description: 'Sleek and sturdy rectangular writing desk. Combining natural wood tabletop with heavy-duty black metal frame.',
    price: 4499,
    platform: 'Amazon',
    image: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=600&q=80',
    purchaseLink: 'https://www.amazon.in/s?k=modern+study+table',
  },
  {
    category: 'Study Table',
    name: 'Scandinavian Compact White Writing Desk',
    description: 'Minimalist study desk featuring built-in storage drawers and elegant wooden legs. Perfect for small spaces.',
    price: 3299,
    platform: 'Flipkart',
    image: 'https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?auto=format&fit=crop&w=600&q=80',
    purchaseLink: 'https://www.flipkart.com/search?q=study+table',
  },

  // Chair
  {
    category: 'Chair',
    name: 'Ergonomic Mesh Office Chair',
    description: 'High-back desk chair with adjustable headrest, armrests, and 3D lumbar support. Breathable mesh seat for long hours.',
    price: 5999,
    platform: 'Amazon',
    image: 'https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&w=600&q=80',
    purchaseLink: 'https://www.amazon.in/s?k=ergonomic+chair',
  },
  {
    category: 'Chair',
    name: 'Premium Nordic Fabric Accent Chair',
    description: 'Comfortable cushioned occasional chair with solid oak legs. Perfect for a cozy reading corner or study setup.',
    price: 2499,
    platform: 'Meesho',
    image: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=600&q=80',
    purchaseLink: 'https://www.meesho.com/search?q=chair',
  },

  // Bookshelf
  {
    category: 'Bookshelf',
    name: '5-Tier Industrial Ladder Bookshelf',
    description: 'Wall-leaning design bookshelf featuring rustic wood shelves and a black iron frame. Provides ample vertical storage.',
    price: 2999,
    platform: 'Amazon',
    image: 'https://images.unsplash.com/photo-1594620302200-9a762244a156?auto=format&fit=crop&w=600&q=80',
    purchaseLink: 'https://www.amazon.in/s?k=ladder+bookshelf',
  },
  {
    category: 'Bookshelf',
    name: 'Floating Wall Shelves Set of 3',
    description: 'Easy-to-mount floating wooden shelves. Decorate your empty wall spaces while organizing books and plants.',
    price: 499,
    platform: 'Meesho',
    image: 'https://images.unsplash.com/photo-1506898667547-42e22a46e827?auto=format&fit=crop&w=600&q=80',
    purchaseLink: 'https://www.meesho.com/search?q=floating+shelves',
  },

  // Lighting
  {
    category: 'Lighting',
    name: 'Warm LED Dome Pendant Light',
    description: 'Industrial vintage style single light fixture in matte black finish. Emits soft, warm decorative illumination.',
    price: 1299,
    platform: 'Amazon',
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80',
    purchaseLink: 'https://www.amazon.in/s?k=pendant+light',
  },
  {
    category: 'Lighting',
    name: 'Adjustable Metal Architect Desk Lamp',
    description: 'Classic swing-arm task lamp with clamp and heavy base. Ideal desk accessory for targeted, glare-free study light.',
    price: 999,
    platform: 'Flipkart',
    image: 'https://images.unsplash.com/photo-1534224039826-c7a0dea0e66a?auto=format&fit=crop&w=600&q=80',
    purchaseLink: 'https://www.flipkart.com/search?q=desk+lamp',
  },
];

const seedProducts = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/vision-decor-ai';
    console.log('Connecting to database for seeding...');
    await mongoose.connect(mongoUri);
    console.log('Connected.');

    // Clear existing products
    console.log('Clearing existing products...');
    await Product.deleteMany({});

    // Seed new products
    console.log('Seeding products...');
    await Product.insertMany(products);

    console.log('Database successfully seeded with mock products!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error.message);
    process.exit(1);
  }
};

seedProducts();
