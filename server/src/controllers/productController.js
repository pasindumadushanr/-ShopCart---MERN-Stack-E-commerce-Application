import { Product, Category } from "../models/index.js";
import { asyncHandler } from "../middleware/error.js";
import { sendSuccess, sendError, paginate, createPaginatedResponse, parseSort } from "../utils/apiResponse.js";

// @desc    Get all products
// @route   GET /api/products
// @access  Public
export const getProducts = asyncHandler(async (req, res) => {
  const { 
    page, 
    limit, 
    search, 
    category, 
    minPrice, 
    maxPrice, 
    sort, 
    featured, 
    available,
    tags 
  } = req.query;
  
  // Build query
  let query = { isActive: true };
  
  // Filter by availability
  if (available !== undefined) {
    query.isAvailable = available === 'true';
  }
  
  // Filter by featured
  if (featured === 'true') {
    query.isFeatured = true;
  }
  
  // Filter by category
  if (category) {
    query.category = category;
  }
  
  // Price range filter
  if (minPrice || maxPrice) {
    query['price.original'] = {};
    if (minPrice) query['price.original'].$gte = parseFloat(minPrice);
    if (maxPrice) query['price.original'].$lte = parseFloat(maxPrice);
  }
  
  // Tags filter
  if (tags) {
    const tagArray = tags.split(',').map(tag => tag.trim());
    query.tags = { $in: tagArray };
  }
  
  // Search functionality
  if (search) {
    query.$text = { $search: search };
  }
  
  // Pagination
  const { page: currentPage, limit: pageSize, skip } = paginate(page, limit);
  
  // Sort
  let sortQuery = parseSort(sort);
  if (search && !sort) {
    sortQuery = { score: { $meta: "textScore" } };
  } else if (!sortQuery) {
    sortQuery = { createdAt: -1 };
  }
  
  // Execute query with population
  const [products, total] = await Promise.all([
    Product.find(query)
      .populate('category', 'name slug')
      .sort(sortQuery)
      .skip(skip)
      .limit(pageSize)
      .lean(),
    Product.countDocuments(query)
  ]);
  
  const paginatedData = createPaginatedResponse(products, currentPage, pageSize, total);
  sendSuccess(res, paginatedData, "Products retrieved successfully");
});

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
export const getProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  const product = await Product.findById(id)
    .populate('category', 'name slug')
    .lean();
  
  if (!product) {
    return sendError(res, "Product not found", 404);
  }
  
  // Increment view count (in background, don't wait)
  Product.findByIdAndUpdate(id, { $inc: { viewCount: 1 } }).exec();
  
  sendSuccess(res, product, "Product retrieved successfully");
});

// @desc    Get product by slug
// @route   GET /api/products/slug/:slug
// @access  Public
export const getProductBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  
  const product = await Product.findOne({ slug, isActive: true })
    .populate('category', 'name slug')
    .lean();
  
  if (!product) {
    return sendError(res, "Product not found", 404);
  }
  
  // Increment view count
  Product.findByIdAndUpdate(product._id, { $inc: { viewCount: 1 } }).exec();
  
  sendSuccess(res, product, "Product retrieved successfully");
});

// @desc    Get products by category
// @route   GET /api/products/category/:categoryId
// @access  Public
export const getProductsByCategory = asyncHandler(async (req, res) => {
  const { categoryId } = req.params;
  const { page, limit, sort } = req.query;
  
  // Check if category exists
  const category = await Category.findById(categoryId);
  if (!category) {
    return sendError(res, "Category not found", 404);
  }
  
  // Pagination
  const { page: currentPage, limit: pageSize, skip } = paginate(page, limit);
  
  // Sort
  const sortQuery = parseSort(sort) || { createdAt: -1 };
  
  const [products, total] = await Promise.all([
    Product.find({ category: categoryId, isActive: true, isAvailable: true })
      .populate('category', 'name slug')
      .sort(sortQuery)
      .skip(skip)
      .limit(pageSize)
      .lean(),
    Product.countDocuments({ category: categoryId, isActive: true, isAvailable: true })
  ]);
  
  const paginatedData = createPaginatedResponse(products, currentPage, pageSize, total);
  sendSuccess(res, paginatedData, `Products in ${category.name} retrieved successfully`);
});

// @desc    Get featured products
// @route   GET /api/products/featured
// @access  Public
export const getFeaturedProducts = asyncHandler(async (req, res) => {
  const { limit } = req.query;
  const productLimit = parseInt(limit) || 10;
  
  const products = await Product.getFeatured(productLimit);
  
  sendSuccess(res, products, "Featured products retrieved successfully");
});

