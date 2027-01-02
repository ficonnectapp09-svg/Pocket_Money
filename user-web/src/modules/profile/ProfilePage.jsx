import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { userService } from '../../services/userService';

export default function ProfilePage() {
  const { data: profile, isLoading } = useQuery({
    queryKey: ['user-profile'],
    queryFn: userService.getProfile,
  });

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const changePasswordMutation = useMutation({
    mutationFn: userService.changePassword,
    onSuccess: () => {
      setPasswordError('');
      setPasswordMessage('Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    },
    onError: (err) => {
      setPasswordMessage('');
      setPasswordError(err?.response?.data?.message || 'Failed to update password.');
    },
  });

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordMessage('');
    if (!currentPassword || !newPassword) {
      setPasswordError('Please fill in both current and new password.');
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }
    changePasswordMutation.mutate({ currentPassword, newPassword });
  };

  if (isLoading) return <div className="py-12 text-center text-sm text-slate-500">Loading profile...</div>;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-[#062B50] to-[#0B3B6E] p-6 text-white flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#FFC900] text-lg font-extrabold text-[#062B50]">
          {(profile?.fullName || 'PM').slice(0, 2).toUpperCase()}
        </div>
        <div>
          <h1 className="text-xl font-extrabold">{profile?.fullName || 'Partner'}</h1>
          <p className="text-xs text-slate-200 mt-0.5">
            ID: {profile?.userId} • Referral Code: {profile?.ownReferralCode}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#D1D5DB] bg-[#F8F9FA] p-6 space-y-3">
          <h2 className="text-lg font-bold text-[#0F172A]">Personal Details</h2>
          <p className="text-sm text-[#374151]"><span className="font-semibold text-[#0F172A]">User ID:</span> {profile?.userId}</p>
          <p className="text-sm text-[#374151]"><span className="font-semibold text-[#0F172A]">Name:</span> {profile?.fullName}</p>
          <p className="text-sm text-[#374151]"><span className="font-semibold text-[#0F172A]">Mobile:</span> {profile?.mobile}</p>
          <p className="text-sm text-[#374151]"><span className="font-semibold text-[#0F172A]">Email:</span> {profile?.email}</p>
          <p className="text-sm text-[#374151]"><span className="font-semibold text-[#0F172A]">Location:</span> {profile?.city}, {profile?.district}, {profile?.state} - {profile?.pincode}</p>
          <p className="text-sm text-[#374151]"><span className="font-semibold text-[#0F172A]">My Referral Code:</span> {profile?.ownReferralCode}</p>
        </div>

        <form id="security" onSubmit={handlePasswordSubmit} className="rounded-2xl border border-[#D1D5DB] bg-[#F8F9FA] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-[#062B50]" />
            <h2 className="text-lg font-bold text-[#0F172A]">Security &amp; Change Password</h2>
          </div>

        {passwordError && (
          <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{passwordError}</div>
        )}
        {passwordMessage && (
          <div className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{passwordMessage}</div>
        )}

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Current Password
          </label>
          <div className="relative">
            <input
              type={showCurrent ? 'text' : 'password'}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 pr-10 text-sm text-slate-900 focus:border-[#145A91] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowCurrent((v) => !v)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
              aria-label="Toggle current password visibility"
            >
              {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            New Password
          </label>
          <div className="relative">
            <input
              type={showNew ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 pr-10 text-sm text-slate-900 focus:border-[#145A91] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowNew((v) => !v)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
              aria-label="Toggle new password visibility"
            >
              {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Confirm New Password
          </label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter new password"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#145A91] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={changePasswordMutation.isPending}
          className="rounded-full bg-[#062B50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#031D36] disabled:opacity-60 transition cursor-pointer"
        >
          {changePasswordMutation.isPending ? 'Updating...' : 'Update Password'}
        </button>
      </form>
      </div>
    </div>
  );
}
