import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { userService } from '../../services/userService';

export default function CategoriesPage() {
  const { data: categories = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['user-categories'],
    queryFn: userService.getCategories,
  });

  if (isLoading) return <div className="py-12 text-center text-sm text-slate-500">Loading categories...</div>;
  if (isError) return <div className="p-6 text-rose-700">Failed to load categories. <button onClick={refetch} className="underline">Retry</button></div>;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Categories</h1>
        <p className="text-sm text-slate-500">Explore referral categories and active projects</p>
      </div>

      {!categories.length ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No active categories available.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/projects?categoryId=${cat._id}`}
              className="rounded-xl border border-slate-200 bg-white p-5 hover:border-emerald-400 transition-colors"
            >
              <h2 className="text-base font-semibold text-slate-900">{cat.name}</h2>
              {cat.description && <p className="mt-1 text-xs text-slate-500">{cat.description}</p>}
              <p className="mt-3 text-xs font-medium text-emerald-600">Browse Projects →</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
