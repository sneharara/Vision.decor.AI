import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Sparkles, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle, 
  Compass, 
  RefreshCw,
  LayoutGrid
} from 'lucide-react';

const STYLE_DETAILS = {
  Modern: {
    description: 'You love clean lines, sleek tech, and minimalist layout structures with dark accents. Modern spaces feel functional, bold, and forward-looking.',
    colors: ['Matte Black', 'Sleek Grey', 'Warm Amber LED'],
    keywords: ['Ergonomic Chair', 'Study Desk', 'LED Ambient Lighting'],
    icon: '🖥️'
  },
  Minimalist: {
    description: 'For you, less is more. You prefer open, clutter-free spaces, clean white walls, and highly functional furniture that lets the room breathe.',
    colors: ['Pure White', 'Warm Beige', 'Soft Daylighting'],
    keywords: ['Textured Wallpaper', 'Sleek Metal Desk', 'Minimalist Stool'],
    icon: '🍃'
  },
  Scandinavian: {
    description: 'You are drawn to warm wood grains, cozy textures (hygge), indoor green plants, and bright, airy spaces that connect you to nature.',
    colors: ['Light Oak', 'Soft Birch', 'Sage Green'],
    keywords: ['Birch Slats', 'White Desk', 'Cozy Fabric Accent Chair', 'Planters'],
    icon: '🌿'
  },
  Luxury: {
    description: 'You appreciate premium materials, elegant marble finishes, brushed gold hardware, and bold velvet details that make a room feel grand.',
    colors: ['Marble Veining', 'Brushed Gold', 'Deep Emerald / Velvet'],
    keywords: ['Gold Wall Sconce', 'Mahogany Desk', 'Executive Leather Chair'],
    icon: '💎'
  },
  Traditional: {
    description: 'You feel most at home with rich dark timbers, classic ornate mouldings, warm brass accents, and a historic, vintage library feel.',
    colors: ['Dark Walnut', 'Brass Gold', 'Vintage Crimson'],
    keywords: ['Walnut Bookcase', 'Classic Desk Lamp', 'Tufted Armchair'],
    icon: '🪵'
  }
};

const QUESTIONS = [
  {
    question: "Which color palette makes you feel most at home?",
    options: [
      { text: "Earth tones, warm beige, and light natural oak", style: "Scandinavian" },
      { text: "Monochrome whites, matte black accents, and cold grey", style: "Modern" },
      { text: "Pure clean white, muted cream, and soft grey shadow", style: "Minimalist" },
      { text: "Rich gold trims, emerald velvet, and white marble veins", style: "Luxury" }
    ]
  },
  {
    question: "What decor elements are most important to you?",
    options: [
      { text: "Houseplants, cozy blankets, and warm pendant lights", style: "Scandinavian" },
      { text: "Dual monitors, smart lighting strips, and metallic details", style: "Modern" },
      { text: "Maximum open space, simple lines, and hidden storages", style: "Minimalist" },
      { text: "Vintage carpets, dark walnut bookcases, and brass lamps", style: "Traditional" }
    ]
  },
  {
    question: "Choose your ideal weekend setting:",
    options: [
      { text: "Coffee with friends in a bright room filled with plants", style: "Scandinavian" },
      { text: "A high-tech coding or gaming session at a clean workstation", style: "Modern" },
      { text: "Reading in an empty, sunlit room with absolutely no clutter", style: "Minimalist" },
      { text: "Sipping a hot drink in a leather armchair surrounded by books", style: "Traditional" }
    ]
  }
];

