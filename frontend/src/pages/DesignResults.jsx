import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API, { getErrorMessage, getBackendUrl } from '../services/api';
import ComparisonSlider from '../components/ComparisonSlider';
import { 
  Heart, 
  ArrowLeft, 
  ShoppingBag, 
  Sparkles, 
  Tag, 
  Info,
  CheckCircle,
  AlertCircle,
  ExternalLink
} from 'lucide-react';

const DesignResults = () => {
  const getPlatformBadgeStyle = (platform) => {
    const p = platform.toLowerCase();
    if (p === 'amazon') return 'bg-amber-500/10 text-amber-500 border border-amber-500/20';
    if (p === 'flipkart') return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
    if (p === 'meesho') return 'bg-pink-500/10 text-pink-400 border border-pink-500/20';
    if (p === 'myntra') return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
    if (p === 'ajio') return 'bg-slate-500/10 text-slate-300 border border-slate-500/20';
    if (p === 'pepperfry') return 'bg-orange-500/10 text-orange-400 border border-orange-500/20';
    if (p === 'ikea') return 'bg-yellow-500/10 text-yellow-300 border border-yellow-500/20';
    if (p === 'urban ladder') return 'bg-amber-600/10 text-amber-400 border border-amber-600/20';
    return 'bg-dark-800 text-dark-300 border border-dark-700';
  };

  const calculateTotalBudget = (products) => {
    if (!products || products.length === 0) return 0;
    return products.reduce((sum, prod) => {
      const numericPrice = parseFloat(prod.price.replace(/[^\d.]/g, '')) || 0;
      return sum + numericPrice;
    }, 0);
  };

  const { id } = useParams();
  const [design, setDesign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchDesign();
  }, [id]);

  const fetchDesign = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await API.get(`/designs/${id}`);
      setDesign(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSave = async () => {
    if (!design) return;
    setSaving(true);
    try {
      const { data } = await API.put(`/designs/${design._id}/save`);
      setDesign(data);
    } catch (err) {
      alert(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-t-2 border-b-2 border-brand-500"></div>
      </div>
    );
  }

  if (error || !design) {
    return (
      <div className="space-y-4 max-w-lg mx-auto py-12 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-400">
          <AlertCircle size={24} />
        </div>
        <h2 className="text-xl font-bold text-white">Could not load design</h2>
        <p className="text-sm text-dark-400">{error || 'Design not found or unauthorized access'}</p>
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-brand-400 hover:text-brand-300 font-semibold mt-4">
          <ArrowLeft size={14} />
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn max-w-6xl mx-auto">
      {/* Header Navigation */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-dark-800 pb-5">
        <div className="flex items-center gap-4">
          <Link
            to="/dashboard"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-dark-800 bg-dark-900 text-dark-400 hover:bg-dark-800 hover:text-white transition-all"
          >
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-white font-sans">Design Details</h1>
            <p className="text-xs text-dark-400">Project generated successfully using AI models</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleToggleSave}
            disabled={saving}
            className={`
              flex items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-semibold transition-all
              ${design.isSaved
                ? 'bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20'
                : 'bg-dark-900 border-dark-850 text-dark-300 hover:border-dark-700 hover:text-white'}
            `}
          >
            <Heart size={16} fill={design.isSaved ? 'currentColor' : 'none'} className="transition-transform duration-250 active:scale-125" />
            <span>{design.isSaved ? 'Saved to Collection' : 'Save Design'}</span>
          </button>

          <Link
            to="/products"
            className="flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-600/20 hover:bg-brand-500 transition-colors"
          >
            <ShoppingBag size={16} />
            <span>View Recommended Products</span>
          </Link>
        </div>
      </div>

      {/* Main Section Grid */}
      <div className="grid gap-8 grid-cols-1 lg:grid-cols-12">
        {/* Left: Image Comparison Slider (Span 8) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-2xl border border-dark-800 bg-dark-900/40 p-1.5 shadow-2xl">
            <ComparisonSlider
              beforeImage={design.uploadedImage.startsWith('/uploads/') ? `${getBackendUrl()}${design.uploadedImage}` : design.uploadedImage}
              afterImage={design.generatedImage.startsWith('/uploads/') ? `${getBackendUrl()}${design.generatedImage}` : design.generatedImage}
            />
          </div>
          
          {/* Prompt / Instructions summary card */}
          <div className="rounded-2xl border border-dark-800 bg-dark-900 p-6 space-y-3.5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Info size={15} className="text-brand-400" />
              Generator prompt
            </h3>
            <p className="text-sm text-dark-300 leading-relaxed font-serif italic">
              "{design.prompt}"
            </p>
          </div>
        </div>

        {/* Right: Design Parameters & Extracted Items (Span 4) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Design Preferences Card */}
          <div className="rounded-2xl border border-dark-800 bg-dark-900 p-6 space-y-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-dark-800 pb-3">
              Design Summary
            </h3>
            
            <div className="space-y-4">
              {/* Style Row */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-dark-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles size={13} className="text-brand-400" />
                  Room Style
                </span>
                <span className="text-sm font-bold text-white rounded-lg bg-brand-500/10 px-2.5 py-1 text-brand-300 border border-brand-500/20">
                  {design.style}
                </span>
              </div>

              {/* Budget Row */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-dark-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                  <Tag size={13} className="text-brand-400" />
                  Budget Tier
                </span>
                <span className="text-sm font-bold text-white rounded-lg bg-dark-950/80 px-2.5 py-1 text-white border border-dark-800">
                  {design.budget}
                </span>
              </div>

              {/* Estimated Cost Row */}
              {design.recommendedProducts && design.recommendedProducts.length > 0 && (
                <div className="flex items-center justify-between border-t border-dark-800 pt-3.5 mt-2">
                  <span className="text-xs text-dark-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                    <ShoppingBag size={13} className="text-brand-400" />
                    Est. Shop Total
                  </span>
                  <span className="text-sm font-black text-brand-400">
                    ₹{calculateTotalBudget(design.recommendedProducts).toLocaleString('en-IN')}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Extracted/Added Elements Card */}
          <div className="rounded-2xl border border-dark-800 bg-dark-900 p-6 space-y-5">
            <div className="border-b border-dark-800 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Added Elements
              </h3>
              <p className="text-[10px] text-dark-400 mt-1">Extracted decor elements available for shopping</p>
            </div>

            <ul className="space-y-3.5">
              {design.addedItems && design.addedItems.length > 0 ? (
                design.addedItems.map((item, index) => (
                  <li key={index} className="flex items-center gap-3 text-sm text-dark-300">
                    <CheckCircle size={16} className="text-green-400 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))
              ) : (
                <li className="text-xs text-dark-400 italic">No custom elements extracted.</li>
              )}
            </ul>

            <div className="border-t border-dark-800 pt-5 mt-5">
              <Link
                to={design.recommendedProducts && design.recommendedProducts.length > 0 
                   ? `/products?categories=${Array.from(new Set(design.recommendedProducts.map(p => p.category))).join(',')}` 
                   : '/products'}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-dark-700 bg-dark-850 py-3 text-xs font-bold text-white hover:bg-dark-800 transition-all"
              >
                <ShoppingBag size={14} />
                Explore Shop Catalogs
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Recommended Products for this Design */}
      <div className="space-y-6 border-t border-dark-800 pt-8 mt-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <ShoppingBag size={20} className="text-brand-400" />
              Recommended Products For This Design
            </h2>
            <p className="text-xs text-dark-400">
              Shop real products matching the items generated in your room layout
            </p>
          </div>
          {design.recommendedProducts && design.recommendedProducts.length > 0 && (
            <div className="rounded-xl bg-brand-500/5 border border-brand-500/20 px-4 py-2 flex items-center gap-3 self-start sm:self-auto">
              <span className="text-xs text-dark-400 uppercase font-bold tracking-wider">Est. Shop Total:</span>
              <span className="text-base font-extrabold text-white">
                ₹{calculateTotalBudget(design.recommendedProducts).toLocaleString('en-IN')}
              </span>
            </div>
          )}
        </div>

        {design.recommendedProducts && design.recommendedProducts.length > 0 ? (
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {design.recommendedProducts.map((product, idx) => (
              <div 
                key={idx}
                className="group flex flex-col overflow-hidden rounded-2xl border border-dark-800 bg-dark-900 transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/30 hover:shadow-xl hover:shadow-brand-500/5"
              >
                {/* Product Image */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-dark-950">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  
                  {/* Platform Badge */}
                  <span className={`absolute top-3 right-3 rounded-lg px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase border backdrop-blur-sm ${getPlatformBadgeStyle(product.platform)}`}>
                    {product.platform}
                  </span>

                  {/* Confidence Badge */}
                  {product.confidence !== undefined && (
                    <span className="absolute bottom-3 left-3 rounded-lg bg-dark-950/80 px-2 py-0.5 text-[9px] font-medium text-dark-300 border border-dark-800 backdrop-blur-sm flex items-center gap-1">
                      Match: {Math.round(product.confidence * 100)}%
                    </span>
                  )}
                </div>

                {/* Details */}
                <div className="flex flex-1 flex-col p-4 justify-between space-y-3">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-dark-400 font-semibold uppercase tracking-wider">
                        {product.category}
                      </span>
                      {product.matchedFrom && (
                        <span className="text-[9px] font-medium text-brand-300 rounded bg-brand-500/5 px-1 py-0.5 border border-brand-500/10">
                          {product.matchedFrom}
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-white group-hover:text-brand-300 transition-colors line-clamp-2">
                      {product.name}
                    </h4>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-dark-850">
                    <div>
                      <span className="text-[9px] text-dark-500 block uppercase font-bold tracking-wider">Price</span>
                      <span className="text-base font-black text-white">{product.price}</span>
                    </div>

                    <button
                      onClick={() => window.open(product.url, "_blank")}
                      className="flex items-center gap-1.5 rounded-xl bg-dark-850 px-3.5 py-2 text-xs font-bold text-white border border-dark-700 hover:bg-brand-600 hover:border-brand-500 transition-all animate-none"
                    >
                      <span>Buy Now</span>
                      <ExternalLink size={11} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-dark-800 bg-dark-950 p-10 text-center">
            <ShoppingBag size={32} className="text-dark-550 mb-3" />
            <h4 className="text-sm font-bold text-white">No products recommended yet</h4>
            <p className="text-xs text-dark-400 mt-1 max-w-sm">
              Generate a new design with specific furniture terms in your prompt (e.g., chair, table, bookshelf) to get recommendations.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DesignResults;
