import { useAuth } from '../../context/AuthContext';

export default function ProfilePage() {
  const { user } = useAuth();
  return (
    <div className="max-w-lg rounded-xl border border-slate-200 bg-white p-6 space-y-3">
      <h1 className="text-xl font-bold text-slate-900">Manager Profile</h1>
      <p className="text-sm text-slate-600"><span className="font-medium">Name:</span> {user?.fullName}</p>
      <p className="text-sm text-slate-600"><span className="font-medium">Email:</span> {user?.email}</p>
      <p className="text-sm text-slate-600"><span className="font-medium">Mobile:</span> {user?.mobile}</p>
      <p className="text-sm text-slate-600"><span className="font-medium">Role:</span> {user?.role} (Single Common Manager)</p>
    </div>
  );
}
