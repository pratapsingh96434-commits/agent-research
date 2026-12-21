import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';

const API_BASE = (
  import.meta.env.VITE_API_URL || 'https://agent-research-api-00ho.onrender.com'
).replace(/\/+$/, '');

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const endpoint = isLogin
      ? `${API_BASE}/api/auth/login`
      : `${API_BASE}/api/auth/signup`;

    const payload = isLogin ? { email, password } : { name, email, password };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || 'Authentication failed');
      }

      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/workspace');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-[#F8FAFA] flex items-center justify-center px-4 sm:px-6 py-8 sm:py-12">
      {/* Unique Left-Right Balanced Container with subtle border & shadow */}
      <div className="w-full max-w-xl bg-white border border-gray-200/80 rounded-2xl shadow-xl shadow-gray-100 p-6 sm:p-10 md:p-12 relative overflow-hidden">
        {/* Decorative teal accent bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teal-600 via-teal-500 to-cyan-500"></div>

        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-7 h-7 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold tracking-widest uppercase text-teal-700">
              {isLogin ? 'SECURE RESEARCH PORTAL' : 'RESEARCHER REGISTRATION'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-gray-950 tracking-tight mb-2">
            {isLogin ? 'Welcome back, Scholar.' : 'Initialize your research hub.'}
          </h1>
          <p className="text-sm text-gray-500 leading-relaxed">
            {isLogin
              ? 'Enter your credentials to access your autonomous workspace and archive.'
              : 'Join the multi-agent intelligence network for accelerated literature discovery.'}
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {!isLogin && (
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Full Name & Title
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-gray-400 absolute left-4 top-3.5" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Dr. Aarav Sharma"
                  className="w-full pl-11 pr-4 py-3 text-sm bg-gray-50/50 border border-gray-200 rounded-lg focus:outline-none focus:bg-white focus:border-teal-600 focus:ring-1 focus:ring-teal-600 transition"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Institutional Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-4 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="researcher@university.edu"
                className="w-full pl-11 pr-4 py-3 text-sm bg-gray-50/50 border border-gray-200 rounded-lg focus:outline-none focus:bg-white focus:border-teal-600 focus:ring-1 focus:ring-teal-600 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Password Security
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-4 top-3.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-11 pr-4 py-3 text-sm bg-gray-50/50 border border-gray-200 rounded-lg focus:outline-none focus:bg-white focus:border-teal-600 focus:ring-1 focus:ring-teal-600 transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white py-3.5 rounded-lg text-sm font-semibold transition shadow-md shadow-teal-700/10 cursor-pointer mt-4"
          >
            {loading ? 'Authenticating...' : isLogin ? 'Access Workspace' : 'Initialize Account'}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-100 text-center text-sm text-gray-500">
          {isLogin ? "New to the platform? " : 'Already have credentials? '}
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }}
            className="font-semibold text-teal-700 hover:text-teal-800 cursor-pointer underline underline-offset-4"
          >
            {isLogin ? 'Get free access' : 'Log in here'}
          </button>
        </div>
      </div>
    </div>
  );
}