import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './models/productModel.js';

dotenv.config();

const products = [
  // Wallpaper
  {
    category: 'Wallpaper',
    name: 'IKEA SPÅN Peel and Stick Textured Wallpaper',
    description: 'Minimalist white textured self-adhesive wallpaper. Easy to mount and wipe clean, provides a sleek Scandinavian look.',
    price: 1499,
    platform: 'IKEA',
    image: 'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=600&q=80',
    purchaseLink: 'https://www.ikea.com/in/en/search/?q=wallpaper',
  },
  {
    category: 'Wallpaper',
    name: 'Rustic Wooden Planks Peel & Stick Wallpaper',
    description: 'Realistic brown wood grain wallpaper with 3D texture. Waterproof vinyl material perfect for cozy accents and feature walls.',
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
    name: 'Urban Ladder Solid Sheesham Wood Study Table',
    description: 'Premium solid wood writing desk with built-in side drawers. Rich walnut finish, blending timeless look with workstation functionality.',
    price: 15999,
    platform: 'Urban Ladder',
    image: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=600&q=80',
    purchaseLink: 'https://www.urbanladder.com/study-table',
  },
  {
    category: 'Study Table',
    name: 'Pepperfry Industrial Metal & Oak Study Desk',
    description: 'Sleek and sturdy rectangular writing desk. Combining natural oak-finished tabletop with a heavy-duty powder-coated black metal frame.',
    price: 7499,
    platform: 'Pepperfry',
    image: 'https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?auto=format&fit=crop&w=600&q=80',
    purchaseLink: 'https://www.pepperfry.com/site_search?q=study+table',
  },
  {
    category: 'Study Table',
    name: 'IKEA MICKE Compact Study Desk',
    description: 'Minimalist white study desk featuring a clean layout with built-in cable management and side drawers.',
    price: 6999,
    platform: 'IKEA',
    image: 'https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?auto=format&fit=crop&w=600&q=80',
    purchaseLink: 'https://www.ikea.com/in/en/search/?q=micke+desk',
  },
  {
    category: 'Study Table',
    name: 'Modern Wood Study Desk with Metal Legs',
    description: 'Sleek and sturdy rectangular writing desk. Combining natural wood tabletop with heavy-duty black metal frame.',
    price: 4499,
    platform: 'Amazon',
    image: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=600&q=80',
    purchaseLink: 'https://www.amazon.in/s?k=modern+study+table',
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
    name: 'IKEA LÅNGFJÄLL Ergonomic Conference Chair',
    description: 'Elegant lightly curved design conference chair with wheels. Built-in tilt mechanism and ergonomic support.',
    price: 11990,
    platform: 'IKEA',
    image: 'https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&w=600&q=80',
    purchaseLink: 'https://www.ikea.com/in/en/search/?q=langfjall',
  },
  {
    category: 'Chair',
    name: 'Pepperfry Tufted Velvet Accent Chair',
    description: 'Premium Nordic fabric cushioned armchair with solid oak legs. Perfect reading corner accessory or study desk seat.',
    price: 8499,
    platform: 'Pepperfry',
    image: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=600&q=80',
    purchaseLink: 'https://www.pepperfry.com/site_search?q=accent+chair',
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
    name: 'IKEA BILLY Bookcase',
    description: 'The iconic Scandinavian bookcase. Highly adjustable shelves and a clean white finish, fits into any room layout.',
    price: 4999,
    platform: 'IKEA',
    image: 'https://images.unsplash.com/photo-1594620302200-9a762244a156?auto=format&fit=crop&w=600&q=80',
    purchaseLink: 'https://www.ikea.com/in/en/search/?q=billy',
  },
  {
    category: 'Bookshelf',
    name: 'Urban Ladder Mid-Century Modern Bookshelf',
    description: 'Premium wood bookcase featuring staggered open shelves and sliding door cabinet at the base. Gorgeous teak veneer.',
    price: 18999,
    platform: 'Urban Ladder',
    image: 'https://images.unsplash.com/photo-1594620302200-9a762244a156?auto=format&fit=crop&w=600&q=80',
    purchaseLink: 'https://www.urbanladder.com/bookshelf',
  },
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
    name: 'Pepperfry Floating Oak Wall Shelves Set of 3',
    description: 'Easy-to-mount floating oak wooden shelves. Decorate empty wall spaces while showcasing books, candles, and plants.',
    price: 1299,
    platform: 'Pepperfry',
    image: 'https://images.unsplash.com/photo-1506898667547-42e22a46e827?auto=format&fit=crop&w=600&q=80',
    purchaseLink: 'https://www.pepperfry.com/site_search?q=floating+shelves',
  },

  // Lighting
  {
    category: 'Lighting',
    name: 'Myntra Home Nordic Wooden Pendant Light',
    description: 'Stunning minimalist single dome pendant light crafted with birch wood accents. Emits soft warm decorative illumination.',
    price: 2199,
    platform: 'Myntra',
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80',
    purchaseLink: 'https://www.myntra.com/lamp-pendant',
  },
  {
    category: 'Lighting',
    name: 'Ajio Luxe Brass Desk Table Lamp',
    description: 'Elegant brass-finished architect desk lamp with a sturdy marble base. Offers customizable warm targeted task lighting.',
    price: 3499,
    platform: 'Ajio',
    image: 'https://images.unsplash.com/photo-1534224039826-c7a0dea0e66a?auto=format&fit=crop&w=600&q=80',
    purchaseLink: 'https://www.ajio.com/s/lamps-lighting',
  },
  {
    category: 'Lighting',
    name: 'IKEA FADO Globe Table Lamp',
    description: 'Globe lamp made of tinted glass that creates soft, cozy mood lighting. Excellent bedside or desktop accent lamp.',
    price: 1499,
    platform: 'IKEA',
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80',
    purchaseLink: 'https://www.ikea.com/in/en/search/?q=fado',
  },
  {
    category: 'Lighting',
    name: 'Warm LED Dome Pendant Light',
    description: 'Industrial vintage style single light fixture in matte black finish. Emits soft, warm decorative illumination.',
    price: 1299,
    platform: 'Amazon',
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80',
    purchaseLink: 'https://www.amazon.in/s?k=pendant+light',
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
