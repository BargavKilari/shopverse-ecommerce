const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config();

const User = require('../models/User');
const Product = require('../models/Product');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce');
  console.log('MongoDB connected for seeding...');
};

const seedData = async () => {
  await connectDB();

  // Clear existing data
  await User.deleteMany({});
  await Product.deleteMany({});
  console.log('Cleared existing data');

  // Create users
  const adminPassword = await bcrypt.hash('admin123', 10);
  const userPassword = await bcrypt.hash('user123', 10);

  const users = await User.insertMany([
    {
      name: 'Admin User',
      email: 'admin@shop.com',
      password: adminPassword,
      role: 'admin',
    },
    {
      name: 'John Doe',
      email: 'john@example.com',
      password: userPassword,
      role: 'user',
    },
    {
      name: 'Jane Smith',
      email: 'jane@example.com',
      password: userPassword,
      role: 'user',
    },
  ]);
  console.log(`✅ Created ${users.length} users`);

  // Create products
  const products = await Product.insertMany([
    {
      name: 'Wireless Noise-Cancelling Headphones',
      description: 'Premium over-ear headphones with active noise cancellation, 30-hour battery life, and crystal-clear sound quality.',
      price: 299.99,
      category: 'Electronics',
      stock: 50,
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
      rating: 4.5,
      numReviews: 128,
    },
    {
      name: 'Ergonomic Office Chair',
      description: 'Fully adjustable ergonomic chair with lumbar support, breathable mesh back, and 360-degree swivel.',
      price: 449.99,
      category: 'Furniture',
      stock: 25,
      image: 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=400',
      rating: 4.3,
      numReviews: 89,
    },
    {
      name: 'Mechanical Gaming Keyboard',
      description: 'RGB backlit mechanical keyboard with Cherry MX switches, aluminum frame, and programmable macros.',
      price: 159.99,
      category: 'Electronics',
      stock: 75,
      image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400',
      rating: 4.7,
      numReviews: 214,
    },
    {
      name: 'Premium Yoga Mat',
      description: 'Eco-friendly non-slip yoga mat with alignment lines, 6mm thickness for joint comfort.',
      price: 79.99,
      category: 'Sports',
      stock: 100,
      image: 'https://images.unsplash.com/photo-1601925228025-3b54fe33cbf8?w=400',
      rating: 4.6,
      numReviews: 176,
    },
    {
      name: 'Stainless Steel Water Bottle',
      description: 'Insulated 32oz water bottle keeps drinks cold 24hrs / hot 12hrs. BPA-free with leak-proof lid.',
      price: 34.99,
      category: 'Sports',
      stock: 200,
      image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400',
      rating: 4.8,
      numReviews: 342,
    },
    {
      name: 'Smart LED Desk Lamp',
      description: 'Touch-controlled desk lamp with adjustable color temperature, USB charging port, and eye-care mode.',
      price: 59.99,
      category: 'Electronics',
      stock: 60,
      image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400',
      rating: 4.4,
      numReviews: 95,
    },
    {
      name: 'Leather Crossbody Bag',
      description: 'Genuine leather crossbody bag with multiple compartments, adjustable strap, and brass hardware.',
      price: 189.99,
      category: 'Fashion',
      stock: 30,
      image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400',
      rating: 4.5,
      numReviews: 67,
    },
    {
      name: 'Coffee Maker with Grinder',
      description: 'Built-in conical burr grinder, 12-cup carafe, programmable timer, and brew-strength control.',
      price: 249.99,
      category: 'Kitchen',
      stock: 40,
      image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400',
      rating: 4.6,
      numReviews: 158,
    },
    {
      name: 'Running Shoes - Men\'s',
      description: 'Lightweight cushioned running shoes with breathable mesh upper and responsive foam midsole.',
      price: 129.99,
      category: 'Sports',
      stock: 85,
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
      rating: 4.4,
      numReviews: 203,
    },
    {
      name: 'Wireless Charging Pad',
      description: 'Fast wireless charger compatible with all Qi-enabled devices. Slim design with LED indicator.',
      price: 39.99,
      category: 'Electronics',
      stock: 150,
      image: 'https://images.unsplash.com/photo-1586495777744-4e6232bf0809?w=400',
      rating: 4.2,
      numReviews: 119,
    },
  ]);
  console.log(`✅ Created ${products.length} products`);

  console.log('\n🎉 Database seeded successfully!');
  console.log('\nTest Credentials:');
  console.log('  Admin: admin@shop.com / admin123');
  console.log('  User:  john@example.com / user123');

  process.exit(0);
};

seedData().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
