import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/common/Button';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const [step, setStep] = useState('REGISTER');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [mockOtp, setMockOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleSendOtp = async (e) => {
    e?.preventDefault();
    setError('');
    if (fullName.trim().length < 2) {
      return setError('Full Name must be at least 2 characters');
    }
    if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      return setError('Mobile number must be 10 digits starting with 6, 7, 8, or 9');
    }
    setLoading(true);
    try {
      const res = await authService.sendRegisterOtp({
        fullName: fullName.trim(),
        mobile: mobile.trim(),
      });
      setMockOtp(res?.mockOtp || '');
      setCooldown(res?.cooldownSeconds || 30);
      setStep('OTP');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(otp.trim())) {
      return setError('Please enter a valid 6-digit OTP');
    }
    setLoading(true);
    try {
      const data = await authService.verifyRegisterOtp({
        mobile: mobile.trim(),
        otp: otp.trim(),
      });
      setSession(data);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <img src="/logo.svg" alt="Forge India Connect" className="h-9 mb-4" />
        <h1 className="text-2xl font-bold text-[#082B50]">Join Pocket Money</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          {step === 'REGISTER'
            ? 'Register quickly with your name and mobile number'
            : `Enter the 6-digit OTP sent to ${mobile}`}
        </p>

        {error && (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        {step === 'REGISTER' ? (
          <form onSubmit={handleSendOtp} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#15263B] mb-1">Full Name *</label>
              <input
                required
                placeholder="Enter your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#15263B] mb-1">Mobile Number *</label>
              <input
                required
                placeholder="10-digit Indian mobile (6-9...)"
                maxLength={10}
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Sending OTP...' : 'Send OTP'}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
            {mockOtp && (
              <div className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-[#082B50]">
                <span>
                  Mock OTP: <strong className="font-mono tracking-widest">{mockOtp}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setOtp(mockOtp)}
                  className="text-xs font-semibold text-[#145A91] hover:underline"
                >
                  Auto-fill
                </button>
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-[#15263B] mb-1">6-Digit OTP *</label>
              <input
                required
                maxLength={6}
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-center text-lg tracking-widest"
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Verifying...' : 'Verify & Continue'}
            </Button>
            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => setStep('REGISTER')}
                className="text-[#64748B] hover:underline"
              >
                Change Mobile
              </button>
              <button
                type="button"
                disabled={cooldown > 0 || loading}
                onClick={handleSendOtp}
                className="font-semibold text-[#145A91] disabled:text-slate-400"
              >
                {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}
              </button>
            </div>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-[#64748B]">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[#145A91] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
