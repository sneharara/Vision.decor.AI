import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, LogIn, AlertCircle } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    
    if (!email || !password) {
      setFormError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setFormError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen w-screen bg-dark-950">
      {/* Left side: Premium Image Banner */}
      <div className="relative hidden w-1/2 overflow-hidden lg:block">
        <img
          src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80"
          alt="VisionDecor Interior"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-dark-950/40 to-transparent"></div>
        
        {/* Banner Welcome Message */}
        <div className="absolute bottom-16 left-16 right-16 rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-md">
          <h2 className="text-3xl font-extrabold text-white font-sans">
            AI-Powered Interior Styling
          </h2>
          <p className="mt-3 text-sm text-dark-300 leading-relaxed">
            Upload your room blueprint, describe your ultimate decor theme, and watch artificial intelligence redesign your living space instantly.
          </p>
        </div>
      </div>

      {/* Right side: Form */}
      <div className="flex w-full items-center justify-center p-8 lg:w-1/2">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="flex items-center gap-2 mb-8 justify-center lg:justify-start">
            <div className="rounded-xl bg-gradient-to-tr from-brand-600 to-violet-500 p-2.5 text-white">
              <LogIn size={22} />
            </div>
            <h1 className="text-2xl font-bold tracking-wider text-white">
              VisionDecor <span className="bg-gradient-to-r from-brand-400 to-violet-400 bg-clip-text text-transparent">AI</span>
            </h1>
          </div>

          <div className="mb-6">
            <h2 className="text-3xl font-bold text-white tracking-tight">Welcome Back</h2>
            <p className="mt-2 text-sm text-dark-400">Sign in to your design account</p>
          </div>

          {formError && (
            <div className="mb-6 flex items-start gap-3 rounded-2xl bg-red-500/10 p-4 border border-red-500/20 text-sm text-red-400 animate-fadeIn">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <div>{formError}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-dark-300">
                Email Address
              </label>
              <div className="relative mt-2">
                <div className="absolute inset-y-0 left-0 flex items-center pl-4 text-dark-500 pointer-events-none">
                  <Mail size={18} />
                </div>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-2xl border border-dark-800 bg-dark-900 py-3.5 pl-11 pr-4 text-sm text-white placeholder-dark-500 outline-none transition-all focus:border-brand-500 focus:bg-dark-900/50"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-dark-300">
                Password
              </label>
              <div className="relative mt-2">
                <div className="absolute inset-y-0 left-0 flex items-center pl-4 text-dark-500 pointer-events-none">
                  <Lock size={18} />
                </div>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-dark-800 bg-dark-900 py-3.5 pl-11 pr-4 text-sm text-white placeholder-dark-500 outline-none transition-all focus:border-brand-500 focus:bg-dark-900/50"
                  required
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand-600 to-violet-600 py-4 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition-all hover:opacity-90 active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none"
            >
              {submitting ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
              ) : (
                <>
                  <span>Sign In</span>
                  <LogIn size={16} />
                </>
              )}
            </button>
          </form>

          {/* Redirect to signup */}
          <p className="mt-8 text-center text-sm text-dark-400">
            Don't have an account?{' '}
            <Link to="/signup" className="font-semibold text-brand-400 hover:text-brand-300 transition-colors">
              Create one for free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
