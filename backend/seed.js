const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');

dotenv.config();

const products = [
  {
    name: 'Wireless Bluetooth Headphones',
    description: 'Premium noise-cancelling wireless headphones with 30-hour battery life, deep bass, and crystal-clear audio. Perfect for music lovers and professionals.',
    price: 79.99,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop',
    category: 'Electronics',
    brand: 'AudioTech',
    countInStock: 25,
    rating: 4.5,
    numReviews: 128
  },
  {
    name: 'Smart Watch Pro',
    description: 'Feature-packed smartwatch with heart rate monitor, GPS tracking, sleep analysis, and 7-day battery life. Water resistant up to 50m.',
    price: 199.99,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop',
    category: 'Electronics',
    brand: 'TechWear',
    countInStock: 15,
    rating: 4.3,
    numReviews: 95
  },
  {
    name: '4K Ultra HD Camera',
    description: 'Professional-grade 4K camera with 24MP sensor, image stabilization, and interchangeable lens system. Ideal for photography enthusiasts.',
    price: 549.99,
    image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&h=500&fit=crop',
    category: 'Electronics',
    brand: 'PixelPro',
    countInStock: 8,
    rating: 4.7,
    numReviews: 63
  },
  {
    name: 'Portable Bluetooth Speaker',
    description: 'Compact waterproof speaker with 360-degree sound, 12-hour battery life, and built-in microphone for calls.',
    price: 49.99,
    image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500&h=500&fit=crop',
    category: 'Electronics',
    brand: 'SoundWave',
    countInStock: 40,
    rating: 4.2,
    numReviews: 210
  },
  {
    name: 'Classic Denim Jacket',
    description: 'Timeless denim jacket made from premium cotton. Features button closure, chest pockets, and adjustable waist tabs.',
    price: 89.99,
    image: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500&h=500&fit=crop',
    category: 'Clothing',
    brand: 'UrbanStyle',
    countInStock: 30,
    rating: 4.4,
    numReviews: 76
  },
  {
    name: 'Premium Cotton T-Shirt',
    description: 'Ultra-soft 100% organic cotton t-shirt with a relaxed fit. Available in multiple colors. Pre-shrunk and fade-resistant.',
    price: 29.99,
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&h=500&fit=crop',
    category: 'Clothing',
    brand: 'ComfortWear',
    countInStock: 100,
    rating: 4.6,
    numReviews: 342
  },
  {
    name: 'Running Sneakers',
    description: 'Lightweight running shoes with responsive cushioning, breathable mesh upper, and durable rubber outsole for all terrains.',
    price: 119.99,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=500&fit=crop',
    category: 'Clothing',
    brand: 'SpeedRunner',
    countInStock: 20,
    rating: 4.8,
    numReviews: 189
  },
  {
    name: 'Leather Crossbody Bag',
    description: 'Handcrafted genuine leather crossbody bag with adjustable strap, multiple compartments, and antique brass hardware.',
    price: 69.99,
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500&h=500&fit=crop',
    category: 'Clothing',
    brand: 'LeatherCraft',
    countInStock: 18,
    rating: 4.1,
    numReviews: 54
  },
  {
    name: 'The Art of Programming',
    description: 'Comprehensive guide to software development covering algorithms, data structures, design patterns, and best practices for modern programming.',
    price: 39.99,
    image: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=500&h=500&fit=crop',
    category: 'Books',
    brand: 'TechPress',
    countInStock: 50,
    rating: 4.9,
    numReviews: 421
  },
  {
    name: 'Modern Web Development',
    description: 'Learn full-stack web development with React, Node.js, and MongoDB. Includes hands-on projects and real-world examples.',
    price: 44.99,
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&h=500&fit=crop',
    category: 'Books',
    brand: 'CodeBooks',
    countInStock: 35,
    rating: 4.6,
    numReviews: 198
  },
  {
    name: 'Stainless Steel Water Bottle',
    description: 'Double-wall vacuum insulated water bottle that keeps drinks cold for 24 hours or hot for 12 hours. BPA-free, leak-proof lid.',
    price: 24.99,
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500&h=500&fit=crop',
    category: 'Home & Kitchen',
    brand: 'HydroLife',
    countInStock: 60,
    rating: 4.3,
    numReviews: 287
  },
  {
    name: 'Ceramic Coffee Mug Set',
    description: 'Set of 4 handcrafted ceramic coffee mugs with unique glazed finish. Microwave and dishwasher safe. 12oz capacity each.',
    price: 34.99,
    image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=500&h=500&fit=crop',
    category: 'Home & Kitchen',
    brand: 'ArtisanHome',
    countInStock: 22,
    rating: 4.5,
    numReviews: 156
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');

    // Clear existing data
    await User.deleteMany();
    await Product.deleteMany();
    await Order.deleteMany();
    console.log('Data cleared');

    // Create admin user
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'password123',
      isAdmin: true
    });
    console.log('Admin user created: admin@example.com / password123');

    // Create test user
    await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      isAdmin: false
    });
    console.log('Test user created: john@example.com / password123');

    // Create products
    await Product.insertMany(products);
    console.log(`${products.length} products created`);

    console.log('\nSeed completed successfully!');
    process.exit();
  } catch (error) {
    // console.error(`Error: ${error.message}`);
    console.error(error);
    process.exit(1);
  }
};

seedDB();