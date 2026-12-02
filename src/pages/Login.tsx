import { AlertCircle, Shield, User } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '@/src/context/AppContext';

export function Login() {
  const { signInWithEmail, signInDemoRole } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await signInWithEmail(email, password);
      if (from) navigate(from, { replace: true });
      else navigate(user.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSignIn = async (role: 'driver' | 'admin') => {
    setError('');
    setLoading(true);
    try {
      const user = await signInDemoRole(role);
      if (from && (role === 'admin' || !from.startsWith('/admin'))) {
        navigate(from, { replace: true });
      } else {
        navigate(user.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12 sm:py-16 space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-bold text-slate-900">Sign in to SmartPark</h1>
          <p className="text-sm text-slate-600">
            Access your reservations, QR check-in passes, or administrator tools.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5 text-sm text-red-800">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-medium text-slate-700 mb-1">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="driver@smartpark.demo"
              className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-medium text-slate-700 mb-1">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {/* Demo Mode Role Quick Sign-In */}
        <div className="pt-5 border-t border-slate-200 space-y-3">
          <p className="text-xs font-medium text-slate-500">
            Simulated Demo Mode — Instant Role Access
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemoSignIn('driver')}
              className="flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg text-slate-900 hover:bg-slate-100 cursor-pointer"
            >
              <User className="w-4 h-4" />
              Demo Driver
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemoSignIn('admin')}
              className="flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg text-slate-900 hover:bg-slate-100 cursor-pointer"
            >
              <Shield className="w-4 h-4" />
              Demo Admin
            </button>
          </div>
        </div>

        <p className="text-xs text-slate-600 text-center">
          New driver?{' '}
          <Link to="/signup" className="font-semibold text-slate-900 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
