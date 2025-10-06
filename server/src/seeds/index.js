const mongoose = require('mongoose');
require('dotenv').config();

// Import seed functions
const { seedCategories } = require('./categorySeeds');
const { seedProducts } = require('./productSeeds');
const { seedUsers } = require('./userSeeds');

// Import models to ensure they're registered
require('../models');

const runSeeds = async () => {
  try {
    console.log('🚀 Starting database seeding process...\n');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/shopping-cart-mern', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB\n');

    // Run seeds in order (users first, then categories, then products)
    console.log('👥 Seeding Users...');
    await seedUsers();
    console.log('\n' + '='.repeat(50) + '\n');

    console.log('📁 Seeding Categories...');
    await seedCategories();
    console.log('\n' + '='.repeat(50) + '\n');

    console.log('🛍️  Seeding Products...');
    await seedProducts();
    console.log('\n' + '='.repeat(50) + '\n');

    console.log('🎉 All seeds completed successfully!');
    console.log('\n📊 Database Summary:');
    
    // Get counts for verification
    const User = require('../models/User');
    const Category = require('../models/Category');
    const Product = require('../models/Product');
    
    const userCount = await User.countDocuments();
    const categoryCount = await Category.countDocuments();
    const productCount = await Product.countDocuments();
    
    console.log(`   Users: ${userCount}`);
    console.log(`   Categories: ${categoryCount}`);
    console.log(`   Products: ${productCount}`);
    
    console.log('\n🔧 Next Steps:');
    console.log('   1. Start your server: npm run dev');
    console.log('   2. Test the API endpoints');
    console.log('   3. Check the populated data in your database');
    
    console.log('\n🔑 Test Credentials:');
    console.log('   Admin: admin@shopmart.lk / Admin123!');
    console.log('   User: john.perera@gmail.com / User123!');

  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    // Close the database connection
    await mongoose.disconnect();
    console.log('\n✅ Database connection closed');
    console.log('🏁 Seeding process completed!');
    process.exit(0);
  }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Rejection:', err.message);
  process.exit(1);
});

// Run the seeding process
if (require.main === module) {
  runSeeds();
}

module.exports = runSeeds;