import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import API, { getErrorMessage } from '../services/api';
import { 
  ShoppingBag, 
  ExternalLink, 
  Tag, 
  Layers, 
  Sparkles,
  AlertCircle
} from 'lucide-react';

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const queryCategories = searchParams.get('categories') 
    ? searchParams.get('categories').split(',').map(c => c.trim()) 
    : [];

  const categories = ['All', 'Wallpaper', 'Study Table', 'Chair', 'Bookshelf', 'Lighting'];

  const displayedProducts = activeCategory === 'All' && queryCategories.length > 0
    ? products.filter(p => queryCategories.includes(p.category))
    : products;

  useEffect(() => {
    fetchProducts();
  }, [activeCategory]);

  const fetchProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const endpoint = activeCategory === 'All' ? '/products' : `/products/${activeCategory}`;
      const { data } = await API.get(endpoint);
      setProducts(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // Get platform badge color details
  const getPlatformStyle = (platform) => {
    switch (platform) {
      case 'Amazon':
        return 'bg-amber-500/10 text-amber-500 border border-amber-500/20';
      case 'Flipkart':
        return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
      case 'Meesho':
        return 'bg-pink-500/10 text-pink-400 border border-pink-500/20';
      default:
        return 'bg-dark-800 text-dark-300 border border-dark-700';
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white font-sans">
          Recommended Decor
        </h1>
        <p className="mt-1 text-sm text-dark-400">
          Shop the exact furniture, lighting, and wallpaper elements generated in your layouts.
        </p>
      </div>

      {queryCategories.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl bg-brand-500/5 p-4 border border-brand-500/20 text-sm text-brand-300">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-brand-400" />
            <span>Showing items recommended for your design ({queryCategories.join(', ')}).</span>
          </div>
          <button 
            onClick={() => setSearchParams({})}
            className="text-xs font-bold text-white hover:text-brand-300 underline self-start sm:self-auto"
          >
            Show All Catalog Products
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 rounded-2xl bg-red-500/10 p-4 border border-red-500/20 text-sm text-red-400">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Category Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-dark-800 pb-5">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`
              rounded-xl px-4 py-2 text-xs font-semibold border transition-all duration-200
              ${activeCategory === cat
                ? 'bg-brand-600 border-brand-500 text-white shadow-lg shadow-brand-600/15'
                : 'bg-dark-900 border-dark-850 text-dark-400 hover:border-dark-700 hover:text-white'}
            `}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        /* Loader */
        <div className="flex h-[40vh] items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-t-2 border-b-2 border-brand-500"></div>
        </div>
      ) : displayedProducts.length === 0 ? (
        /* Empty Catalog State */
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-dark-800 bg-dark-900/50 px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-400 border border-brand-500/20 mb-4">
            <ShoppingBag size={24} />
          </div>
          <h3 className="text-lg font-bold text-white">No products found</h3>
          <p className="mt-1.5 text-xs text-dark-400 max-w-[240px]">
            There are currently no catalog recommendations in this category.
          </p>
        </div>
      ) : (
        /* Products Grid */
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {displayedProducts.map((product) => (
            <div
              key={product._id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-dark-800 bg-dark-900 transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/30 hover:shadow-xl hover:shadow-brand-500/5"
            >
              {/* Product Thumbnail */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-dark-950">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />

                {/* Platform tag overlay */}
                <span className={`absolute top-3 right-3 rounded-lg px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase border backdrop-blur-sm ${getPlatformStyle(product.platform)}`}>
                  {product.platform}
                </span>

                {/* Category tag overlay */}
                <span className="absolute bottom-3 left-3 rounded-lg bg-dark-950/80 px-2 py-0.5 text-[10px] font-medium text-dark-300 border border-dark-800 backdrop-blur-sm flex items-center gap-1">
                  <Tag size={10} className="text-brand-400" />
                  {product.category}
                </span>
              </div>

              {/* Details */}
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-sm font-bold text-white group-hover:text-brand-300 transition-colors line-clamp-1">
                  {product.name}
                </h3>
                
                <p className="mt-2 text-xs text-dark-400 line-clamp-2 leading-relaxed flex-1">
                  {product.description}
                </p>

                {/* Price and Button */}
                <div className="mt-5 border-t border-dark-800 pt-4 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-dark-500 block font-semibold uppercase tracking-wider">Price</span>
                    <span className="text-lg font-black text-white">
                      ₹{product.price.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <a
                    href={product.purchaseLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 rounded-xl bg-dark-850 px-4 py-2.5 text-xs font-bold text-white border border-dark-700 hover:bg-brand-600 hover:border-brand-500 transition-all"
                  >
                    <span>Buy Now</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Products;
