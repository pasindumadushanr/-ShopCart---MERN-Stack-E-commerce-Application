export const productData = [
  // Vegetables
  {
    name: "Fresh Tomatoes",
    description: {
      short: "Juicy red tomatoes perfect for cooking and salads",
      detailed: "Premium quality vine-ripened tomatoes, rich in vitamins and perfect for all your culinary needs. These tomatoes are locally sourced and pesticide-free."
    },
    price: {
      original: 120,
      currency: "LKR"
    },
    categoryName: "Vegetables",
    images: [
      {
        url: "https://res.cloudinary.com/demo/image/upload/v1625097834/tomatoes_1.jpg",
        publicId: "tomatoes_1",
        alt: "Fresh red tomatoes",
        isPrimary: true
      },
      {
        url: "https://res.cloudinary.com/demo/image/upload/v1625097834/tomatoes_2.jpg",
        publicId: "tomatoes_2",
        alt: "Tomatoes close up",
        isPrimary: false
      }
    ],
    stock: {
      quantity: 50,
      unit: "kg",
      lowStockThreshold: 10
    },
    isActive: true,
    isAvailable: true,
    isFeatured: true,
    specifications: [
      { name: "Origin", value: "Local Farm" },
      { name: "Organic", value: "Yes" },
      { name: "Shelf Life", value: "5-7 days" }
    ],
    nutrition: {
      calories: 18,
      protein: 0.9,
      carbs: 3.9,
      fat: 0.2,
      fiber: 1.2,
      sugar: 2.6
    },
    tags: ["fresh", "organic", "local", "vegetables", "tomatoes"]
  },
  {
    name: "Green Leafy Spinach",
    description: {
      short: "Nutrient-rich fresh spinach leaves",
      detailed: "Fresh spinach leaves packed with iron, vitamins, and minerals. Perfect for salads, smoothies, and cooking. Grown without harmful pesticides."
    },
    price: {
      original: 80,
      currency: "LKR"
    },
    categoryName: "Vegetables",
    images: [
      {
        url: "https://res.cloudinary.com/demo/image/upload/v1625097834/spinach_1.jpg",
        publicId: "spinach_1",
        alt: "Fresh spinach leaves",
        isPrimary: true
      }
    ],
    stock: {
      quantity: 30,
      unit: "pack",
      lowStockThreshold: 5
    },
    isActive: true,
    isAvailable: true,
    isFeatured: false,
    specifications: [
      { name: "Weight", value: "250g per pack" },
      { name: "Origin", value: "Local Farm" },
      { name: "Organic", value: "Yes" }
    ],
    nutrition: {
      calories: 23,
      protein: 2.9,
      carbs: 3.6,
      fat: 0.4,
      fiber: 2.2,
      sugar: 0.4
    },
    tags: ["spinach", "leafy", "healthy", "iron", "organic"]
  },
  {
    name: "Fresh Carrots",
    description: {
      short: "Sweet and crunchy orange carrots",
      detailed: "Farm-fresh carrots, sweet and crunchy, rich in beta-carotene and perfect for snacking, cooking, or juicing."
    },
    price: {
      original: 100,
      currency: "LKR"
    },
    categoryName: "Vegetables",
    images: [
      {
        url: "https://res.cloudinary.com/demo/image/upload/v1625097834/carrots_1.jpg",
        publicId: "carrots_1",
        alt: "Fresh orange carrots",
        isPrimary: true
      }
    ],
    stock: {
      quantity: 40,
      unit: "kg",
      lowStockThreshold: 8
    },
    isActive: true,
    isAvailable: true,
    isFeatured: false,
    tags: ["carrots", "sweet", "healthy", "beta-carotene", "crunchy"]
  },

  // Fruits
  {
    name: "Royal Bananas",
    description: {
      short: "Sweet and creamy local bananas",
      detailed: "Premium quality royal bananas, naturally ripened and perfect for breakfast, smoothies, or healthy snacking. Rich in potassium and natural sugars."
    },
    price: {
      original: 150,
      discounted: 130,
      currency: "LKR"
    },
    categoryName: "Fruits",
    images: [
      {
        url: "https://res.cloudinary.com/demo/image/upload/v1625097834/bananas_1.jpg",
        publicId: "bananas_1",
        alt: "Fresh royal bananas",
        isPrimary: true
      }
    ],
    stock: {
      quantity: 25,
      unit: "dozen",
      lowStockThreshold: 5
    },
    isActive: true,
    isAvailable: true,
    isFeatured: true,
    nutrition: {
      calories: 89,
      protein: 1.1,
      carbs: 22.8,
      fat: 0.3,
      fiber: 2.6,
      sugar: 12.2
    },
    tags: ["bananas", "royal", "sweet", "potassium", "healthy"]
  },
  {
    name: "Fresh Red Apples",
    description: {
      short: "Crisp and juicy red apples",
      detailed: "Imported fresh red apples, crispy texture with perfect sweet-tart balance. Great for snacking, baking, or making fresh juice."
    },
    price: {
      original: 350,
      currency: "LKR"
    },
    categoryName: "Fruits",
    images: [
      {
        url: "https://res.cloudinary.com/demo/image/upload/v1625097834/apples_1.jpg",
        publicId: "apples_1",
        alt: "Fresh red apples",
        isPrimary: true
      }
    ],
    stock: {
      quantity: 20,
      unit: "kg",
      lowStockThreshold: 5
    },
    isActive: true,
    isAvailable: true,
    isFeatured: true,
    specifications: [
      { name: "Origin", value: "New Zealand" },
      { name: "Variety", value: "Royal Gala" },
      { name: "Size", value: "Medium to Large" }
    ],
    tags: ["apples", "red", "crispy", "imported", "sweet"]
  },
  {
    name: "Tropical Pineapple",
    description: {
      short: "Sweet and tangy fresh pineapple",
      detailed: "Locally grown pineapples with perfect sweetness and tropical flavor. Rich in vitamin C and perfect for fresh consumption or smoothies."
    },
    price: {
      original: 200,
      currency: "LKR"
    },
    categoryName: "Fruits",
    images: [
      {
        url: "https://res.cloudinary.com/demo/image/upload/v1625097834/pineapple_1.jpg",
        publicId: "pineapple_1",
        alt: "Fresh tropical pineapple",
        isPrimary: true
      }
    ],
    stock: {
      quantity: 15,
      unit: "piece",
      lowStockThreshold: 3
    },
    isActive: true,
    isAvailable: true,
    isFeatured: false,
    tags: ["pineapple", "tropical", "vitamin-c", "sweet", "local"]
  },

  // Cakes
  {
    name: "Chocolate Birthday Cake",
    description: {
      short: "Rich chocolate cake perfect for celebrations",
      detailed: "Decadent chocolate birthday cake with rich chocolate frosting, perfect for birthdays and special occasions. Made with premium cocoa and fresh ingredients."
    },
    price: {
      original: 2500,
      currency: "LKR"
    },
    categoryName: "Cakes",
    images: [
      {
        url: "https://res.cloudinary.com/demo/image/upload/v1625097834/chocolate_cake_1.jpg",
        publicId: "chocolate_cake_1",
        alt: "Chocolate birthday cake",
        isPrimary: true
      }
    ],
    stock: {
      quantity: 5,
      unit: "piece",
      lowStockThreshold: 2
    },
    isActive: true,
    isAvailable: true,
    isFeatured: true,
    specifications: [
      { name: "Size", value: "8 inch" },
      { name: "Serves", value: "8-10 people" },
      { name: "Flavor", value: "Rich Chocolate" },
      { name: "Preparation Time", value: "24 hours advance order" }
    ],
    tags: ["cake", "chocolate", "birthday", "celebration", "premium"]
  },
  {
    name: "Vanilla Sponge Cake",
    description: {
      short: "Light and fluffy vanilla sponge cake",
      detailed: "Classic vanilla sponge cake with light, airy texture and sweet vanilla flavor. Perfect for afternoon tea or as a base for custom decorations."
    },
    price: {
      original: 1800,
      currency: "LKR"
    },
    categoryName: "Cakes",
    images: [
      {
        url: "https://res.cloudinary.com/demo/image/upload/v1625097834/vanilla_cake_1.jpg",
        publicId: "vanilla_cake_1",
        alt: "Vanilla sponge cake",
        isPrimary: true
      }
    ],
    stock: {
      quantity: 8,
      unit: "piece",
      lowStockThreshold: 2
    },
    isActive: true,
    isAvailable: true,
    isFeatured: false,
    tags: ["cake", "vanilla", "sponge", "light", "classic"]
  },

  // Biscuits
  {
    name: "Butter Cookies",
    description: {
      short: "Crispy butter cookies made with real butter",
      detailed: "Traditional butter cookies with rich, buttery flavor and perfect crispy texture. Made with real butter and premium ingredients."
    },
    price: {
      original: 450,
      currency: "LKR"
    },
    categoryName: "Biscuits",
    images: [
      {
        url: "https://res.cloudinary.com/demo/image/upload/v1625097834/butter_cookies_1.jpg",
        publicId: "butter_cookies_1",
        alt: "Butter cookies",
        isPrimary: true
      }
    ],
    stock: {
      quantity: 20,
      unit: "pack",
      lowStockThreshold: 5
    },
    isActive: true,
    isAvailable: true,
    isFeatured: false,
    specifications: [
      { name: "Weight", value: "200g per pack" },
      { name: "Ingredients", value: "Real butter, flour, sugar" },
      { name: "Shelf Life", value: "30 days" }
    ],
    tags: ["biscuits", "butter", "cookies", "crispy", "traditional"]
  },
  {
    name: "Chocolate Chip Cookies",
    description: {
      short: "Soft cookies loaded with chocolate chips",
      detailed: "Soft-baked chocolate chip cookies with generous amounts of premium chocolate chips. Perfect with milk or coffee."
    },
    price: {
      original: 550,
      discounted: 500,
      currency: "LKR"
    },
    categoryName: "Biscuits",
    images: [
      {
        url: "https://res.cloudinary.com/demo/image/upload/v1625097834/choc_chip_cookies_1.jpg",
        publicId: "choc_chip_cookies_1",
        alt: "Chocolate chip cookies",
        isPrimary: true
      }
    ],
    stock: {
      quantity: 15,
      unit: "pack",
      lowStockThreshold: 3
    },
    isActive: true,
    isAvailable: true,
    isFeatured: true,
    tags: ["cookies", "chocolate-chip", "soft", "sweet", "popular"]
  },

  // Dairy Products
  {
    name: "Fresh Milk",
    description: {
      short: "Pure fresh milk from local dairy farms",
      detailed: "Fresh, pure milk sourced daily from local dairy farms. Rich in calcium and essential nutrients for healthy bones and growth."
    },
    price: {
      original: 180,
      currency: "LKR"
    },
    categoryName: "Dairy Products",
    images: [
      {
        url: "https://res.cloudinary.com/demo/image/upload/v1625097834/fresh_milk_1.jpg",
        publicId: "fresh_milk_1",
        alt: "Fresh milk bottle",
        isPrimary: true
      }
    ],
    stock: {
      quantity: 30,
      unit: "liter",
      lowStockThreshold: 8
    },
    isActive: true,
    isAvailable: true,
    isFeatured: true,
    specifications: [
      { name: "Volume", value: "1 Liter" },
      { name: "Fat Content", value: "3.5%" },
      { name: "Source", value: "Local Dairy Farm" },
      { name: "Pasteurized", value: "Yes" }
    ],
    tags: ["milk", "fresh", "dairy", "calcium", "local"]
  },

  // Beverages
  {
    name: "Fresh Orange Juice",
    description: {
      short: "Freshly squeezed orange juice",
      detailed: "100% fresh orange juice squeezed daily from premium oranges. No added sugar or preservatives, just pure natural goodness."
    },
    price: {
      original: 300,
      currency: "LKR"
    },
    categoryName: "Beverages",
    images: [
      {
        url: "https://res.cloudinary.com/demo/image/upload/v1625097834/orange_juice_1.jpg",
        publicId: "orange_juice_1",
        alt: "Fresh orange juice",
        isPrimary: true
      }
    ],
    stock: {
      quantity: 25,
      unit: "bottle",
      lowStockThreshold: 5
    },
    isActive: true,
    isAvailable: true,
    isFeatured: false,
    specifications: [
      { name: "Volume", value: "500ml" },
      { name: "Type", value: "100% Natural" },
      { name: "Added Sugar", value: "None" },
      { name: "Shelf Life", value: "3 days refrigerated" }
    ],
    tags: ["juice", "orange", "fresh", "natural", "vitamin-c"]
  }
];