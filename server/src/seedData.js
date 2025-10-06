import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// Import models
import         },
        isActive: true,
        isAvailable: true,
        isFeatured: true
      },
      // Vegetables
      {
        name: 'Fresh Organic Carrots',
        slug: 'fresh-organic-carrots',
        description: {
          short: 'Fresh organic carrots - 1kg pack',
          detailed: 'Premium quality organic carrots, perfect for cooking, juicing or snacking.'
        },
        price: {
          original: 4.99,
          currency: 'USD'
        },
        category: categories.find(c => c.name === 'Vegetables')._id,
        stock: {
          quantity: 100,
          unit: 'kg',
          lowStockThreshold: 10
        },
        images: [
          {
            url: 'https://via.placeholder.com/400x400?text=Organic+Carrots',
            publicId: 'products/carrots-organic-sample',
            alt: 'Fresh Organic Carrots',
            isPrimary: true
          }
        ],
        isActive: true,
        isAvailable: true,
        isFeatured: false
      },
      // Fruits  
      {
        name: 'Fresh Red Apples',
        slug: 'fresh-red-apples',
        description: {
          short: 'Crispy red apples - 2kg pack',
          detailed: 'Sweet and crispy red apples, perfect for snacking or baking.'
        },
        price: {
          original: 6.99,
          currency: 'USD'
        },
        category: categories.find(c => c.name === 'Fruits')._id,
        stock: {
          quantity: 80,
          unit: 'kg',
          lowStockThreshold: 15
        },
        images: [
          {
            url: 'https://via.placeholder.com/400x400?text=Red+Apples',
            publicId: 'products/apples-red-sample',
            alt: 'Fresh Red Apples',
            isPrimary: true
          }
        ],
        isActive: true,
        isAvailable: true,
        isFeatured: true
      },
      // Cakes
      {
        name: 'Chocolate Birthday Cake',
        slug: 'chocolate-birthday-cake',
        description: {
          short: 'Delicious chocolate birthday cake',
          detailed: 'Rich chocolate cake with cream frosting, perfect for celebrations.'
        },
        price: {
          original: 24.99,
          currency: 'USD'
        },
        category: categories.find(c => c.name === 'Cakes')._id,
        stock: {
          quantity: 25,
          unit: 'piece',
          lowStockThreshold: 5
        },
        images: [
          {
            url: 'https://via.placeholder.com/400x400?text=Chocolate+Cake',
            publicId: 'products/chocolate-cake-sample',
            alt: 'Chocolate Birthday Cake',
            isPrimary: true
          }
        ],
        isActive: true,
        isAvailable: true,
        isFeatured: true
      },
      // Biscuits
      {
        name: 'Premium Chocolate Cookies',
        slug: 'premium-chocolate-cookies',
        description: {
          short: 'Premium chocolate chip cookies pack',
          detailed: 'Delicious homemade-style chocolate chip cookies, perfect for snacking.'
        },
        price: {
          original: 8.99,
          currency: 'USD'
        },
        category: categories.find(c => c.name === 'Biscuits')._id,
        stock: {
          quantity: 60,
          unit: 'pack',
          lowStockThreshold: 10
        },
        images: [
          {
            url: 'https://via.placeholder.com/400x400?text=Chocolate+Cookies',
            publicId: 'products/cookies-chocolate-sample',
            alt: 'Premium Chocolate Cookies',
            isPrimary: true
          }
        ],er } from "./models/User.js";
