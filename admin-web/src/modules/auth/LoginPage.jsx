import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/common/Button';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login({ identifier, password });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#061830] via-[#0B2347] to-[#061830] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-white p-8 shadow-2xl">
        <div className="rounded-2xl bg-[#061830] px-4 py-3.5 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src="/forge-logo.jpg" alt="Forge India Connect" className="h-9 w-9 rounded-full object-cover ring-1 ring-white/25 shrink-0" />
            <div>
              <p className="text-xs font-extrabold tracking-wide text-white leading-tight">FORGE INDIA</p>
              <p className="text-[10px] font-bold tracking-widest text-[#FFC900] leading-tight">CONNECT</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-blue-300">
            <ShieldCheck className="h-3.5 w-3.5" /> Executive Pro
          </span>
        </div>

        <h1 className="text-2xl font-extrabold text-slate-900">Super Admin Sign In</h1>
        <p className="mt-1 text-sm text-slate-500">Pocket Money Enterprise Control Centre</p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-800">Email or Mobile</label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none"
              placeholder="admin@pocketmoney.in"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-800">Password</label>
            <div className="relative mt-1.5">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 pr-10 text-sm text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none"
                placeholder="Enter password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <Button type="submit" disabled={loading} className="w-full" size="lg">
            {loading ? 'Signing in...' : 'Sign In to Control Centre'}
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="w-full"
            onClick={() => {
              setIdentifier('admin@pocketmoney.in');
              setPassword('Admin@12345');
            }}
          >
            Use Demo Super Admin Credentials
          </Button>
        </form>
      </div>
    </div>
  );
}
