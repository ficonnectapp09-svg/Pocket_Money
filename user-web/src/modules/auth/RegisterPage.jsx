import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/common/Button';

function getSafeRedirect(raw) {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return '/projects';
  if (raw.startsWith('/login') || raw.startsWith('/register')) return '/projects';
  return raw;
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectParam = searchParams.get('redirect');
  const refParam = (searchParams.get('ref') || '').trim().toUpperCase();
  const safeRedirect = getSafeRedirect(redirectParam);
  const { setSession } = useAuth();
  const [step, setStep] = useState('REGISTER');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [referralCode, setReferralCode] = useState(refParam);
  const [teamInfo, setTeamInfo] = useState(null);
  const [teamConsent, setTeamConsent] = useState(false);
  const [otp, setOtp] = useState('');
  const [mockOtp, setMockOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!refParam) return;
    authService
      .validateReferralCode(refParam)
      .then((info) => setTeamInfo(info))
      .catch(() => setError('The referral link code is invalid or inactive.'));
  }, [refParam]);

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
    if (referralCode.trim() && !teamConsent) {
      return setError('Please acknowledge the team referral relationship to proceed');
    }
    setLoading(true);
    try {
      const res = await authService.sendRegisterOtp({
        fullName: fullName.trim(),
        mobile: mobile.trim(),
        ...(referralCode.trim() ? { referralCode: referralCode.trim(), teamConsentAccepted: teamConsent } : {}),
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
      navigate(safeRedirect, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#949494] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#F5F5F5] p-8 shadow-2xl">
        <div className="rounded-2xl bg-[#062B50] px-4 py-3.5 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src="/forge-logo.jpg" alt="Forge India Connect" className="h-9 w-9 rounded-full object-cover ring-1 ring-white/25 shrink-0" />
            <div>
              <p className="text-xs font-extrabold tracking-wide text-white leading-tight">FORGE INDIA</p>
              <p className="text-[10px] font-bold tracking-widest text-[#FFC900] leading-tight">CONNECT</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#F5F5F5]/10 px-2.5 py-1 text-[11px] font-bold text-[#FFC900]">
            <Sparkles className="h-3 w-3" /> Onboarding
          </span>
        </div>

        <h1 className="text-2xl font-extrabold text-[#111827]">
          {step === 'REGISTER' ? 'Join Pocket Money' : 'Verify Mobile OTP'}
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          {step === 'REGISTER'
            ? 'Register quickly with your name and mobile number'
            : `Enter the 6-digit OTP sent to ${mobile}`}
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        {step === 'REGISTER' ? (
          <form onSubmit={handleSendOtp} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#111827]">Full Name *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#BDBDBD] bg-[#A6A6A6]/25 px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#047857] focus:bg-[#F5F5F5] focus:outline-none"
                placeholder="Enter your full name"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#111827]">Mobile Number *</label>
              <input
                type="tel"
                required
                maxLength={10}
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#BDBDBD] bg-[#A6A6A6]/25 px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#047857] focus:bg-[#F5F5F5] focus:outline-none"
                placeholder="10-digit mobile number"
              />
            </div>

            {teamInfo && (
              <div className="rounded-xl border border-[#003B8F]/30 bg-[#E0EFFF] p-3.5 space-y-2 text-xs text-[#071B45]">
                <p className="font-extrabold">
                  Invited by Team Owner: {teamInfo.teamOwnerName} ({teamInfo.referralCode})
                </p>
                <p className="text-[#111827]">
                  Default Team Reward Share:{' '}
                  <strong>
                    {teamInfo.defaultSharing?.sharingType === 'FIXED'
                      ? `₹${teamInfo.defaultSharing.value} per approved lead`
                      : `${teamInfo.defaultSharing?.value ?? 50}% of approved project reward`}
                  </strong>
                  . Approved rewards are credited to the Team Owner wallet and distributed per this arrangement.
                </p>
                <label className="flex items-start gap-2 cursor-pointer font-semibold">
                  <input
                    type="checkbox"
                    checked={teamConsent}
                    onChange={(e) => setTeamConsent(e.target.checked)}
                    className="mt-0.5 h-4 w-4"
                  />
                  <span>I acknowledge joining {teamInfo.teamOwnerName}&apos;s team under this reward-sharing arrangement.</span>
                </label>
              </div>
            )}
            <Button type="submit" disabled={loading} className="w-full" size="lg">
              {loading ? 'Sending OTP...' : 'Send OTP'}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
            {mockOtp && (
              <div className="rounded-xl border border-emerald-200 bg-[#ECFDF5] px-4 py-2.5 text-center text-sm font-bold text-[#064E3B]">
                Verification OTP: {mockOtp}
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-[#111827]">6-Digit OTP *</label>
              <input
                type="text"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#BDBDBD] bg-[#A6A6A6]/25 px-3.5 py-2.5 text-sm text-center tracking-widest font-bold text-[#111827] focus:border-[#047857] focus:bg-[#F5F5F5] focus:outline-none"
                placeholder="••••••"
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full" size="lg">
              {loading ? 'Verifying...' : 'Verify & Create Account'}
            </Button>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="secondary"
                className="flex-1"
                disabled={cooldown > 0 || loading}
                onClick={handleSendOtp}
              >
                {cooldown > 0 ? `Resend (${cooldown}s)` : 'Resend OTP'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                className="flex-1"
                onClick={() => {
                  setStep('REGISTER');
                  setOtp('');
                }}
              >
                Change Number
              </Button>
            </div>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-[#64748B]">
          Already have an account?{' '}
          <Link
            to={redirectParam ? `/login?redirect=${encodeURIComponent(redirectParam)}` : '/login'}
            className="font-bold text-[#145A91] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