// @desc    Search products
// @route   GET /api/products/search
// @access  Public
export const searchProducts = asyncHandler(async (req, res) => {
  const { q, page, limit } = req.query;
  
  if (!q) {
    return sendError(res, "Search query is required", 400);
  }
  
  // Pagination
  const { page: currentPage, limit: pageSize, skip } = paginate(page, limit);
  
  const [products, total] = await Promise.all([
    Product.search(q, { page: currentPage, limit: pageSize }),
    Product.countDocuments({
      $text: { $search: q },
      isActive: true,
      isAvailable: true
    })
  ]);
  
  const paginatedData = createPaginatedResponse(products, currentPage, pageSize, total);
  sendSuccess(res, paginatedData, `Search results for "${q}"`);
});

// @desc    Create new product
// @route   POST /api/products
// @access  Private/Admin
export const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    price,
    category,
    images,
    stock,
    specifications,
    nutrition,
    tags,
    isActive,
    isAvailable,
    isFeatured,
    seoTitle,
    seoDescription
  } = req.body;
  
  // Check if category exists
  const categoryExists = await Category.findById(category);
  if (!categoryExists) {
    return sendError(res, "Category not found", 400);
  }
  
  // Check if product name already exists
  const existingProduct = await Product.findOne({
    name: { $regex: new RegExp(`^${name}$`, 'i') }
  });
  
  if (existingProduct) {
    return sendError(res, "Product with this name already exists", 400);
  }
  
  const product = new Product({
    name,
    description,
    price,
    category,
    images,
    stock,
    specifications,
    nutrition,
    tags,
    isActive,
    isAvailable,
    isFeatured,
    seoTitle,
    seoDescription,
    createdBy: req.user?.id // Will be available after auth implementation
  });
  
  await product.save();
  
  // Update category product count
  await categoryExists.updateProductCount();
  
  // Populate category for response
  await product.populate('category', 'name slug');
  
  sendSuccess(res, product, "Product created successfully", 201);
});

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
export const updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;
  
  const product = await Product.findById(id);
  
  if (!product) {
    return sendError(res, "Product not found", 404);
  }
  
  // Check if category exists (if category is being updated)
  if (updateData.category && updateData.category !== product.category.toString()) {
    const categoryExists = await Category.findById(updateData.category);
    if (!categoryExists) {
      return sendError(res, "Category not found", 400);
    }
  }
  
  // Check for duplicate name (if name is being updated)
  if (updateData.name && updateData.name !== product.name) {
    const existingProduct = await Product.findOne({
      name: { $regex: new RegExp(`^${updateData.name}$`, 'i') },
      _id: { $ne: id }
    });
    
    if (existingProduct) {
      return sendError(res, "Product with this name already exists", 400);
    }
  }
  
  // Store old category for count update
  const oldCategory = product.category;
  
  // Update product
  Object.assign(product, updateData);
  await product.save();
  
  // Update product counts for affected categories
  if (updateData.category && updateData.category !== oldCategory.toString()) {
    const [oldCat, newCat] = await Promise.all([
      Category.findById(oldCategory),
      Category.findById(updateData.category)
    ]);
    
    await Promise.all([
      oldCat?.updateProductCount(),
      newCat?.updateProductCount()
    ]);
  }
  
  // Populate category for response
  await product.populate('category', 'name slug');
  
  sendSuccess(res, product, "Product updated successfully");
});

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
export const deleteProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  const product = await Product.findById(id);
  
  if (!product) {
    return sendError(res, "Product not found", 404);
  }
  
  const categoryId = product.category;
  
  await Product.findByIdAndDelete(id);
  
  // Update category product count
  const category = await Category.findById(categoryId);
  if (category) {
    await category.updateProductCount();
  }
  
  sendSuccess(res, null, "Product deleted successfully");
});

// @desc    Toggle product status
// @route   PATCH /api/products/:id/toggle-status
// @access  Private/Admin
export const toggleProductStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { field } = req.body; // 'isActive', 'isAvailable', or 'isFeatured'
  
  const product = await Product.findById(id);
  
  if (!product) {
    return sendError(res, "Product not found", 404);
  }
  
  if (!['isActive', 'isAvailable', 'isFeatured'].includes(field)) {
    return sendError(res, "Invalid field to toggle", 400);
  }
  
  product[field] = !product[field];
  await product.save();
  
  const status = product[field] ? "enabled" : "disabled";
  sendSuccess(res, product, `Product ${field} ${status} successfully`);
});

// @desc    Update product stock
// @route   PATCH /api/products/:id/stock
// @access  Private/Admin
export const updateProductStock = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { quantity, operation } = req.body; // operation: 'set', 'add', 'subtract'
  
  const product = await Product.findById(id);
  
  if (!product) {
    return sendError(res, "Product not found", 404);
  }
  
  switch (operation) {
    case 'set':
      product.stock.quantity = quantity;
      break;
    case 'add':
      product.stock.quantity += quantity;
      break;
    case 'subtract':
      product.stock.quantity = Math.max(0, product.stock.quantity - quantity);
      break;
    default:
      return sendError(res, "Invalid operation. Use 'set', 'add', or 'subtract'", 400);
  }
  
  await product.save();
  
  sendSuccess(res, product, "Product stock updated successfully");
});