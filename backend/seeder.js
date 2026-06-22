const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const products = require('./data/products');
const User = require('./models/userModel');
const Product = require('./models/productModel');
const Order = require('./models/orderModel');
const Category = require('./models/categoryModel');
const { connectDB } = require('./config/db');

dotenv.config();

const seedUsers = [
  {
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'password123',
    isAdmin: true,
  },
  {
    name: 'John Doe',
    email: 'customer@example.com',
    password: 'password123',
    isAdmin: false,
  },
];

const importData = async (silent = false) => {
  try {
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();
    await Category.deleteMany();

    const createdUsers = await User.insertMany(seedUsers);
    const adminUser = createdUsers[0]._id;

    const sampleProducts = products.map((product) => {
      return { ...product, user: adminUser };
    });

    await Product.insertMany(sampleProducts);

    // Extract unique categories from products list and seed Category model
    const uniqueCategories = [...new Set(products.map((p) => p.category))];
    const categorySeedData = uniqueCategories.map((name) => ({
      name,
      image: `/images/categories/${name.toLowerCase().replace(/ & /g, '_').replace(/ /g, '_')}.png`,
    }));
    await Category.insertMany(categorySeedData);

    if (!silent) {
      console.log('Data Imported successfully!');
    }
  } catch (error) {
    console.error(`Error importing data: ${error.message}`);
    if (!silent) {
      process.exit(1);
    }
  }
};

const destroyData = async () => {
  try {
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();
    await Category.deleteMany();

    console.log('Data Destroyed successfully!');
    process.exit();
  } catch (error) {
    console.error(`Error destroying data: ${error.message}`);
    process.exit(1);
  }
};

// Check if run directly from CLI
if (require.main === module) {
  const run = async () => {
    await connectDB();
    if (process.argv[2] === '-d') {
      await destroyData();
    } else {
      await importData();
      process.exit();
    }
  };
  run();
}

module.exports = { importData, destroyData };
