import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, Trash2, Calendar, DollarSign, Sparkles } from 'lucide-react';
import { getBackendUrl } from '../services/api';

const DesignCard = ({ design, onDelete }) => {
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-dark-800 bg-dark-900 transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/30 hover:shadow-xl hover:shadow-brand-500/5">
      {/* Design Image Container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-dark-950">
        <img
          src={design.generatedImage.startsWith('/uploads/') ? `${getBackendUrl()}${design.generatedImage}` : design.generatedImage}
          alt={design.prompt}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        
        {/* Style Badge */}
        <span className="absolute top-3 left-3 rounded-lg bg-dark-950/80 px-2.5 py-1 text-xs font-medium text-brand-300 border border-brand-500/20 backdrop-blur-sm flex items-center gap-1.5">
          <Sparkles size={12} />
          {design.style}
        </span>

        {/* Budget Badge */}
        <span className="absolute top-3 right-3 rounded-lg bg-brand-600/90 px-2.5 py-1 text-xs font-semibold text-white border border-brand-400/20 backdrop-blur-sm flex items-center gap-1">
          {design.budget}
        </span>
      </div>

      {/* Card Details */}
      <div className="p-5">
        <h3 className="truncate text-base font-bold text-white group-hover:text-brand-300 transition-colors">
          {design.prompt || 'Untitled Design'}
        </h3>
        
        {/* Date and Project Folder Row */}
        <div className="mt-3 flex items-center justify-between gap-1.5 text-xs text-dark-400">
          <div className="flex items-center gap-1.5">
            <Calendar size={13} />
            <span>{formatDate(design.createdAt)}</span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-md bg-dark-850 px-2 py-0.5 text-[10px] font-semibold text-brand-300 border border-dark-750 max-w-[120px] truncate">
            {design.projectName || 'My Studio'}
          </span>
        </div>

        {/* Buttons Row */}
        <div className="mt-5 flex gap-3">
          <Link
            to={`/design/${design._id}`}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-dark-850 py-2.5 text-xs font-semibold text-white border border-dark-700 hover:bg-dark-800 hover:border-dark-600 transition-all"
          >
            <Eye size={14} />
            View
          </Link>
          
          <button
            onClick={() => onDelete(design._id)}
            className="flex items-center justify-center rounded-xl bg-red-500/5 p-2.5 text-red-400 border border-red-500/10 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all"
            title="Delete Design"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default DesignCard;
