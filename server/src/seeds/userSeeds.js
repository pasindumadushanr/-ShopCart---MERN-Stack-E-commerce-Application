const User = require('../models/User');

const sampleUsers = [
  {
    name: 'Admin User',
    email: 'admin@shopmart.lk',
    password: 'Admin123!',
    role: 'admin',
    phone: '+94771234567',
    addresses: [
      {
        type: 'home',
        fullName: 'Admin User',
        phone: '+94771234567',
        addressLine1: '123 Main Street',
        addressLine2: 'Colombo 03',
        city: 'Colombo',
        postalCode: '00300',
        province: 'Western',
        country: 'Sri Lanka',
        isDefault: true
      }
    ],
    isEmailVerified: true,
    isActive: true
  },
  {
    name: 'John Perera',
    email: 'john.perera@gmail.com',
    password: 'User123!',
    role: 'user',
    phone: '+94712345678',
    addresses: [
      {
        type: 'home',
        fullName: 'John Perera',
        phone: '+94712345678',
        addressLine1: '456 Galle Road',
        addressLine2: 'Mount Lavinia',
        city: 'Colombo',
        postalCode: '10370',
        province: 'Western',
        country: 'Sri Lanka',
        isDefault: true
      },
      {
        type: 'office',
        fullName: 'John Perera',
        phone: '+94712345678',
        addressLine1: 'Level 5, World Trade Center',
        addressLine2: 'Echelon Square',
        city: 'Colombo',
        postalCode: '00100',
        province: 'Western',
        country: 'Sri Lanka',
        isDefault: false
      }
    ],
    isEmailVerified: true,
    isActive: true
  },
  {
    name: 'Saman Silva',
    email: 'saman.silva@yahoo.com',
    password: 'User123!',
    role: 'user',
    phone: '+94723456789',
    addresses: [
      {
        type: 'home',
        fullName: 'Saman Silva',
        phone: '+94723456789',
        addressLine1: '789 Kandy Road',
        addressLine2: 'Kadawatha',
        city: 'Gampaha',
        postalCode: '11850',
        province: 'Western',
        country: 'Sri Lanka',
        isDefault: true
      }
    ],
    isEmailVerified: true,
    isActive: true
  },
  {
    name: 'Nimal Fernando',
    email: 'nimal.fernando@hotmail.com',
    password: 'User123!',
    role: 'user',
    phone: '+94734567890',
    addresses: [
      {
        type: 'home',
        fullName: 'Nimal Fernando',
        phone: '+94734567890',
        addressLine1: '321 Negombo Road',
        addressLine2: 'Wattala',
        city: 'Gampaha',
        postalCode: '11300',
        province: 'Western',
        country: 'Sri Lanka',
        isDefault: true
      }
    ],
    isEmailVerified: true,
    isActive: true
  },
  {
    name: 'Kamala Jayawardana',
    email: 'kamala.jaya@gmail.com',
    password: 'User123!',
    role: 'user',
    phone: '+94745678901',
    addresses: [
      {
        type: 'home',
        fullName: 'Kamala Jayawardana',
        phone: '+94745678901',
        addressLine1: '654 High Level Road',
        addressLine2: 'Maharagama',
        city: 'Colombo',
        postalCode: '10280',
        province: 'Western',
        country: 'Sri Lanka',
        isDefault: true
      }
    ],
    isEmailVerified: true,
    isActive: true
  },
  {
    name: 'Ruwan Dissanayake',
    email: 'ruwan.dissanayake@outlook.com',
    password: 'User123!',
    role: 'user',
    phone: '+94756789012',
    addresses: [
      {
        type: 'home',
        fullName: 'Ruwan Dissanayake',
        phone: '+94756789012',
        addressLine1: '987 Baseline Road',
        addressLine2: 'Homagama',
        city: 'Colombo',
        postalCode: '10200',
        province: 'Western',
        country: 'Sri Lanka',
        isDefault: true
      }
    ],
    isEmailVerified: true,
    isActive: true
  }
];

const seedUsers = async () => {
  try {
    // Clear existing users (except keep existing admin if any)
    const existingUsers = await User.find({ role: 'admin' });
    if (existingUsers.length === 0) {
      await User.deleteMany({});
    } else {
      await User.deleteMany({ role: { $ne: 'admin' } });
    }

    console.log('Creating sample users...');
    const createdUsers = [];
    
    for (const userData of sampleUsers) {
      const existingUser = await User.findOne({ email: userData.email });
      if (!existingUser) {
        const user = new User(userData);
        await user.save();
        createdUsers.push(user);
        console.log(`✓ Created user: ${user.name} (${user.email})`);
      } else {
        console.log(`- User already exists: ${userData.email}`);
      }
    }

    console.log(`\n✅ Users seeded successfully!`);
    console.log(`📊 Total users created: ${createdUsers.length}`);
    console.log('🔑 Test credentials:');
    console.log('   Admin: admin@shopmart.lk / Admin123!');
    console.log('   User: john.perera@gmail.com / User123!');
    
    return createdUsers;
  } catch (error) {
    console.error('❌ Error seeding users:', error.message);
    throw error;
  }
};

module.exports = { seedUsers, sampleUsers };