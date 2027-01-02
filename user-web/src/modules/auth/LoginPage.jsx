import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Phone,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';

function getSafeRedirect(raw) {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return '/projects';
  if (raw.startsWith('/login') || raw.startsWith('/register')) return '/projects';
  return raw;
}

function normalizeTenDigit(value) {
  return String(value || '').replace(/\D/g, '').slice(0, 10);
}

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectParam = searchParams.get('redirect');
  const safeRedirect = getSafeRedirect(redirectParam);
  const { login, setSession } = useAuth();

  const [authTab, setAuthTab] = useState('otp'); // 'otp' | 'email'
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  // Mobile OTP state
  const [mobile, setMobile] = useState('');
  const [otpStep, setOtpStep] = useState('phone'); // 'phone' | 'verify'
  const [otp, setOtp] = useState('');
  const [maskedMobile, setMaskedMobile] = useState('');
  const [cooldown, setCooldown] = useState(0);

  // Email Login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Forgot Password state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState('request'); // 'request' | 'reset'
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [forgotMasked, setForgotMasked] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const switchTab = (tab) => {
    setAuthTab(tab);
    setError('');
    setInfo('');
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    const digits = normalizeTenDigit(mobile);
    if (!/^[6-9]\d{9}$/.test(digits)) {
      setError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    setLoading(true);
    try {
      const res = await authService.sendLoginOtp({ mobile: `+91${digits}` });
      setMaskedMobile(res?.maskedMobile || `+91 ******${digits.slice(-4)}`);
      setCooldown(Number(res?.cooldownSeconds) || 60);
      setOtpStep('verify');
      setInfo(
        res?.demoOtp
          ? `Demo OTP (Testing Mode): ${res.demoOtp}`
          : 'If this mobile number is registered, a 6-digit OTP has been sent.'
      );
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    const digits = normalizeTenDigit(mobile);
    const cleanOtp = String(otp || '').replace(/\D/g, '').slice(0, 6);
    if (cleanOtp.length !== 6) {
      setError('Enter the 6-digit OTP.');
      return;
    }
    setLoading(true);
    try {
      const res = await authService.verifyLoginOtp({ mobile: `+91${digits}`, otp: cleanOtp });
      setSession(res);
      navigate(safeRedirect, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Enter your registered email address.');
      return;
    }
    if (!password) {
      setError('Enter your password.');
      return;
    }
    setLoading(true);
    try {
      await login({ identifier: cleanEmail, password });
      navigate(safeRedirect, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSend = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!forgotIdentifier.trim()) {
      setError('Enter your registered email or 10-digit mobile number.');
      return;
    }
    setLoading(true);
    try {
      const res = await authService.forgotPassword({ identifier: forgotIdentifier.trim() });
      setForgotMasked(res?.maskedMobile || 'registered mobile');
      setForgotStep('reset');
      setInfo(
        res?.demoOtp
          ? `Demo OTP (Testing Mode): ${res.demoOtp}`
          : 'If a matching account exists, a password reset OTP has been sent.'
      );
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to send reset OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotReset = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (forgotOtp.replace(/\D/g, '').length !== 6) {
      setError('Enter the 6-digit reset OTP.');
      return;
    }
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await authService.resetPassword({
        identifier: forgotIdentifier.trim(),
        otp: forgotOtp.replace(/\D/g, ''),
        newPassword,
        confirmPassword,
      });
      setForgotOpen(false);
      setForgotStep('request');
      setForgotOtp('');
      setNewPassword('');
      setConfirmPassword('');
      setAuthTab('email');
      setInfo('Password reset successful. Sign in with your new password.');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Password reset failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#A6A6A6] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md rounded-2xl border border-[#D1D5DB] bg-[#F8F9FA] p-6 sm:p-8 shadow-2xl">
        <div className="rounded-2xl bg-[#08243D] px-4 py-3.5 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src="/forge-logo.jpg"
              alt="Forge India Connect"
              className="h-9 w-9 rounded-full object-cover ring-1 ring-white/25 shrink-0"
            />
            <div>
              <p className="text-xs font-extrabold tracking-wide text-white leading-tight">FORGE INDIA</p>
              <p className="text-[10px] font-bold tracking-widest text-[#FFCC00] leading-tight">CONNECT</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-[#FFCC00]">
            <Sparkles className="h-3 w-3" /> Partner Portal
          </span>
        </div>

        {forgotOpen ? (
          <div>
            <button
              type="button"
              onClick={() => {
                setForgotOpen(false);
                setError('');
                setInfo('');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#08243D] hover:underline mb-4 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
            </button>
            <h1 className="text-2xl font-extrabold text-[#08243D]">Reset Password</h1>
            <p className="mt-1 text-sm text-[#374151]">
              Verify via OTP sent to your registered mobile number.
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-[#B91C1C]">
                {error}
              </div>
            )}
            {info && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-[#166534]">
                {info}
              </div>
            )}

            {forgotStep === 'request' ? (
              <form onSubmit={handleForgotSend} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#08243D]">
                    Registered Email or 10-digit Mobile
                  </label>
                  <input
                    type="text"
                    required
                    value={forgotIdentifier}
                    onChange={(e) => setForgotIdentifier(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#003B8F] focus:outline-none"
                    placeholder="partner@example.com or 9876543210"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-[#FFCC00] hover:bg-[#F5A000] px-4 py-3 text-sm font-extrabold text-[#08243D] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {loading ? 'Sending OTP...' : 'Send Reset OTP'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleForgotReset} className="mt-5 space-y-4">
                <p className="text-xs font-semibold text-[#374151]">
                  OTP sent to <span className="font-bold text-[#08243D]">{forgotMasked}</span>
                </p>
                <div>
                  <label className="block text-xs font-bold text-[#08243D]">6-Digit OTP</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                    value={forgotOtp}
                    onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm tracking-[0.35em] font-bold text-[#0F172A] focus:border-[#003B8F] focus:outline-none"
                    placeholder="000000"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#08243D]">New Password</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#003B8F] focus:outline-none"
                    placeholder="Minimum 8 characters"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#08243D]">Confirm Password</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#003B8F] focus:outline-none"
                    placeholder="Re-enter new password"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-[#FFCC00] hover:bg-[#F5A000] px-4 py-3 text-sm font-extrabold text-[#08243D] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {loading ? 'Updating Password...' : 'Reset Password'}
                </button>
              </form>
            )}
          </div>
        ) : (
          <div>
            <h1 className="text-2xl font-extrabold text-[#08243D]">Partner Sign In</h1>
            <p className="mt-1 text-sm text-[#374151]">Refer. Connect. Earn. — Pocket Money</p>

            {/* Segmented Auth Tabs */}
            <div className="mt-5 grid grid-cols-2 rounded-xl bg-[#E5E7EB] p-1 border border-[#D1D5DB]">
              <button
                type="button"
                onClick={() => switchTab('otp')}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-extrabold transition-all cursor-pointer ${
                  authTab === 'otp'
                    ? 'bg-[#08243D] text-white shadow-sm'
                    : 'text-[#374151] hover:text-[#08243D]'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                Mobile OTP Login
              </button>
              <button
                type="button"
                onClick={() => switchTab('email')}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-extrabold transition-all cursor-pointer ${
                  authTab === 'email'
                    ? 'bg-[#08243D] text-white shadow-sm'
                    : 'text-[#374151] hover:text-[#08243D]'
                }`}
              >
                <Mail className="h-3.5 w-3.5" />
                Email Login
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-[#B91C1C]">
                {error}
              </div>
            )}
            {info && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-[#166534]">
                {info}
              </div>
            )}

            {authTab === 'otp' ? (
              otpStep === 'phone' ? (
                <form onSubmit={handleSendOtp} className="mt-5 space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#08243D]">
                      Registered Mobile Number
                    </label>
                    <div className="mt-1.5 flex items-center rounded-xl border border-[#D1D5DB] bg-white focus-within:border-[#003B8F]">
                      <span className="inline-flex items-center gap-1 border-r border-[#D1D5DB] px-3 py-2.5 text-sm font-bold text-[#08243D] bg-[#F3F4F6] rounded-l-xl">
                        <Phone className="h-3.5 w-3.5 text-[#003B8F]" /> +91
                      </span>
                      <input
                        type="tel"
                        inputMode="numeric"
                        required
                        value={mobile}
                        onChange={(e) => setMobile(normalizeTenDigit(e.target.value))}
                        className="w-full rounded-r-xl bg-white px-3.5 py-2.5 text-sm font-medium text-[#0F172A] focus:outline-none"
                        placeholder="10-digit mobile number"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFCC00] hover:bg-[#F5A000] px-4 py-3 text-sm font-extrabold text-[#08243D] transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    {loading ? 'Sending OTP...' : 'Send OTP'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="mt-5 space-y-4">
                  <div className="flex items-center justify-between rounded-xl bg-white border border-[#D1D5DB] px-3.5 py-2.5">
                    <div>
                      <p className="text-[11px] font-semibold text-[#4B5563]">OTP sent to</p>
                      <p className="text-sm font-extrabold text-[#08243D]">{maskedMobile}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpStep('phone');
                        setOtp('');
                        setError('');
                        setInfo('');
                      }}
                      className="text-xs font-bold text-[#003B8F] hover:underline cursor-pointer"
                    >
                      Change Mobile
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#08243D]">
                      Enter 6-Digit OTP
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      required
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-white px-3.5 py-3 text-center text-lg tracking-[0.45em] font-extrabold text-[#08243D] focus:border-[#003B8F] focus:outline-none"
                      placeholder="••••••"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFCC00] hover:bg-[#F5A000] px-4 py-3 text-sm font-extrabold text-[#08243D] transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    {loading ? 'Verifying...' : 'Verify OTP & Sign In'}
                  </button>

                  <div className="text-center">
                    {cooldown > 0 ? (
                      <p className="text-xs font-semibold text-[#4B5563]">
                        Resend OTP in <span className="font-bold text-[#08243D]">{cooldown}s</span>
                      </p>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        disabled={loading}
                        className="text-xs font-bold text-[#003B8F] hover:underline cursor-pointer"
                      >
                        Resend OTP
                      </button>
                    )}
                  </div>
                </form>
              )
            ) : (
              <form onSubmit={handleEmailLogin} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#08243D]">
                    Registered Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#003B8F] focus:outline-none"
                    placeholder="partner@example.com"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-[#08243D]">Password</label>
                    <button
                      type="button"
                      onClick={() => {
                        setForgotOpen(true);
                        setForgotStep('request');
                        setForgotIdentifier(email);
                        setError('');
                        setInfo('');
                      }}
                      className="text-xs font-bold text-[#003B8F] hover:underline cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative mt-1.5">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl border border-[#D1D5DB] bg-white px-3.5 py-2.5 pr-10 text-sm text-[#0F172A] focus:border-[#003B8F] focus:outline-none"
                      placeholder="Enter password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4B5563] hover:text-[#08243D] cursor-pointer"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFCC00] hover:bg-[#F5A000] px-4 py-3 text-sm font-extrabold text-[#08243D] transition-colors cursor-pointer disabled:opacity-60"
                >
                  <KeyRound className="h-4 w-4" />
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            )}

            <p className="mt-6 text-center text-xs text-[#374151]">
              New partner?{' '}
              <Link
                to={
                  redirectParam
                    ? `/register?redirect=${encodeURIComponent(redirectParam)}`
                    : '/register'
                }
                className="font-bold text-[#003B8F] hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
