import React, { useState, useRef } from 'react';
import { 
  Upload,
  Image as ImageIcon,
  File,
  X,
  Check,
  AlertCircle,
  Folder,
  Search
} from 'lucide-react';

const UploadManagement = () => {
  const [uploads, setUploads] = useState([
    {
      id: '1',
      name: 'product-image-1.jpg',
      type: 'image',
      size: 2048576, // 2MB
      url: '/uploads/products/product-image-1.jpg',
      uploadedAt: '2024-01-15T10:30:00Z',
      status: 'uploaded'
    },
    {
      id: '2',
      name: 'banner-hero.png',
      type: 'image',
      size: 5242880, // 5MB
      url: '/uploads/banners/banner-hero.png',
      uploadedAt: '2024-01-14T15:45:00Z',
      status: 'uploaded'
    },
    {
      id: '3',
      name: 'product-manual.pdf',
      type: 'document',
      size: 1048576, // 1MB
      url: '/uploads/documents/product-manual.pdf',
      uploadedAt: '2024-01-13T12:20:00Z',
      status: 'uploaded'
    }
  ]);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const fileInputRef = useRef(null);

  const filteredUploads = uploads.filter(upload => {
    const matchesSearch = upload.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'all' || upload.type === filter;
    return matchesSearch && matchesFilter;
  });

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const handleFiles = async (files) => {
    setUploading(true);
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const fileType = file.type.startsWith('image/') ? 'image' : 'document';
      
      // Simulate upload process
      const newUpload = {
        id: Date.now() + i,
        name: file.name,
        type: fileType,
        size: file.size,
        url: URL.createObjectURL(file), // Temporary URL for demo
        uploadedAt: new Date().toISOString(),
        status: 'uploading'
      };
      
      setUploads(prev => [newUpload, ...prev]);
      
      // Simulate upload completion
      setTimeout(() => {
        setUploads(prev => prev.map(upload => 
          upload.id === newUpload.id 
            ? { ...upload, status: 'uploaded' }
            : upload
        ));
      }, 2000 + i * 500);
    }
    
    setUploading(false);
  };

  const handleDelete = (uploadId) => {
    if (window.confirm('Are you sure you want to delete this file?')) {
      setUploads(uploads.filter(upload => upload.id !== uploadId));
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getFileIcon = (type) => {
    if (type === 'image') {
      return <ImageIcon className="w-8 h-8 text-blue-500" />;
    }
    return <File className="w-8 h-8 text-gray-500" />;
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'uploaded':
        return <Check className="w-4 h-4 text-green-500" />;
      case 'uploading':
        return <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return null;
    }
  };

  const totalSize = uploads.reduce((sum, upload) => sum + upload.size, 0);
  const imageCount = uploads.filter(upload => upload.type === 'image').length;
  const documentCount = uploads.filter(upload => upload.type === 'document').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Upload Management</h1>
            <p className="text-gray-600 mt-2">Manage your uploaded files and media</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <Folder className="w-8 h-8 text-blue-500" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Files</p>
              <p className="text-2xl font-bold text-gray-900">{uploads.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <ImageIcon className="w-8 h-8 text-green-500" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Images</p>
              <p className="text-2xl font-bold text-gray-900">{imageCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <File className="w-8 h-8 text-purple-500" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Documents</p>
              <p className="text-2xl font-bold text-gray-900">{documentCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <Upload className="w-8 h-8 text-orange-500" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Size</p>
              <p className="text-2xl font-bold text-gray-900">{formatFileSize(totalSize)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Upload Area */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Upload Files</h2>
        
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            dragActive
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <Upload className={`w-12 h-12 mx-auto mb-4 ${dragActive ? 'text-blue-500' : 'text-gray-400'}`} />
          <p className="text-lg font-medium text-gray-900 mb-2">
            Drop files here or click to upload
          </p>
          <p className="text-gray-500 mb-4">
            Supports images (JPG, PNG, GIF) and documents (PDF, DOC, TXT)
          </p>
          
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleChange}
            accept="image/*,.pdf,.doc,.docx,.txt"
            className="hidden"
          />
          
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {uploading ? 'Uploading...' : 'Select Files'}
          </button>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search files..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Files</option>
            <option value="image">Images</option>
            <option value="document">Documents</option>
          </select>
        </div>
      </div>

      {/* Files Grid */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {filteredUploads.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
            {filteredUploads.map((upload) => (
              <div key={upload.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    {getFileIcon(upload.type)}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium text-gray-900 truncate">
                        {upload.name}
                      </h3>
                      <p className="text-xs text-gray-500">
                        {formatFileSize(upload.size)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(upload.status)}
                    <button
                      onClick={() => handleDelete(upload.id)}
                      className="text-red-500 hover:text-red-700 transition-colors"
                      title="Delete"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Preview */}
                {upload.type === 'image' && upload.status === 'uploaded' && (
                  <div className="mb-3">
                    <img
                      src={upload.url}
                      alt={upload.name}
                      className="w-full h-32 object-cover rounded-md"
                    />
                  </div>
                )}

                {/* File Info */}
                <div className="space-y-1">
                  <p className="text-xs text-gray-500">
                    Uploaded: {formatDate(upload.uploadedAt)}
                  </p>
                  {upload.status === 'uploaded' && (
                    <p className="text-xs text-blue-600 truncate">
                      URL: {upload.url}
                    </p>
                  )}
                </div>

                {/* Actions */}
                {upload.status === 'uploaded' && (
                  <div className="flex space-x-2 mt-3">
                    <button
                      onClick={() => navigator.clipboard.writeText(upload.url)}
                      className="flex-1 text-xs bg-gray-100 text-gray-700 py-1 px-2 rounded hover:bg-gray-200 transition-colors"
                    >
                      Copy URL
                    </button>
                    {upload.type === 'image' && (
                      <button
                        onClick={() => window.open(upload.url, '_blank')}
                        className="flex-1 text-xs bg-blue-100 text-blue-700 py-1 px-2 rounded hover:bg-blue-200 transition-colors"
                      >
                        Preview
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Folder className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No files found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadManagement;