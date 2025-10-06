import multer from "multer";
import { cloudinary } from "../utils/cloudinary.js";
import { asyncHandler } from "../middleware/error.js";
import { sendSuccess, sendError } from "../utils/apiResponse.js";

// Configure multer for memory storage
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  // Check file type
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

// Multer configuration
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  }
});

// Upload single image
export const uploadSingleImage = asyncHandler(async (req, res) => {
  console.log('📁 Upload request received');
  console.log('👤 User:', req.user?.email, 'Role:', req.user?.role);
  console.log('📋 File info:', req.file ? {
    name: req.file.originalname,
    size: req.file.size,
    mimetype: req.file.mimetype
  } : 'No file');

  if (!req.file) {
    console.log('❌ No file uploaded');
    return sendError(res, "No file uploaded", 400);
  }

  try {
    console.log('🔄 Converting file to base64...');
    // Convert buffer to base64
    const fileStr = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    
    console.log('☁️ Uploading to Cloudinary...');
    console.log('🔧 Cloudinary config check:', {
      cloud_name: !!process.env.CLOUDINARY_CLOUD_NAME,
      api_key: !!process.env.CLOUDINARY_API_KEY,
      api_secret: !!process.env.CLOUDINARY_API_SECRET
    });
    
    // Upload to Cloudinary
    const uploadResponse = await cloudinary.uploader.upload(fileStr, {
      folder: "shopping-cart/products", // Organize in folders
      transformation: [
        { width: 800, height: 800, crop: "limit", quality: "auto" },
      ],
    });

    console.log('✅ Cloudinary upload successful:', uploadResponse.public_id);

    const imageData = {
      url: uploadResponse.secure_url,
      publicId: uploadResponse.public_id,
      width: uploadResponse.width,
      height: uploadResponse.height,
      format: uploadResponse.format,
      bytes: uploadResponse.bytes
    };

    sendSuccess(res, imageData, "Image uploaded successfully");
  } catch (error) {
    console.error('❌ Cloudinary upload error:', error.message);
    console.error('📋 Full error:', error);
    sendError(res, `Failed to upload image: ${error.message}`, 500);
  }
});

// Upload multiple images
export const uploadMultipleImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    return sendError(res, "No files uploaded", 400);
  }

  try {
    const uploadPromises = req.files.map(async (file) => {
      const fileStr = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
      
      const uploadResponse = await cloudinary.uploader.upload(fileStr, {
        folder: "shopping-cart/products",
        transformation: [
          { width: 800, height: 800, crop: "limit", quality: "auto" },
        ],
      });

      return {
        url: uploadResponse.secure_url,
        publicId: uploadResponse.public_id,
        width: uploadResponse.width,
        height: uploadResponse.height,
        format: uploadResponse.format,
        bytes: uploadResponse.bytes
      };
    });

    const uploadedImages = await Promise.all(uploadPromises);

    sendSuccess(res, uploadedImages, "Images uploaded successfully");
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    sendError(res, "Failed to upload images", 500);
  }
});

// Upload category image
export const uploadCategoryImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    return sendError(res, "No file uploaded", 400);
  }

  try {
    const fileStr = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    
    const uploadResponse = await cloudinary.uploader.upload(fileStr, {
      folder: "shopping-cart/categories",
      transformation: [
        { width: 600, height: 400, crop: "fill", gravity: "center", quality: "auto" },
      ],
    });

    const imageData = {
      url: uploadResponse.secure_url,
      publicId: uploadResponse.public_id,
      alt: req.body.alt || "",
      width: uploadResponse.width,
      height: uploadResponse.height,
      format: uploadResponse.format,
      bytes: uploadResponse.bytes
    };

    sendSuccess(res, imageData, "Category image uploaded successfully");
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    sendError(res, "Failed to upload category image", 500);
  }
});

// Delete image from Cloudinary
export const deleteImage = asyncHandler(async (req, res) => {
  const { publicId } = req.params;

  if (!publicId) {
    return sendError(res, "Public ID is required", 400);
  }

  try {
    const result = await cloudinary.uploader.destroy(publicId);
    
    if (result.result === 'ok') {
      sendSuccess(res, { publicId, deleted: true }, "Image deleted successfully");
    } else {
      sendError(res, "Failed to delete image", 400);
    }
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    sendError(res, "Failed to delete image", 500);
  }
});

// Get upload signature for direct uploads (for advanced use)
export const getUploadSignature = asyncHandler(async (req, res) => {
  const { folder = "shopping-cart/products" } = req.body;
  
  try {
    const timestamp = Math.round((new Date()).getTime() / 1000);
    const params = {
      timestamp,
      folder,
      transformation: "w_800,h_800,c_limit,q_auto"
    };

    const signature = cloudinary.utils.api_sign_request(params, process.env.CLOUDINARY_API_SECRET);

    sendSuccess(res, {
      signature,
      timestamp,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
      folder
    }, "Upload signature generated");
  } catch (error) {
    console.error('Signature generation error:', error);
    sendError(res, "Failed to generate upload signature", 500);
  }
});

// Optimize existing image
export const optimizeImage = asyncHandler(async (req, res) => {
  const { publicId } = req.params;
  const { width, height, quality = "auto", format } = req.query;

  if (!publicId) {
    return sendError(res, "Public ID is required", 400);
  }

  try {
    let transformation = [`q_${quality}`];
    
    if (width || height) {
      const w = width ? `w_${width}` : "";
      const h = height ? `h_${height}` : "";
      transformation.push([w, h].filter(Boolean).join(","));
    }

    let url = cloudinary.url(publicId, {
      transformation: transformation.join(","),
      format: format || "auto"
    });

    sendSuccess(res, { 
      optimizedUrl: url,
      originalPublicId: publicId,
      transformations: transformation 
    }, "Image optimized successfully");
  } catch (error) {
    console.error('Image optimization error:', error);
    sendError(res, "Failed to optimize image", 500);
  }
});