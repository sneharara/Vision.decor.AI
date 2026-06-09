import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Upload, 
  Sparkles, 
  RefreshCw, 
  HelpCircle,
  FileImage,
  AlertCircle,
  HelpCircle as InfoIcon
} from 'lucide-react';

const DesignGenerator = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState(user?.styleProfile || 'Modern');
  const [budget, setBudget] = useState('₹25,000');
  const [projectName, setProjectName] = useState('My Studio');
  
  const [isDragOver, setIsDragOver] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  // Styles catalog
  const stylesList = ['Modern', 'Minimalist', 'Scandinavian', 'Luxury', 'Traditional'];
  
  // Budgets catalog
  const budgetsList = ['₹10,000', '₹25,000', '₹50,000', '₹100,000+'];

  // Prompt templates
  const promptTemplates = [
    {
      title: 'Scandinavian Study',
      icon: '🌿',
      prompt: 'Scandinavian study room with light birch wood slats, white writing table, comfortable grey fabric chair, ladder shelf, and green indoor plants',
      style: 'Scandinavian'
    },
    {
      title: 'Cozy Boho Bedroom',
      icon: '🛋️',
      prompt: 'warm boho bedroom with cream-colored macrame wall hangings, rattan furniture, cozy textured linen bedding, and soft warm fairy lights',
      style: 'Traditional'
    },
    {
      title: 'Industrial Gaming Desk',
      icon: '🖥️',
      prompt: 'industrial gaming room with dark brick wallpaper, floating shelves with collectibles, a wide wooden gaming desk, rgb led strip lighting, and a black ergonomic gaming chair',
      style: 'Modern'
    },
    {
      title: 'Luxury Lounge',
      icon: '💎',
      prompt: 'modern luxury lounge with marble accent panels, brushed gold metal shelves, deep velvet sofa, and warm ambient LED strip lights',
      style: 'Luxury'
    },
    {
      title: 'Japandi Minimalist',
      icon: '🍃',
      prompt: 'Japandi minimalist room with pure white walls, a low-profile natural oak table, simple fabric stool, and soft diffused natural daylight',
      style: 'Minimalist'
    },
    {
      title: 'Vintage Walnut Library',
      icon: '🪵',
      prompt: 'classic vintage library with dark walnut bookshelves, a heavy antique writing desk, tufted leather executive chair, and brass table lamp',
      style: 'Traditional'
    }
  ];

  const handleApplyTemplate = (tpl) => {
    setPrompt(tpl.prompt);
    setStyle(tpl.style);
  };

  // Drag and drop event handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      processFile(file);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file) => {
    setError('');
    // Check file type
    if (!file.type.match('image.*')) {
      setError('Invalid file type. Please upload a valid JPG, PNG, or WEBP image.');
      return;
    }
    // Check file size (e.g. 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size too large. Please upload an image under 5MB.');
      return;
    }

    setImageFile(file);
    
    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const resetImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setError('');
  };

  const handleGenerate = async () => {
    setError('');
    if (!imageFile) {
      setError('Please upload a room image to proceed.');
      return;
    }
    if (!prompt.trim()) {
      setError('Please describe your desired modification.');
      return;
    }

    setGenerating(true);
    
    try {
      const formData = new FormData();
      formData.append('image', imageFile);
      formData.append('prompt', prompt);
      formData.append('style', style);
      formData.append('budget', budget);
      formData.append('projectName', projectName || 'My Studio');

      const { data } = await API.post('/designs/create', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Redirect to the results page
      navigate(`/design/${data._id}`);
    } catch (err) {
      setError(getErrorMessage(err));
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto">
      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white font-sans">
          AI Design Studio
        </h1>
        <p className="mt-1 text-sm text-dark-400">
          Upload an image, type a style prompt, and transform your interiors.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-2xl bg-red-500/10 p-4 border border-red-500/20 text-sm text-red-400">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 3-Column Studio Grid Layout */}
      <div className="grid gap-8 grid-cols-1 lg:grid-cols-12">
        {/* Left Column: Image Upload Area (Span 4) */}
        <div className="lg:col-span-4 flex flex-col h-full">
          <div className="flex items-center justify-between border-b border-dark-800 pb-3 mb-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">1. Room Blueprint</h2>
            {imagePreview && (
              <button 
                onClick={resetImage}
                disabled={generating}
                className="text-xs text-brand-400 hover:text-brand-300 font-semibold flex items-center gap-1"
              >
                <RefreshCw size={12} />
                Change
              </button>
            )}
          </div>

          <div className="flex-1 flex flex-col">
            {imagePreview ? (
              /* Preview State */
              <div className="relative aspect-video lg:aspect-square w-full rounded-2xl border border-dark-800 bg-dark-900 overflow-hidden shadow-inner group">
                <img
                  src={imagePreview}
                  alt="Room Upload Preview"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-dark-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button 
                    onClick={resetImage}
                    className="rounded-xl bg-dark-900/90 text-white font-semibold py-2 px-4 border border-dark-700 hover:bg-brand-600 transition-all text-xs"
                  >
                    Replace Image
                  </button>
                </div>
              </div>
            ) : (
              /* Drag & Drop Upload Zone */
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`
                  flex-1 flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 min-h-[300px] lg:min-h-0 aspect-video lg:aspect-square
                  ${isDragOver 
                    ? 'border-brand-500 bg-brand-500/5 drag-over' 
                    : 'border-dark-800 bg-dark-900/50 hover:border-dark-700 hover:bg-dark-900'}
                `}
                onClick={() => document.getElementById('room-image-input').click()}
              >
                <input
                  id="room-image-input"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-400 border border-brand-500/20 mb-4">
                  <Upload size={24} />
                </div>
                <h3 className="text-base font-semibold text-white">Upload Room Image</h3>
                <p className="mt-1.5 text-xs text-dark-400 max-w-[200px]">
                  Drag and drop files here, or browse your local drive
                </p>
                <div className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-dark-850 px-2.5 py-1 text-[10px] text-dark-400 border border-dark-700">
                  <FileImage size={10} />
                  <span>JPG, PNG, WEBP up to 5MB</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center Column: Large Prompt Text Area (Span 5) */}
        <div className="lg:col-span-5 flex flex-col h-full">
          <div className="border-b border-dark-800 pb-3 mb-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">2. Modifying Prompt</h2>
          </div>

          <div className="flex-1 flex flex-col gap-4">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={generating}
              placeholder="Transform this room into a modern study area with wooden wallpaper, floating shelves, ergonomic chair, study desk and warm lighting."
              className="w-full flex-1 min-h-[160px] lg:min-h-0 rounded-2xl border border-dark-800 bg-dark-900 p-5 text-sm text-white placeholder-dark-500 outline-none transition-all focus:border-brand-500 focus:bg-dark-900/50 resize-none leading-relaxed"
            />

            {/* Quick Templates */}
            <div>
              <p className="text-xs font-semibold text-dark-400 mb-2.5 flex items-center gap-1.5 uppercase tracking-wider">
                <InfoIcon size={12} className="text-brand-400" />
                Prompt & Style Presets:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {promptTemplates.map((tpl, i) => (
                  <button
                    key={i}
                    onClick={() => handleApplyTemplate(tpl)}
                    disabled={generating}
                    className="flex flex-col text-left p-3.5 rounded-xl border border-dark-850 bg-dark-900/40 hover:border-brand-500/30 hover:bg-dark-900 transition-all group"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base">{tpl.icon}</span>
                      <span className="text-xs font-bold text-white group-hover:text-brand-300 transition-colors">
                        {tpl.title}
                      </span>
                    </div>
                    <p className="text-[10px] text-dark-400 line-clamp-1 mt-1 font-serif italic">
                      "{tpl.prompt}"
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Preferences (Style, Budget) + Generate (Span 3) */}
        <div className="lg:col-span-3 flex flex-col h-full bg-dark-900 border border-dark-800 rounded-2xl p-6">
          <div className="border-b border-dark-800 pb-3 mb-5">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">3. Preferences</h2>
          </div>

          <div className="flex-1 space-y-6">
            {/* Project Folder Name */}
            <div>
              <label className="block text-xs font-semibold text-dark-400 uppercase tracking-wider mb-2.5">
                Project Folder Name
              </label>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                disabled={generating}
                placeholder="e.g. Office Remodel, Living Room"
                className="w-full rounded-xl border border-dark-805 bg-dark-950/50 py-3 px-4 text-xs font-semibold text-white placeholder-dark-600 outline-none transition-all focus:border-brand-500 focus:bg-dark-900"
              />
            </div>

            {/* Style Selector */}
            <div>
              <label className="block text-xs font-semibold text-dark-400 uppercase tracking-wider mb-2.5">
                Design Theme
              </label>
              <div className="grid grid-cols-1 gap-2">
                {stylesList.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStyle(s)}
                    disabled={generating}
                    className={`
                      w-full rounded-xl py-3 px-4 text-xs font-semibold text-left border transition-all flex items-center justify-between
                      ${style === s
                        ? 'border-brand-500 bg-brand-500/10 text-brand-300 shadow-[0_0_12px_rgba(139,92,246,0.1)]'
                        : 'border-dark-800 bg-dark-950/50 text-dark-300 hover:border-dark-700 hover:text-white'}
                    `}
                  >
                    <span>{s}</span>
                    {style === s && (
                      <div className="h-1.5 w-1.5 rounded-full bg-brand-400"></div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Budget Selector */}
            <div>
              <label className="block text-xs font-semibold text-dark-400 uppercase tracking-wider mb-2.5">
                Budget Tier
              </label>
              <div className="grid grid-cols-2 gap-2">
                {budgetsList.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBudget(b)}
                    disabled={generating}
                    className={`
                      rounded-xl py-2.5 text-xs font-semibold text-center border transition-all
                      ${budget === b
                        ? 'border-brand-500 bg-brand-500/10 text-brand-300'
                        : 'border-dark-800 bg-dark-950/50 text-dark-400 hover:border-dark-700 hover:text-white'}
                    `}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Generate Button Container */}
          <div className="mt-8 border-t border-dark-800 pt-5">
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-violet-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-600/20 transition-all hover:opacity-95 active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none"
            >
              {generating ? (
                <>
                  <RefreshCw size={15} className="animate-spin" />
                  <span>Redesigning Room...</span>
                </>
              ) : (
                <>
                  <Sparkles size={15} />
                  <span>Generate Design</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DesignGenerator;
