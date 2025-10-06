import { Category } from "../models/index.js";
import { asyncHandler } from "../middleware/error.js";
import { sendSuccess, sendError, paginate, createPaginatedResponse, parseSort } from "../utils/apiResponse.js";

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
export const getCategories = asyncHandler(async (req, res) => {
  const { page, limit, search, active, sort } = req.query;
  
  // Build query
  let query = {};
  
  // Filter by active status
  if (active !== undefined) {
    query.isActive = active === 'true';
  }
  
  // Search functionality
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }
  
  // Pagination
  const { page: currentPage, limit: pageSize, skip } = paginate(page, limit);
  
  // Sort
  const sortQuery = parseSort(sort) || { sortOrder: 1, name: 1 };
  
  // Execute query
  const [categories, total] = await Promise.all([
    Category.find(query)
      .sort(sortQuery)
      .skip(skip)
      .limit(pageSize)
      .lean(),
    Category.countDocuments(query)
  ]);
  
  const paginatedData = createPaginatedResponse(categories, currentPage, pageSize, total);
  sendSuccess(res, paginatedData, "Categories retrieved successfully");
});

// @desc    Get single category
// @route   GET /api/categories/:id
// @access  Public
export const getCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  const category = await Category.findById(id).lean();
  
  if (!category) {
    return sendError(res, "Category not found", 404);
  }
  
  sendSuccess(res, category, "Category retrieved successfully");
});

// @desc    Get category by slug
// @route   GET /api/categories/slug/:slug
// @access  Public
export const getCategoryBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  
  const category = await Category.findBySlug(slug);
  
  if (!category) {
    return sendError(res, "Category not found", 404);
  }
  
  sendSuccess(res, category, "Category retrieved successfully");
});

// @desc    Create new category
// @route   POST /api/categories
// @access  Private/Admin (will add auth later)
export const createCategory = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    image,
    isActive,
    sortOrder,
    seoTitle,
    seoDescription,
    color
  } = req.body;
  
  // Check if category already exists
  const existingCategory = await Category.findOne({ 
    name: { $regex: new RegExp(`^${name}$`, 'i') } 
  });
  
  if (existingCategory) {
    return sendError(res, "Category with this name already exists", 400);
  }
  
  const category = new Category({
    name,
    description,
    image,
    isActive,
    sortOrder,
    seoTitle,
    seoDescription,
    color
  });
  
  await category.save();
  
  sendSuccess(res, category, "Category created successfully", 201);
});

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private/Admin
export const updateCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;
  
  // Check if category exists
  const category = await Category.findById(id);
  
  if (!category) {
    return sendError(res, "Category not found", 404);
  }
  
  // Check for duplicate name if name is being updated
  if (updateData.name && updateData.name !== category.name) {
    const existingCategory = await Category.findOne({ 
      name: { $regex: new RegExp(`^${updateData.name}$`, 'i') },
      _id: { $ne: id }
    });
    
    if (existingCategory) {
      return sendError(res, "Category with this name already exists", 400);
    }
  }
  
  // Update category
  Object.assign(category, updateData);
  await category.save();
  
  sendSuccess(res, category, "Category updated successfully");
});

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
export const deleteCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  const category = await Category.findById(id);
  
  if (!category) {
    return sendError(res, "Category not found", 404);
  }
  
  // Check if category has products (will check this when Product model is integrated)
  // const productCount = await Product.countDocuments({ category: id });
  // if (productCount > 0) {
  //   return sendError(res, "Cannot delete category with existing products", 400);
  // }
  
  await Category.findByIdAndDelete(id);
  
  sendSuccess(res, null, "Category deleted successfully");
});

// @desc    Toggle category status
// @route   PATCH /api/categories/:id/toggle-status
// @access  Private/Admin
export const toggleCategoryStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  const category = await Category.findById(id);
  
  if (!category) {
    return sendError(res, "Category not found", 404);
  }
  
  category.isActive = !category.isActive;
  await category.save();
  
  const status = category.isActive ? "activated" : "deactivated";
  sendSuccess(res, category, `Category ${status} successfully`);
});

// @desc    Update category product count
// @route   PATCH /api/categories/:id/update-count
// @access  Private (internal use)
export const updateCategoryProductCount = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  const category = await Category.findById(id);
  
  if (!category) {
    return sendError(res, "Category not found", 404);
  }
  
  await category.updateProductCount();
  
  sendSuccess(res, category, "Category product count updated successfully");
});