const StyleQuiz = () => {
  const { updateStyleProfile } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSelectOption = (selectedStyle) => {
    const nextAnswers = [...answers];
    nextAnswers[currentStep] = selectedStyle;
    setAnswers(nextAnswers);

    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Last question completed -> run analysis animation
      runAnalysis(nextAnswers);
    }
  };

  const runAnalysis = (finalAnswers) => {
    setAnalyzing(true);
    
    // Tally up the styles selected
    const counts = {};
    let maxStyle = 'Modern'; // Default fallback
    let maxCount = 0;

    finalAnswers.forEach(style => {
      counts[style] = (counts[style] || 0) + 1;
      if (counts[style] > maxCount) {
        maxCount = counts[style];
        maxStyle = style;
      }
    });

    // Run a fake loading delay to make it feel premium
    setTimeout(() => {
      setResult(maxStyle);
      setAnalyzing(false);
    }, 1800);
  };

  const handleSaveProfile = async () => {
    if (!result) return;
    setSaving(true);
    try {
      await updateStyleProfile(result);
      navigate('/generate');
    } catch (err) {
      alert(err.message || 'Failed to save preference');
    } finally {
      setSaving(false);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleRestart = () => {
    setCurrentStep(0);
    setAnswers([]);
    setResult(null);
    setAnalyzing(false);
  };

  if (analyzing) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 text-center animate-fadeIn">
        <div className="relative flex items-center justify-center h-20 w-20">
          <div className="absolute animate-spin rounded-full h-20 w-20 border-t-2 border-b-2 border-brand-500"></div>
          <Compass className="h-8 w-8 text-brand-400 animate-pulse" />
        </div>
        <div className="space-y-2 max-w-sm">
          <h2 className="text-xl font-bold text-white">Analyzing your taste...</h2>
          <p className="text-xs text-dark-400 leading-relaxed animate-pulse">
            Mapping color palette values to marketplace recommendations and visual styles.
          </p>
        </div>
      </div>
    );
  }

  if (result) {
    const details = STYLE_DETAILS[result];
    return (
      <div className="max-w-2xl mx-auto space-y-8 animate-fadeIn">
        {/* Results Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-400 border border-brand-500/20 text-3xl">
            {details.icon}
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            Your Style: {result}
          </h1>
          <p className="text-sm text-dark-400 max-w-md mx-auto leading-relaxed">
            {details.description}
          </p>
        </div>

        {/* Style Summary Card */}
        <div className="rounded-3xl border border-dark-800 bg-dark-900 p-6 sm:p-8 grid gap-6 grid-cols-1 sm:grid-cols-2">
          {/* Colors */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-dark-400 uppercase tracking-wider">Suggested Colors</h3>
            <ul className="space-y-2">
              {details.colors.map((c, idx) => (
                <li key={idx} className="flex items-center gap-2 text-sm text-white">
                  <span className="h-2 w-2 rounded-full bg-brand-500"></span>
                  {c}
                </li>
              ))}
            </ul>
          </div>

          {/* Keywords */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-dark-400 uppercase tracking-wider">Key Elements</h3>
            <ul className="space-y-2">
              {details.keywords.map((k, idx) => (
                <li key={idx} className="flex items-center gap-2 text-sm text-white">
                  <CheckCircle size={14} className="text-green-400" />
                  {k}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 justify-center">
          <button
            onClick={handleRestart}
            className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl border border-dark-700 bg-dark-850 px-6 py-3 text-sm font-semibold text-white hover:bg-dark-800 transition-all"
          >
            <RefreshCw size={14} />
            Retake Quiz
          </button>

          <button
            onClick={handleSaveProfile}
            disabled={saving}
            className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-violet-600 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/20 hover:opacity-95 active:scale-[0.99] transition-all disabled:opacity-50"
          >
            <span>Save & Go to Design Studio</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    );
  }

  // Quiz Multi-step questions view
  const q = QUESTIONS[currentStep];
  const progressPercent = Math.round(((currentStep + 1) / QUESTIONS.length) * 100);

  return (
    <div className="max-w-xl mx-auto space-y-8 animate-fadeIn">
      {/* Progress Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-dark-400">
          <span>Style Match Quiz</span>
          <span>Step {currentStep + 1} of {QUESTIONS.length}</span>
        </div>
        
        {/* Progress Bar Container */}
        <div className="h-2 w-full rounded-full bg-dark-900 overflow-hidden border border-dark-800">
          <div 
            className="h-full rounded-full bg-gradient-to-r from-brand-500 to-violet-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>
      </div>

      {/* Question Header */}
      <div className="space-y-2">
        <h2 className="text-2xl font-extrabold text-white leading-tight font-sans">
          {q.question}
        </h2>
        <p className="text-xs text-dark-400">Select the option that speaks to your aesthetic preferences.</p>
      </div>

      {/* Options Grid */}
      <div className="grid gap-3 grid-cols-1">
        {q.options.map((opt, idx) => {
          const isSelected = answers[currentStep] === opt.style;
          return (
            <button
              key={idx}
              onClick={() => handleSelectOption(opt.style)}
              className={`
                w-full text-left p-5 rounded-2xl border transition-all text-sm flex items-center justify-between group
                ${isSelected 
                  ? 'border-brand-500 bg-brand-500/10 text-brand-300 font-bold' 
                  : 'border-dark-800 bg-dark-900/40 text-dark-300 hover:border-dark-700 hover:bg-dark-900'}
              `}
            >
              <span>{opt.text}</span>
              <div className={`
                h-4 w-4 rounded-full border flex items-center justify-center shrink-0 ml-4 transition-all
                ${isSelected 
                  ? 'border-brand-500 bg-brand-500' 
                  : 'border-dark-700 bg-dark-950 group-hover:border-dark-600'}
              `}>
                {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-white"></span>}
              </div>
            </button>
          );
        })}
      </div>

      {/* Navigation Footer */}
      {currentStep > 0 && (
        <div className="pt-4 flex justify-start">
          <button
            onClick={handlePrev}
            className="flex items-center gap-1.5 text-xs font-bold text-dark-400 hover:text-white transition-colors py-2"
          >
            <ArrowLeft size={14} />
            Back to previous step
          </button>
        </div>
      )}
    </div>
  );
};

export default StyleQuiz;
