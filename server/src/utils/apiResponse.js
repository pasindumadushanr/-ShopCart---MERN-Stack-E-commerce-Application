// API Response utilities
export const sendSuccess = (res, data, message = "Success", statusCode = 200) => {
  res.status(statusCode).json({
    success: true,
    message,
    data
  });
};

export const sendError = (res, message = "Something went wrong", statusCode = 500, errors = null) => {
  const response = {
    success: false,
    message
  };
  
  if (errors) {
    response.errors = errors;
  }
  
  res.status(statusCode).json(response);
};

// Pagination utility
export const paginate = (page = 1, limit = 10) => {
  const pageNumber = Math.max(1, parseInt(page));
  const limitNumber = Math.max(1, Math.min(100, parseInt(limit))); // Max 100 items per page
  const skip = (pageNumber - 1) * limitNumber;
  
  return {
    page: pageNumber,
    limit: limitNumber,
    skip
  };
};

// Create paginated response
export const createPaginatedResponse = (data, page, limit, total) => {
  const totalPages = Math.ceil(total / limit);
  
  return {
    data,
    pagination: {
      currentPage: page,
      totalPages,
      totalItems: total,
      itemsPerPage: limit,
      hasNext: page < totalPages,
      hasPrev: page > 1
    }
  };
};

// Query helper for search and filtering
export const buildSearchQuery = (searchFields, searchTerm) => {
  if (!searchTerm) return {};
  
  return {
    $or: searchFields.map(field => ({
      [field]: { $regex: searchTerm, $options: 'i' }
    }))
  };
};

// Sort helper
export const parseSort = (sortString) => {
  if (!sortString) return { createdAt: -1 }; // Default sort
  
  const sortObj = {};
  const sortPairs = sortString.split(',');
  
  sortPairs.forEach(pair => {
    const [field, order] = pair.split(':');
    sortObj[field] = order === 'desc' ? -1 : 1;
  });
  
  return sortObj;
};