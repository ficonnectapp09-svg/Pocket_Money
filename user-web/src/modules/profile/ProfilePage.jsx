import { useQuery } from '@tanstack/react-query';
import { userService } from '../../services/userService';

export default function ProfilePage() {
  const { data: profile, isLoading } = useQuery({
    queryKey: ['user-profile'],
    queryFn: userService.getProfile,
  });

  if (isLoading) return <div className="py-12 text-center text-sm text-slate-500">Loading profile...</div>;

  return (
    <div className="max-w-lg rounded-xl border border-slate-200 bg-white p-6 space-y-3">
      <h1 className="text-xl font-bold text-slate-900">My Profile</h1>
      <p className="text-sm text-slate-600"><span className="font-medium">User ID:</span> {profile?.userId}</p>
      <p className="text-sm text-slate-600"><span className="font-medium">Name:</span> {profile?.fullName}</p>
      <p className="text-sm text-slate-600"><span className="font-medium">Mobile:</span> {profile?.mobile}</p>
      <p className="text-sm text-slate-600"><span className="font-medium">Email:</span> {profile?.email}</p>
      <p className="text-sm text-slate-600"><span className="font-medium">Location:</span> {profile?.city}, {profile?.district}, {profile?.state} - {profile?.pincode}</p>
      <p className="text-sm text-slate-600"><span className="font-medium">My Referral Code:</span> {profile?.ownReferralCode}</p>
    </div>
  );
}
