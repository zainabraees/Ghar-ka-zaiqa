import { useState } from 'react';
import { X } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext.tsx';
import type { UserAccount } from '../types/marketplace.ts';
import { apiFetch } from '../utils/api.ts';

export function AuthModal() {
  const { authModalOpen, setAuthModalOpen, cities, loginWithToken, navigate, showToast } = useMarketplace();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [cityId, setCityId] = useState('quetta');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!authModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await apiFetch<{ token: string; user: UserAccount }>('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ identifier, password }),
        });
        await loginWithToken(res.token, res.user);
        setAuthModalOpen(false);
        showToast(`Welcome back, ${res.user.name}`);
      } else {
        const res = await apiFetch<{ token: string; user: UserAccount }>('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, phone, email, password, cityId }),
        });
        await loginWithToken(res.token, res.user);
        setAuthModalOpen(false);
        showToast(`Account created for ${res.user.name}`);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role: 'customer' | 'chef' | 'admin') => {
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch<{ token: string; user: UserAccount }>('/api/auth/demo-login', {
        method: 'POST',
        body: JSON.stringify({ role }),
      });
      await loginWithToken(res.token, res.user);
      setAuthModalOpen(false);
      if (role === 'admin') navigate({ page: 'admin' });
      else if (role === 'chef') navigate({ page: 'chef-studio' });
      else navigate({ page: 'account' });
      showToast(`Signed in as ${res.user.name}`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="bg-white border border-stone-200 rounded-2xl w-full max-w-md p-6 space-y-5 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-stone-900">
            {mode === 'login' ? 'Sign In to GharKaZaiqa' : 'Create Customer Account'}
          </h2>
          <button type="button" onClick={() => setAuthModalOpen(false)} className="p-1 text-stone-500 hover:text-stone-900 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex gap-1 p-1 bg-stone-100 rounded-lg">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              mode === 'login' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              mode === 'register' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
            }`}
          >
            Register
          </button>
        </div>

        {error && <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <>
              <input required type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name *" className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg" />
              <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile Number *" className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg" />
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email (Optional)" className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg" />
              <select value={cityId} onChange={(e) => setCityId(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg">
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>{c.nameEn}</option>
                ))}
              </select>
            </>
          )}

          {mode === 'login' && (
            <input required type="text" value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="Email or Phone Number" className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg" />
          )}

          <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg" />

          <button type="submit" disabled={loading} className="w-full py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer">
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="pt-3 border-t border-stone-200 space-y-2">
          <p className="text-[11px] font-medium text-stone-500">Demo Quick Sign-In (For Testing All Roles):</p>
          <div className="grid grid-cols-3 gap-2">
            <button type="button" onClick={() => handleDemoLogin('customer')} className="py-1.5 text-xs font-medium border border-stone-200 rounded-lg hover:bg-stone-50 cursor-pointer">Customer</button>
            <button type="button" onClick={() => handleDemoLogin('chef')} className="py-1.5 text-xs font-medium border border-stone-200 rounded-lg hover:bg-stone-50 cursor-pointer">Home Chef</button>
            <button type="button" onClick={() => handleDemoLogin('admin')} className="py-1.5 text-xs font-medium border border-emerald-300 text-emerald-800 rounded-lg hover:bg-emerald-50 cursor-pointer">Admin</button>
          </div>
        </div>
      </div>
    </div>
  );
}
