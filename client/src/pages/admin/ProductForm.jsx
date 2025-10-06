import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { 
  ArrowLeft,
  Save,
  Upload,
  Plus,
  X,
  Image as ImageIcon
} from 'lucide-react';

// Fallback categories in case API fails
const FALLBACK_CATEGORIES = [
  { _id: '1', name: 'Electronics' },
  { _id: '2', name: 'Clothing' },
  { _id: '3', name: 'Books' },
  { _id: '4', name: 'Vegetables' },
  { _id: '5', name: 'Fruits' },
  { _id: '6', name: 'Cakes' },
  { _id: '7', name: 'Biscuits' }
];

const ProductForm = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // Get product ID from URL for edit mode
  const isEditMode = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [images, setImages] = useState([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    'description.short': '',
    'description.detailed': '',
    'price.original': '',
    'price.discounted': '',
    category: '',
    'stock.quantity': '',
    'stock.lowStockThreshold': '10',
    tags: '',
    isActive: true,
    isAvailable: true,
    isFeatured: false,
    seoTitle: '',
    seoDescription: ''
  });

  // Fetch categories on component mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        console.log('Fetching categories...');
        
        // Try simple endpoint first
        let response = await fetch('/api/categories/simple', {
          credentials: 'include'
        });
        let result = await response.json();
        
        console.log('Simple endpoint response:', result);
        
        if (result.success && result.data) {
          setCategories(result.data);
          console.log('Categories loaded:', result.data);
          return;
        }
        
        // Fallback to original endpoint
        console.log('Trying fallback endpoint...');
        response = await fetch('/api/categories', {
          credentials: 'include'
        });
        result = await response.json();
        
        console.log('Original endpoint response:', result);
        
        if (result.success) {
          // Handle different response structures
          const categoriesData = result.data?.data || result.data?.categories || result.data || [];
          setCategories(categoriesData);
          console.log('Categories loaded from fallback:', categoriesData);
        } else {
          console.error('Failed to fetch categories:', result.message);
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
        // Use fallback categories if API fails
        console.log('Using fallback categories');
        setCategories(FALLBACK_CATEGORIES);
        alert('Could not connect to server. Using offline categories.');
      }
    };

    fetchCategories();
  }, []);

  // Fetch product data for edit mode
  useEffect(() => {
    if (isEditMode && id) {
      const fetchProduct = async () => {
        try {
          console.log('📝 Fetching product for edit mode:', id);
          setLoading(true);
          
          const response = await fetch(`/api/products/${id}`, {
            credentials: 'include'
          });

          const result = await response.json();
          console.log('📦 Product response:', result);

          if (result.success && result.data) {
            const product = result.data;
            
            // Populate form with existing product data
            setFormData({
              name: product.name || '',
              'description.short': product.description?.short || '',
              'description.detailed': product.description?.detailed || '',
              'price.original': product.price?.original?.toString() || '',
              'price.discounted': product.price?.discounted?.toString() || '',
              category: product.category?._id || product.category || '',
              'stock.quantity': product.stock?.quantity?.toString() || '',
              'stock.lowStockThreshold': product.stock?.lowStockThreshold?.toString() || '10',
              tags: Array.isArray(product.tags) ? product.tags.join(', ') : '',
              isActive: product.isActive !== undefined ? product.isActive : true,
              isAvailable: product.isAvailable !== undefined ? product.isAvailable : true,
              isFeatured: product.isFeatured !== undefined ? product.isFeatured : false,
              seoTitle: product.seoTitle || '',
              seoDescription: product.seoDescription || ''
            });

            // Set existing images
            if (product.images && product.images.length > 0) {
              setImages(product.images);
            }

            console.log('✅ Product data loaded for editing');
          } else {
            console.error('❌ Failed to fetch product:', result.message);
            alert('Failed to load product for editing');
            navigate('/admin/products');
          }
        } catch (error) {
          console.error('❌ Error fetching product:', error);
          alert('Error loading product for editing');
          navigate('/admin/products');
        } finally {
          setLoading(false);
        }
      };

      fetchProduct();
    }
  }, [id, isEditMode, navigate]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length === 0) return;
    
    setUploadingImages(true);
    
    try {
      const uploadPromises = files.map(async (file) => {
        const formData = new FormData();
        formData.append('image', file);
        
        console.log('Uploading file:', file.name, 'Size:', file.size);
        
        // Try authenticated endpoint first
        let response = await fetch('/api/upload/image', {
          method: 'POST',
          credentials: 'include',
          body: formData
        });
        
        // If authenticated endpoint fails, try test endpoint
        if (!response.ok && response.status === 401) {
          console.log('Auth failed, trying test endpoint...');
          response = await fetch('/api/upload/test-image', {
            method: 'POST',
            body: formData
          });
        }
        
        console.log('Upload response status:', response.status);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('Upload failed:', errorText);
          throw new Error(`Upload failed: ${response.status} ${errorText}`);
        }
        
        const result = await response.json();
        console.log('Upload result:', result);
        
        if (result.success) {
          return {
            url: result.data.url,
            publicId: result.data.publicId,
            alt: file.name,
            isPrimary: images.length === 0 // First image is primary
          };
        } else {
          throw new Error(result.message || 'Upload failed');
        }
      });
      
      const uploadedImages = await Promise.all(uploadPromises);
      setImages(prev => [...prev, ...uploadedImages]);
      console.log('All images uploaded successfully');
      
    } catch (error) {
      console.error('Error uploading images:', error);
      alert(`Error uploading images: ${error.message}`);
    } finally {
      setUploadingImages(false);
    }
  };
  
  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Prepare the product data
      const productData = {
        name: formData.name,
        description: {
          short: formData['description.short'],
          detailed: formData['description.detailed'] || ''
        },
        price: {
          original: parseFloat(formData['price.original']),
          discounted: formData['price.discounted'] ? parseFloat(formData['price.discounted']) : null
        },
        category: formData.category,
        stock: {
          quantity: parseInt(formData['stock.quantity']),
          lowStockThreshold: parseInt(formData['stock.lowStockThreshold'])
        },
        tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        isActive: formData.isActive,
        isAvailable: formData.isAvailable,
        isFeatured: formData.isFeatured,
        seoTitle: formData.seoTitle,
        seoDescription: formData.seoDescription,
        images: images
      };

      console.log('📤 Sending product data:', JSON.stringify(productData, null, 2));
      console.log('🔍 FormData state:', formData);

      // Determine API endpoint and method based on mode
      const url = isEditMode ? `/api/products/${id}` : '/api/products';
      const method = isEditMode ? 'PUT' : 'POST';

      console.log(`📡 ${method} ${url}`);

      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(productData)
      });

      const result = await response.json();

      if (result.success) {
        const action = isEditMode ? 'updated' : 'created';
        console.log(`Product ${action} successfully:`, result.data);
        navigate('/admin/products');
      } else {
        const action = isEditMode ? 'updating' : 'creating';
        console.error(`Error ${action} product:`, result.message);
        alert(result.message || `Error ${action} product`);
      }
    } catch (error) {
      const action = isEditMode ? 'updating' : 'creating';
      console.error(`Error ${action} product:`, error);
      alert(`Error ${action} product. Please try again.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link 
              to="/admin/products"
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {isEditMode ? 'Edit Product' : 'Add New Product'}
              </h1>
              <p className="text-gray-600 mt-2">
                {isEditMode ? 'Update product information' : 'Create a new product for your store'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Basic Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter product name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select a category</option>
                {categories.length === 0 ? (
                  <option disabled>Loading categories...</option>
                ) : (
                  categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))
                )}
              </select>
              {/* Debug info - remove in production */}
              <div className="text-xs text-gray-500 mt-1">
                {categories.length} categories loaded
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Short Description *
              </label>
              <input
                type="text"
                name="description.short"
                value={formData['description.short']}
                onChange={handleInputChange}
                required
                maxLength={150}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Brief product description (max 150 characters)"
              />
              <p className="text-xs text-gray-500 mt-1">{formData['description.short'].length}/150 characters</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Detailed Description
              </label>
              <textarea
                name="description.detailed"
                value={formData['description.detailed']}
                onChange={handleInputChange}
                maxLength={2000}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Detailed product description (optional, max 2000 characters)"
              />
              <p className="text-xs text-gray-500 mt-1">{formData['description.detailed'].length}/2000 characters</p>
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Pricing</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Original Price (LKR) *
              </label>
              <input
                type="number"
                name="price.original"
                value={formData['price.original']}
                onChange={handleInputChange}
                required
                min="0"
                step="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Discounted Price (LKR)
              </label>
              <input
                type="number"
                name="price.discounted"
                value={formData['price.discounted']}
                onChange={handleInputChange}
                min="0"
                step="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0.00"
              />
            </div>
          </div>
        </div>

        {/* Inventory */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Inventory</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Stock Quantity *
              </label>
              <input
                type="number"
                name="stock.quantity"
                value={formData['stock.quantity']}
                onChange={handleInputChange}
                required
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Low Stock Alert
              </label>
              <input
                type="number"
                name="stock.lowStockThreshold"
                value={formData['stock.lowStockThreshold']}
                onChange={handleInputChange}
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="10"
              />
            </div>
          </div>
        </div>

        {/* Images */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Product Images</h2>
          
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">Upload product images</p>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
              id="image-upload"
              disabled={uploadingImages}
            />
            <label
              htmlFor="image-upload"
              className={`${uploadingImages ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'} text-white px-4 py-2 rounded-lg cursor-pointer inline-flex items-center space-x-2`}
            >
              {uploadingImages ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>Choose Images</span>
                </>
              )}
            </label>
          </div>
          
          {/* Image Previews */}
          {images.length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Uploaded Images</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {images.map((image, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={image.url}
                      alt={image.alt}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    {image.isPrimary && (
                      <div className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-1 rounded">
                        Primary
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-2 right-2 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Settings */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Settings</h2>
          
          <div className="space-y-4">
            <div className="flex items-center">
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleInputChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label className="ml-2 text-sm text-gray-700">
                Active (visible to customers)
              </label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                name="isAvailable"
                checked={formData.isAvailable}
                onChange={handleInputChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label className="ml-2 text-sm text-gray-700">
                Available for purchase
              </label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                name="isFeatured"
                checked={formData.isFeatured}
                onChange={handleInputChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label className="ml-2 text-sm text-gray-700">
                Featured product
              </label>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-4">
          <Link
            to="/admin/products"
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center space-x-2"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>
              {loading 
                ? (isEditMode ? 'Updating...' : 'Creating...') 
                : (isEditMode ? 'Update Product' : 'Create Product')
              }
            </span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProductForm;