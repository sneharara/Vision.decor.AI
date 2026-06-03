import React, { useState, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const ComparisonSlider = ({ beforeImage, afterImage }) => {
  const [sliderPosition, setSliderPosition] = useState(50); // percentage (0-100)
  const containerRef = useRef(null);

  const handleSliderChange = (e) => {
    setSliderPosition(parseFloat(e.target.value));
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full aspect-video md:aspect-[16/10] rounded-2xl overflow-hidden border border-dark-800 bg-dark-900 shadow-2xl select-none"
    >
      {/* "Before" Label */}
      <span className="absolute top-4 left-4 z-30 rounded-lg bg-dark-950/80 px-2.5 py-1 text-xs font-semibold tracking-wider text-brand-300 border border-brand-500/20 backdrop-blur-sm">
        BEFORE
      </span>

      {/* "After" Label */}
      <span className="absolute top-4 right-4 z-30 rounded-lg bg-brand-600/90 px-2.5 py-1 text-xs font-semibold tracking-wider text-white border border-brand-400/20 backdrop-blur-sm">
        AFTER AI REDESIGN
      </span>

      {/* After Image (Background) */}
      <img
        src={afterImage}
        alt="After Redesign"
        className="absolute inset-0 h-full w-full object-cover pointer-events-none"
      />

      {/* Before Image (Foreground, clipped based on sliderPosition) */}
      <div 
        className="absolute inset-0 h-full w-full pointer-events-none"
        style={{
          clipPath: `inset(0 ${100 - sliderPosition}% 0 0)`
        }}
      >
        <img
          src={beforeImage}
          alt="Original Room"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>

      {/* Divider line */}
      <div 
        className="absolute top-0 bottom-0 z-20 w-0.5 bg-white pointer-events-none shadow-[0_0_10px_rgba(0,0,0,0.5)]"
        style={{ left: `${sliderPosition}%` }}
      >
        {/* Handle grip */}
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-dark-950 shadow-xl border border-dark-200">
          <div className="flex gap-0.5">
            <ChevronLeft size={16} />
            <ChevronRight size={16} />
          </div>
        </div>
      </div>

      {/* Invisible range inputs for dragging controller */}
      <input
        type="range"
        min="0"
        max="100"
        value={sliderPosition}
        onChange={handleSliderChange}
        className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
        style={{ WebkitAppearance: 'none' }}
      />
    </div>
  );
};

export default ComparisonSlider;
