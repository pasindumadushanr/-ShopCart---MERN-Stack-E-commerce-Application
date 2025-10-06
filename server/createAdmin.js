import mongoose from 'mongoose';
import { User } from './src/models/User.js';
import { hashPassword } from './src/utils/auth.js';
import dotenv from 'dotenv';

dotenv.config();

const createAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@shopmart.lk' });
    if (existingAdmin) {
      console.log('❌ Admin user already exists with email: admin@shopmart.lk');
      process.exit(0);
    }

    // Create admin user
    const adminUser = new User({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@shopmart.lk',
      password: 'Admin123!', // Will be hashed by pre-save middleware
      role: 'admin',
      phone: '+94771234567',
      isActive: true,
      isEmailVerified: true,
      authProvider: 'local'
    });

    await adminUser.save();
    console.log('✅ Admin user created successfully!');
    console.log('📧 Email: admin@shopmart.lk');
    console.log('🔑 Password: Admin123!');
    console.log('👑 Role: admin');

  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('✅ Database connection closed');
    process.exit(0);
  }
};

createAdmin();