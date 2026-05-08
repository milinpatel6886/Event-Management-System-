import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ companyName: '', name: '', email: '', phone: '', password: '', confirm: '' });

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handle = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) return toast.error('Passwords do not match');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    const res = await register({ companyName: form.companyName, name: form.name, email: form.email, phone: form.phone, password: form.password });
    if (res.success) {
      toast.success('Account created! Welcome to EventPro 🎉');
      navigate('/dashboard', { replace: true });
    } else {
      toast.error(res.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-7 text-white">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center font-bold">EP</div>
              <span className="text-lg font-bold">EventPro</span>
            </div>
            <h1 className="text-2xl font-bold">Create your account</h1>
            <p className="text-blue-100 text-sm mt-1">14-day free trial · No credit card required</p>
          </div>
          <div className="px-8 py-6">
            <form onSubmit={handle} className="space-y-4">
              <div>
                <label className="label">Company Name *</label>
                <input required className="input" placeholder="Awesome Events Co." value={form.companyName} onChange={set('companyName')} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Your Name *</label>
                  <input required className="input" placeholder="John Smith" value={form.name} onChange={set('name')} />
                </div>
                <div>
                  <label className="label">Phone</label>
                  <input className="input" placeholder="+1 555 0100" value={form.phone} onChange={set('phone')} />
                </div>
              </div>
              <div>
                <label className="label">Email Address *</label>
                <input required type="email" className="input" placeholder="john@company.com" value={form.email} onChange={set('email')} autoComplete="email" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Password *</label>
                  <input required type="password" className="input" placeholder="Min 6 chars" value={form.password} onChange={set('password')} autoComplete="new-password" />
                </div>
                <div>
                  <label className="label">Confirm *</label>
                  <input required type="password" className="input" placeholder="Repeat" value={form.confirm} onChange={set('confirm')} />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base font-semibold mt-1">
                {loading ? 'Creating account...' : 'Create account'}
              </button>
            </form>
            <p className="text-center text-sm text-gray-500 mt-5">
              Already have an account?{' '}
              <Link to="/login" className="text-blue-600 hover:underline font-medium">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
