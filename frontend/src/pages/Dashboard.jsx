import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import DesignCard from '../components/DesignCard';
import { 
  Sparkles, 
  Heart, 
  History, 
  Plus, 
  LayoutGrid, 
  FolderOpen,
  ArrowRight,
  TrendingUp,
  AlertCircle
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDesigns();
  }, []);

  const fetchDesigns = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await API.get('/designs');
      setDesigns(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this design?')) return;
    
    try {
      await API.delete(`/designs/${id}`);
      setDesigns(designs.filter((design) => design._id !== id));
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const savedDesigns = designs.filter((d) => d.isSaved);
  const recentDesigns = designs.slice(0, 4);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-t-2 border-b-2 border-brand-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Greeting Welcome Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white font-sans">
            Hello, {user?.name || 'Designer'}!
          </h1>
          <p className="mt-1.5 text-sm text-dark-400">
            Welcome to your AI design studio. Let's transform another room today.
          </p>
        </div>
        
        <Link
          to="/generate"
          className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand-600 to-violet-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-600/20 hover:opacity-95 active:scale-[0.99] transition-all"
        >
          <Plus size={16} />
          Create New Design
        </Link>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-2xl bg-red-500/10 p-4 border border-red-500/20 text-sm text-red-400">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Metrics Section */}
      <div className="grid gap-5 grid-cols-1 md:grid-cols-3">
        {/* Metric 1 */}
        <div className="rounded-2xl border border-dark-800 bg-dark-900 p-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-dark-400 uppercase tracking-wider">Total Generations</p>
            <h3 className="mt-2 text-3xl font-extrabold text-white">{designs.length}</h3>
          </div>
          <div className="rounded-xl bg-brand-500/10 p-3 text-brand-400 border border-brand-500/25">
            <Sparkles size={22} />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="rounded-2xl border border-dark-800 bg-dark-900 p-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-dark-400 uppercase tracking-wider">Saved Designs</p>
            <h3 className="mt-2 text-3xl font-extrabold text-white">{savedDesigns.length}</h3>
          </div>
          <div className="rounded-xl bg-red-500/10 p-3 text-red-400 border border-red-500/25">
            <Heart size={22} fill={savedDesigns.length > 0 ? "currentColor" : "none"} />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="rounded-2xl border border-dark-800 bg-dark-900 p-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-dark-400 uppercase tracking-wider">Active Room Style</p>
            <h3 className="mt-2 text-base font-bold text-white truncate max-w-[150px]">
              {designs.length > 0 ? designs[0].style : 'None'}
            </h3>
          </div>
          <div className="rounded-xl bg-green-500/10 p-3 text-green-400 border border-green-500/25">
            <TrendingUp size={22} />
          </div>
        </div>
      </div>

      {designs.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-dark-800 bg-dark-900/50 px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-500/10 text-brand-400 border border-brand-500/20">
            <FolderOpen size={28} />
          </div>
          <h2 className="mt-6 text-xl font-bold text-white">No designs generated yet</h2>
          <p className="mt-2 max-w-sm text-sm text-dark-400 leading-relaxed">
            Upload pictures of your room or home office to generate custom layouts, color palettes, and product catalogs.
          </p>
          <Link
            to="/generate"
            className="mt-8 flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-500 transition-colors"
          >
            <span>Generate your first room</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      ) : (
        <>
          {/* Recent Designs Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-dark-800 pb-3">
              <div className="flex items-center gap-2">
                <History size={18} className="text-brand-400" />
                <h2 className="text-lg font-bold text-white">Recent Projects</h2>
              </div>
              <span className="text-xs text-dark-400">{designs.length} total projects</span>
            </div>

            <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
              {recentDesigns.map((design) => (
                <DesignCard
                  key={design._id}
                  design={design}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          </div>

          {/* Saved Designs Section */}
          {savedDesigns.length > 0 && (
            <div className="space-y-4 pt-4">
              <div className="flex items-center justify-between border-b border-dark-800 pb-3">
                <div className="flex items-center gap-2">
                  <Heart size={18} className="text-red-400" fill="currentColor" />
                  <h2 className="text-lg font-bold text-white">Saved Collections</h2>
                </div>
                <span className="text-xs text-dark-400">{savedDesigns.length} saved</span>
              </div>

              <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                {savedDesigns.map((design) => (
                  <DesignCard
                    key={design._id}
                    design={design}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;
