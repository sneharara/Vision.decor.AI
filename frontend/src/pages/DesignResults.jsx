import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API, { getErrorMessage } from '../services/api';
import ComparisonSlider from '../components/ComparisonSlider';
import { 
  Heart, 
  ArrowLeft, 
  ShoppingBag, 
  Sparkles, 
  Tag, 
  Info,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

const DesignResults = () => {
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
              beforeImage={design.uploadedImage.startsWith('/uploads/') ? `http://localhost:5000${design.uploadedImage}` : design.uploadedImage}
              afterImage={design.generatedImage}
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
                to="/products"
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-dark-700 bg-dark-850 py-3 text-xs font-bold text-white hover:bg-dark-800 transition-all"
              >
                <ShoppingBag size={14} />
                Explore Shop Catalogs
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DesignResults;
