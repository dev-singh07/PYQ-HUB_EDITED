// src/components/ui/Loader.jsx
const Loader = ({ className = 'h-6 w-6' }) => (
  <span
    role="status"
    aria-label="Loading"
    className={`inline-block animate-spin rounded-full border-2 border-[#18181B] border-t-[#FACC15] ${className}`}
  />
);

export const FullPageLoader = ({ label = 'Loading…' }) => (
  <div className="flex min-h-[55vh] flex-col items-center justify-center gap-3 text-stone-500">
    <Loader className="h-8 w-8" />
    <p className="text-sm font-medium">{label}</p>
  </div>
);

export const SkeletonList = ({ count = 4 }) => (
  <div className="space-y-3">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="card p-4 sm:p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-2.5">
            <div className="flex gap-2">
              <div className="skeleton h-5 w-16 rounded-full" />
              <div className="skeleton h-5 w-12 rounded-full" />
            </div>
            <div className="skeleton h-5 w-3/4" />
            <div className="skeleton h-3.5 w-1/2" />
          </div>
          <div className="skeleton h-14 w-12 shrink-0 rounded-xl" />
        </div>
        <div className="mt-4 flex gap-2">
          <div className="skeleton h-10 flex-1 rounded-xl" />
          <div className="skeleton h-10 w-10 rounded-xl" />
          <div className="skeleton h-10 w-10 rounded-xl" />
        </div>
      </div>
    ))}
  </div>
);

export const SkeletonGrid = ({ count = 6 }) => (
  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="card p-4 sm:p-5">
        <div className="skeleton h-5 w-20 rounded-full" />
        <div className="skeleton mt-3 h-4 w-full" />
        <div className="skeleton mt-2 h-4 w-2/3" />
        <div className="mt-5 flex justify-between">
          <div className="skeleton h-3.5 w-14" />
          <div className="skeleton h-3.5 w-20" />
        </div>
      </div>
    ))}
  </div>
);

export const SkeletonDashboard = () => (
  <div className="space-y-5">
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="card p-5">
          <div className="skeleton h-3.5 w-24" />
          <div className="skeleton mt-3 h-8 w-16" />
        </div>
      ))}
    </div>
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="card p-5 space-y-3">
        <div className="skeleton h-4 w-32" />
        <div className="skeleton h-10 w-full" />
        <div className="skeleton h-10 w-full" />
        <div className="skeleton h-10 w-full" />
      </div>
      <div className="card p-5 space-y-3">
        <div className="skeleton h-4 w-32" />
        <div className="skeleton h-10 w-full" />
        <div className="skeleton h-10 w-full" />
        <div className="skeleton h-10 w-full" />
      </div>
    </div>
  </div>
);

export default Loader;
