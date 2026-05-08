import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);

  const handle = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return toast.error('Enter email and password');
    const res = await login(form.email.trim(), form.password);
    if (res.success) {
      toast.success(`Welcome back, ${res.user.name.split(' ')[0]}!`);
      navigate(res.user.role === 'SUPER_ADMIN' ? '/admin' : '/dashboard', { replace: true });
    } else {
      toast.error(res.message || 'Login failed');
    }
  };

  const fill = (email, password) => {
    setForm({ email, password });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-8 text-white">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center font-bold text-lg">EP</div>
              <span className="text-xl font-bold">EventPro</span>
            </div>
            <h1 className="text-2xl font-bold">Welcome back</h1>
            <p className="text-blue-100 text-sm mt-1">Sign in to manage your events</p>
          </div>

          {/* Form */}
          <div className="px-8 py-6">
            <form onSubmit={handle} className="space-y-4">
              <div>
                <label className="label">Email address</label>
                <input
                  type="email"
                  className="input"
                  placeholder="you@company.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                  autoComplete="email"
                />
              </div>
              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    className="input pr-10"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                    autoComplete="current-password"
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs">
                    {showPass ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={loading}
                className="btn-primary w-full py-3 text-base font-semibold mt-2">
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    Signing in...
                  </span>
                ) : 'Sign in'}
              </button>
            </form>

            {/* Demo credentials */}
            <div className="mt-5 p-4 bg-amber-50 border border-amber-200 rounded-xl">
              <p className="text-xs font-semibold text-amber-800 mb-2">🔑 Demo Credentials</p>
              <div className="space-y-1.5">
                <button onClick={() => fill('admin@eventpro.com', 'Admin@123')}
                  className="w-full text-left text-xs px-3 py-2 bg-white border border-amber-200 rounded-lg hover:bg-amber-50 transition-colors">
                  <span className="font-medium text-amber-900">Super Admin</span>
                  <span className="text-amber-600 ml-2">admin@eventpro.com · Admin@123</span>
                </button>
                <button onClick={() => fill('owner@demo.com', 'Demo@123')}
                  className="w-full text-left text-xs px-3 py-2 bg-white border border-amber-200 rounded-lg hover:bg-amber-50 transition-colors">
                  <span className="font-medium text-amber-900">Company Owner</span>
                  <span className="text-amber-600 ml-2">owner@demo.com · Demo@123</span>
                </button>
              </div>
            </div>

            <p className="text-center text-sm text-gray-500 mt-5">
              No account?{' '}
              <Link to="/register" className="text-blue-600 hover:underline font-medium">
                Register your company
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