import { Category } from "./models/Category.js";
import { Product } from "./models/Product.js";

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected');

    // Clear existing data
    await User.deleteMany({});
    await Category.deleteMany({});
    await Product.deleteMany({});
    console.log('🗑️ Cleared existing data');

    // Create admin user
    const adminUser = await User.create({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@shopcart.com',
      password: await bcrypt.hash('admin123', 12),
      role: 'admin',
      isActive: true,
      isVerified: true
    });
    console.log('👤 Admin user created:', adminUser.email);

    // Create regular user
    const regularUser = await User.create({
      firstName: 'John',
      lastName: 'Doe',
      email: 'user@shopcart.com',
      password: await bcrypt.hash('user123', 12),
      role: 'user',
      isActive: true,
      isVerified: true
    });
    console.log('👤 Regular user created:', regularUser.email);

    // Create categories
    const categories = await Category.create([
      {
        name: 'Electronics',
        slug: 'electronics',
        description: 'Electronic devices and accessories',
        isActive: true
      },
      {
        name: 'Clothing',
        slug: 'clothing', 
        description: 'Fashion and apparel',
        isActive: true
      },
      {
        name: 'Books',
        slug: 'books',
        description: 'Books and educational materials', 
        isActive: true
      },
      {
        name: 'Vegetables',
        slug: 'vegetables',
        description: 'Fresh vegetables and organic produce',
        isActive: true
      },
      {
        name: 'Fruits',
        slug: 'fruits',
        description: 'Fresh fruits and seasonal produce',
        isActive: true
      },
      {
        name: 'Cakes',
        slug: 'cakes',
        description: 'Delicious cakes and desserts',
        isActive: true
      },
      {
        name: 'Biscuits',
        slug: 'biscuits',
        description: 'Cookies, biscuits and snacks',
        isActive: true
      }
    ]);
    console.log(`📂 Created ${categories.length} categories`);

    // Create products
    const products = await Product.create([
      {
        name: 'iPhone 15 Pro',
        slug: 'iphone-15-pro',
        description: {
          short: 'Latest iPhone with advanced features',
          detailed: 'The iPhone 15 Pro features titanium design, A17 Pro chip, and advanced camera system.'
        },
        price: {
          original: 999,
          currency: 'USD'
        },
        category: categories[0]._id,
        stock: {
          quantity: 50,
          lowStockThreshold: 5
        },
        images: [
          {
            url: 'https://via.placeholder.com/400x400?text=iPhone+15+Pro',
            publicId: 'products/iphone-15-pro-sample',
            alt: 'iPhone 15 Pro',
            isPrimary: true
          }
        ],
        isActive: true,
        isAvailable: true,
        isFeatured: true
      },
      {
        name: 'Samsung Galaxy S24',
        slug: 'samsung-galaxy-s24',
        description: {
          short: 'Premium Android smartphone',
          detailed: 'Samsung Galaxy S24 with AI features, excellent camera, and powerful performance.'
        },
        price: {
          original: 899,
          currency: 'USD'
        },
        category: categories[0]._id,
        stock: {
          quantity: 30,
          lowStockThreshold: 5
        },
        images: [
          {
            url: 'https://via.placeholder.com/400x400?text=Galaxy+S24',
            publicId: 'products/galaxy-s24-sample',
            alt: 'Samsung Galaxy S24',
            isPrimary: true
          }
        ],
        isActive: true,
        isAvailable: true,
        isFeatured: false
      },
      {
        name: 'MacBook Pro M3',
        slug: 'macbook-pro-m3',
        description: {
          short: 'Professional laptop with M3 chip',
          detailed: 'MacBook Pro with M3 chip delivers exceptional performance for professionals.'
        },
        price: {
          original: 1999,
          currency: 'USD'
        },
        category: categories[0]._id,
        stock: {
          quantity: 20,
          lowStockThreshold: 3
        },
        images: [
          {
            url: 'https://via.placeholder.com/400x400?text=MacBook+Pro',
            publicId: 'products/macbook-pro-m3-sample',
            alt: 'MacBook Pro M3',
            isPrimary: true
          }
        ],
        isActive: true,
        isAvailable: true,
        isFeatured: true
      },
      // Vegetables
      {
        name: 'Fresh Organic Carrots',
        slug: 'fresh-organic-carrots',
        description: {
          short: 'Fresh organic carrots - 1kg pack',
          detailed: 'Premium quality organic carrots, perfect for cooking, juicing or snacking.'
        },
        price: {
          original: 4.99,
          currency: 'USD'
        },
        category: categories[3]._id, // Vegetables
        stock: {
          quantity: 100,
          unit: 'kg',
          lowStockThreshold: 10
        },
        images: [
          {
            url: 'https://via.placeholder.com/400x400?text=Organic+Carrots',
            publicId: 'products/carrots-organic-sample',
            alt: 'Fresh Organic Carrots',
            isPrimary: true
          }
        ],
        isActive: true,
        isAvailable: true,
        isFeatured: false
      },
      // Fruits  
      {
        name: 'Fresh Red Apples',
        slug: 'fresh-red-apples',
        description: {
          short: 'Crispy red apples - 2kg pack',
          detailed: 'Sweet and crispy red apples, perfect for snacking or baking.'
        },
        price: {
          original: 6.99,
          currency: 'USD'
        },
        category: categories[4]._id, // Fruits
        stock: {
          quantity: 80,
          unit: 'kg',
          lowStockThreshold: 15
        },
        images: [
          {
            url: 'https://via.placeholder.com/400x400?text=Red+Apples',
            publicId: 'products/apples-red-sample',
            alt: 'Fresh Red Apples',
            isPrimary: true
          }
        ],
        isActive: true,
        isAvailable: true,
        isFeatured: true
      },
      // Cakes
      {
        name: 'Chocolate Birthday Cake',
        slug: 'chocolate-birthday-cake',
        description: {
          short: 'Delicious chocolate birthday cake',
          detailed: 'Rich chocolate cake with cream frosting, perfect for celebrations.'
        },
        price: {
          original: 24.99,
          currency: 'USD'
        },
        category: categories[5]._id, // Cakes
        stock: {
          quantity: 25,
          unit: 'piece',
          lowStockThreshold: 5
        },
        images: [
          {
            url: 'https://via.placeholder.com/400x400?text=Chocolate+Cake',
            publicId: 'products/chocolate-cake-sample',
            alt: 'Chocolate Birthday Cake',
            isPrimary: true
          }
        ],
        isActive: true,
        isAvailable: true,
        isFeatured: true
      },
      // Biscuits
      {
        name: 'Premium Chocolate Cookies',
        slug: 'premium-chocolate-cookies',
        description: {
          short: 'Premium chocolate chip cookies pack',
          detailed: 'Delicious homemade-style chocolate chip cookies, perfect for snacking.'
        },
        price: {
          original: 8.99,
          currency: 'USD'
        },
        category: categories[6]._id, // Biscuits
        stock: {
          quantity: 60,
          unit: 'pack',
          lowStockThreshold: 10
        },
        images: [
          {
            url: 'https://via.placeholder.com/400x400?text=Chocolate+Cookies',
            publicId: 'products/cookies-chocolate-sample',
            alt: 'Premium Chocolate Cookies',
            isPrimary: true
          }
        ],
        isActive: true,
        isAvailable: true,
        isFeatured: false
      }
    ]);
    console.log(`📱 Created ${products.length} products`);

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n👤 Login Credentials:');
    console.log('Admin: admin@shopcart.com / admin123');
    console.log('User: user@shopcart.com / user123');

  } catch (error) {
    console.error('❌ Seeding failed:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
    process.exit(0);
  }
};

seedDatabase();