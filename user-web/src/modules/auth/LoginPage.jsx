import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Wallet } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/common/Button';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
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
    <div className="min-h-screen bg-[#082B50] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white p-8 shadow-2xl">
        <div className="rounded-xl bg-[#082B50] px-4 py-3 mb-6 flex items-center justify-between">
          <img src="/logo.svg" alt="Forge India Connect" className="h-9 w-auto" />
          <Wallet className="h-5 w-5 text-[#FFC900]" />
        </div>

        <h1 className="text-xl font-bold text-[#15263B]">Partner Sign In</h1>
        <p className="mt-1 text-sm text-[#64748B]">Refer. Connect. Earn. — Pocket Money</p>

        {error && (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#15263B]">Email or 10-digit Mobile</label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-[#15263B] focus:border-[#145A91] focus:outline-none"
              placeholder="user@pocketmoney.in"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#15263B]">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-[#15263B] focus:border-[#145A91] focus:outline-none"
              placeholder="••••••••"
            />
          </div>
          <Button type="submit" disabled={loading} className="w-full" size="lg">
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="w-full"
            onClick={() => {
              setIdentifier('user@pocketmoney.in');
              setPassword('User@12345');
            }}
          >
            Use Demo User Credentials
          </Button>
        </form>

        <p className="mt-4 text-center text-xs text-[#64748B]">
          New to Pocket Money?{' '}
          <Link to="/register" className="font-semibold text-[#145A91] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
