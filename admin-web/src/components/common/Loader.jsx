export default function Loader({ label = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center py-12 text-slate-500 text-sm">
      <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent mr-3" />
      {label}
    </div>
  );
}
