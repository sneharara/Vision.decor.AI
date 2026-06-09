import React, { useState, useEffect } from 'react';
import API, { getErrorMessage, getBackendUrl } from '../services/api';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Image as ImageIcon, 
  Link2, 
  Tag, 
  Save, 
  X, 
  Search, 
  AlertCircle, 
  Filter, 
  ShieldCheck,
  ShoppingBag,
  ExternalLink,
  ChevronDown
} from 'lucide-react';

const AdminDashboard = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Search and Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentProductId, setCurrentProductId] = useState(null);

  // Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Wallpaper');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [platform, setPlatform] = useState('');
  const [purchaseLink, setPurchaseLink] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);

  const categories = ['Wallpaper', 'Study Table', 'Chair', 'Bookshelf', 'Lighting'];

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await API.get('/products');
      setProducts(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setIsEditing(false);
    setCurrentProductId(null);
    setName('');
    setCategory('Wallpaper');
    setDescription('');
    setPrice('');
    setPlatform('');
    setPurchaseLink('');
    setImageFile(null);
    setImageUrl('');
    setImagePreview('');
    setError('');
    setSuccess('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setIsEditing(true);
    setCurrentProductId(product._id);
    setName(product.name);
    setCategory(product.category);
    setDescription(product.description);
    setPrice(product.price);
    setPlatform(product.platform);
    setPurchaseLink(product.purchaseLink);
    setImageFile(null);
    setImageUrl(product.image.startsWith('/uploads/') ? '' : product.image);
    setImagePreview(product.image.startsWith('/uploads/') ? `${getBackendUrl()}${product.image}` : product.image);
    setError('');
    setSuccess('');
    setIsModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImageUrl(''); // Clear text url if file chosen
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDelete = async (id, productName) => {
    if (!window.confirm(`Are you sure you want to delete "${productName}" from the catalog?`)) return;

    try {
      setError('');
      setSuccess('');
      await API.delete(`/products/${id}`);
      setProducts(products.filter((p) => p._id !== id));
      setSuccess('Product successfully removed from catalog.');
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name || !description || !price || !platform || !purchaseLink) {
      setError('Please fill in all standard product information fields.');
      return;
    }

    if (!imageFile && !imageUrl) {
      setError('Please provide either an image file upload or a direct image URL.');
      return;
    }

    setFormSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('category', category);
      formData.append('description', description);
      formData.append('price', price);
      formData.append('platform', platform);
      formData.append('purchaseLink', purchaseLink);
      
      if (imageFile) {
        formData.append('image', imageFile);
      } else {
        formData.append('image', imageUrl);
      }

      if (isEditing) {
        const { data } = await API.put(`/products/${currentProductId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        setProducts(products.map((p) => (p._id === currentProductId ? data : p)));
        setSuccess('Product successfully updated!');
      } else {
        const { data } = await API.post('/products', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        setProducts([data, ...products]);
        setSuccess('Product successfully added to the catalog!');
      }

      setTimeout(() => {
        setIsModalOpen(false);
        setSuccess('');
      }, 1500);

    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setFormSubmitting(false);
    }
  };

  // Filter products by search query and category selector
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.platform.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Category statistics helper
  const getCategoryCount = (catName) => {
    return products.filter((p) => p.category === catName).length;
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto">
      {/* Top Banner Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-dark-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-brand-400">
            <ShieldCheck size={20} />
            <span className="text-xs font-bold uppercase tracking-widest font-sans">Administration Control</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white font-sans mt-1">
            Product Catalog Manager
          </h1>
          <p className="mt-1 text-sm text-dark-400">
            Create, edit, and delete marketplace products recommended during AI design generation.
          </p>
        </div>
        
        <button
          onClick={handleOpenAddModal}
          className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand-600 to-violet-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-600/20 hover:opacity-95 active:scale-[0.99] transition-all"
        >
          <Plus size={16} />
          Add New Product
        </button>
      </div>

      {/* Stats Cards Dashboard Section */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-6">
        <div className="rounded-xl border border-dark-800 bg-dark-900 p-4">
          <p className="text-[10px] font-semibold text-dark-400 uppercase tracking-wider">Total Items</p>
          <h3 className="mt-1 text-2xl font-black text-white">{products.length}</h3>
        </div>
        {categories.map((cat) => (
          <div key={cat} className="rounded-xl border border-dark-805 bg-dark-900/40 p-4">
            <p className="text-[10px] font-semibold text-dark-400 uppercase tracking-wider truncate">{cat}</p>
            <h3 className="mt-1 text-2xl font-black text-brand-300">{getCategoryCount(cat)}</h3>
          </div>
        ))}
      </div>

      {/* Notifications Alert Banner */}
      {success && (
        <div className="flex items-center gap-3 rounded-2xl bg-green-500/10 p-4 border border-green-500/20 text-sm text-green-400 shadow-md">
          <ShieldCheck size={18} className="shrink-0" />
          <span>{success}</span>
        </div>
      )}
      {error && (
        <div className="flex items-start gap-3 rounded-2xl bg-red-500/10 p-4 border border-red-500/20 text-sm text-red-400 shadow-md">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Search & Filters Action Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-dark-900/60 border border-dark-800 rounded-2xl p-4 shadow-xl">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-4 top-3.5 text-dark-500" />
          <input
            type="text"
            placeholder="Search catalog products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-dark-800 bg-dark-950/60 py-2.5 pl-11 pr-4 text-xs text-white placeholder-dark-500 outline-none transition-all focus:border-brand-500 focus:bg-dark-950"
          />
        </div>

        {/* Category Filters Selector */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <Filter size={14} className="text-dark-400 shrink-0" />
          <span className="text-xs font-semibold text-dark-400 mr-2 shrink-0">Filter:</span>
          <div className="relative w-full sm:w-48">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full appearance-none rounded-xl border border-dark-800 bg-dark-950/60 py-2.5 px-4 pr-10 text-xs font-semibold text-white outline-none cursor-pointer focus:border-brand-500"
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-4 top-3.5 text-dark-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Main Catalog Table / Grid */}
      {loading ? (
        <div className="flex h-[30vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-t-2 border-b-2 border-brand-500"></div>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center rounded-3xl border border-dashed border-dark-800 bg-dark-905/40 px-6 py-12">
          <ShoppingBag size={32} className="mx-auto text-dark-500 mb-3" />
          <h3 className="text-base font-bold text-white">No products found</h3>
          <p className="text-xs text-dark-400 mt-1 max-w-sm mx-auto">
            Try adjusting your search query, selecting another category, or add a new product to seed the catalog.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-dark-800 bg-dark-900 shadow-2xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-dark-800 bg-dark-950/30 text-[10px] font-bold uppercase tracking-wider text-dark-400">
                <th className="py-4 px-6 w-20">Preview</th>
                <th className="py-4 px-6">Product Details</th>
                <th className="py-4 px-6 w-36">Category</th>
                <th className="py-4 px-6 w-28">Price</th>
                <th className="py-4 px-6 w-28">Store</th>
                <th className="py-4 px-6 w-24 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-805 text-xs text-dark-300">
              {filteredProducts.map((product) => (
                <tr key={product._id} className="hover:bg-dark-950/20 transition-colors">
                  <td className="py-4 px-6">
                    <div className="h-12 w-12 rounded-lg bg-dark-950 overflow-hidden border border-dark-800 flex items-center justify-center shrink-0">
                      <img
                        src={product.image.startsWith('/uploads/') ? `${getBackendUrl()}${product.image}` : product.image}
                        alt={product.name}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          e.target.src = 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=100&q=80';
                        }}
                      />
                    </div>
                  </td>
                  <td className="py-4 px-6 max-w-xs">
                    <div>
                      <h4 className="font-bold text-white truncate">{product.name}</h4>
                      <p className="text-[10px] text-dark-400 line-clamp-2 mt-0.5 leading-relaxed">
                        {product.description}
                      </p>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className="inline-flex items-center rounded-md bg-brand-500/10 px-2 py-1 text-[10px] font-bold text-brand-300 border border-brand-500/15">
                      {product.category}
                    </span>
                  </td>
                  <td className="py-4 px-6 font-bold text-white">
                    ₹{product.price.toLocaleString('en-IN')}
                  </td>
                  <td className="py-4 px-6">
                    <a
                      href={product.purchaseLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-400 hover:text-brand-300 transition-colors"
                    >
                      <span>{product.platform}</span>
                      <ExternalLink size={10} />
                    </a>
                  </td>
                  <td className="py-4 px-6 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleOpenEditModal(product)}
                        className="rounded-lg p-2 text-dark-400 hover:bg-dark-850 hover:text-white border border-transparent hover:border-dark-700 transition-all"
                        title="Edit Details"
                      >
                        <Edit size={13} />
                      </button>
                      <button
                        onClick={() => handleDelete(product._id, product.name)}
                        className="rounded-lg p-2 text-red-500/80 hover:bg-red-500/10 hover:text-red-400 border border-transparent hover:border-red-500/20 transition-all"
                        title="Delete Product"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Floating Add/Edit Modal (Glassmorphic Backdrop Overlay) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-950/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-2xl border border-dark-800 bg-dark-900 p-6 shadow-2xl animate-scaleIn max-h-[90vh] overflow-y-auto">
            {/* Close Button */}
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 rounded-lg p-1.5 text-dark-400 hover:bg-dark-800 hover:text-white transition-colors"
            >
              <X size={16} />
            </button>

            {/* Modal Title */}
            <div className="flex items-center gap-2.5 border-b border-dark-800 pb-3 mb-5">
              <div className="rounded-lg bg-brand-500/10 p-2 text-brand-400">
                <Tag size={16} />
              </div>
              <h3 className="text-lg font-bold text-white">
                {isEditing ? 'Modify Catalog Product' : 'Add Catalog Product'}
              </h3>
            </div>

            {/* Forms Details fields */}
            <form onSubmit={handleFormSubmit} className="space-y-4">
              {/* Product Name */}
              <div>
                <label className="block text-[10px] font-bold text-dark-450 uppercase tracking-wider mb-2">
                  Product Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. IKEA BILLY Bookcase"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-dark-805 bg-dark-950/50 py-2.5 px-4 text-xs text-white placeholder-dark-600 outline-none focus:border-brand-500"
                />
              </div>

              {/* Category & Price */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-dark-450 uppercase tracking-wider mb-2">
                    Category Type
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-dark-805 bg-dark-950/50 py-2.5 px-4 text-xs text-white outline-none focus:border-brand-500"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-dark-450 uppercase tracking-wider mb-2">
                    Price (INR)
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 4999"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full rounded-xl border border-dark-805 bg-dark-950/50 py-2.5 px-4 text-xs text-white placeholder-dark-600 outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              {/* Platform Vendor & Purchase Link */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-dark-450 uppercase tracking-wider mb-2">
                    Store / Vendor Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. IKEA, Amazon"
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                    className="w-full rounded-xl border border-dark-805 bg-dark-950/50 py-2.5 px-4 text-xs text-white placeholder-dark-600 outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-dark-450 uppercase tracking-wider mb-2">
                    Marketplace Link URL
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="e.g. https://ikea.com/billy"
                    value={purchaseLink}
                    onChange={(e) => setPurchaseLink(e.target.value)}
                    className="w-full rounded-xl border border-dark-805 bg-dark-950/50 py-2.5 px-4 text-xs text-white placeholder-dark-600 outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[10px] font-bold text-dark-450 uppercase tracking-wider mb-2">
                  Product Description
                </label>
                <textarea
                  required
                  placeholder="Describe dimensions, color palettes, materials, and Scandinavian/Modern look details..."
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-dark-805 bg-dark-950/50 py-2.5 px-4 text-xs text-white placeholder-dark-600 outline-none resize-none focus:border-brand-500"
                />
              </div>

              {/* Image Input Options (File Upload vs URL link) */}
              <div className="border-t border-dark-800 pt-3 mt-1">
                <label className="block text-[10px] font-bold text-dark-450 uppercase tracking-wider mb-2">
                  Product Image (Choose File OR paste Image URL)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Local Upload */}
                  <div>
                    <label className="flex flex-col items-center justify-center w-full h-20 border-2 border-dashed border-dark-800 rounded-xl cursor-pointer bg-dark-950/30 hover:bg-dark-950/50 hover:border-dark-700 transition-colors">
                      <div className="flex flex-col items-center justify-center pt-3 pb-3">
                        <ImageIcon className="text-dark-500 mb-1" size={16} />
                        <p className="text-[9px] text-dark-400 font-semibold">Upload Image File</p>
                      </div>
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleFileChange} 
                      />
                    </label>
                  </div>
                  {/* External URL */}
                  <div>
                    <input
                      type="text"
                      placeholder="Or paste direct image link..."
                      value={imageUrl}
                      onChange={(e) => {
                        setImageUrl(e.target.value);
                        setImagePreview(e.target.value); // Preview URL
                        setImageFile(null); // Clear file
                      }}
                      className="w-full h-20 rounded-xl border border-dark-805 bg-dark-950/50 py-3 px-4 text-xs text-white placeholder-dark-600 outline-none resize-none focus:border-brand-500"
                    />
                  </div>
                </div>

                {/* Selected File Name / Image Preview Box */}
                {(imageFile || imagePreview) && (
                  <div className="mt-3 flex items-center gap-3 rounded-lg border border-dark-800 bg-dark-950/55 p-2 text-[10px] text-dark-400">
                    <div className="h-10 w-10 shrink-0 bg-dark-900 rounded overflow-hidden">
                      <img 
                        src={imagePreview} 
                        alt="Preview" 
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          e.target.src = 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=80&q=80';
                        }}
                      />
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <p className="font-bold text-white truncate">
                        {imageFile ? imageFile.name : 'Image URL active'}
                      </p>
                      <p className="text-[8px] text-dark-500">
                        {imageFile ? `${(imageFile.size / 1024).toFixed(1)} KB` : 'Direct image path'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setImageUrl('');
                        setImagePreview('');
                      }}
                      className="rounded p-1 text-dark-500 hover:bg-dark-800 hover:text-white transition-colors"
                    >
                      <X size={12} />
                    </button>
                  </div>
                )}
              </div>

              {/* Submit Buttons */}
              <div className="border-t border-dark-800 pt-5 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={formSubmitting}
                  className="flex-1 rounded-xl bg-dark-850 text-white border border-dark-700 py-3 text-xs font-semibold hover:bg-dark-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-violet-600 py-3 text-xs font-bold text-white shadow-md shadow-brand-600/10 hover:opacity-95 active:scale-[0.99] transition-all disabled:opacity-50"
                >
                  <Save size={13} />
                  <span>{formSubmitting ? 'Saving changes...' : 'Save Product'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
