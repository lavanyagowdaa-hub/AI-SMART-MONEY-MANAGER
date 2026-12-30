export function SkeletonBlock({ className = '' }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-slate-200/80 dark:bg-white/[0.06] ${className}`}
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="fintech-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <SkeletonBlock className="h-4 w-28" />
              <SkeletonBlock className="h-10 w-10 rounded-xl" />
            </div>
            <SkeletonBlock className="h-8 w-32" />
            <SkeletonBlock className="h-3.5 w-24" />
          </div>
        ))}
      </div>
      <div className="fintech-card p-5 space-y-3">
        <SkeletonBlock className="h-5 w-48" />
        <SkeletonBlock className="h-3.5 w-full rounded-full" />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="fintech-card p-6 lg:col-span-5">
          <SkeletonBlock className="mb-4 h-5 w-40" />
          <SkeletonBlock className="mx-auto h-60 w-60 rounded-full" />
        </div>
        <div className="fintech-card p-6 lg:col-span-7">
          <SkeletonBlock className="mb-4 h-5 w-48" />
          <SkeletonBlock className="h-64 w-full" />
        </div>
      </div>
    </div>
  );
}

export function ListSkeleton() {
  return (
    <div className="fintech-card divide-y divide-slate-100 dark:divide-white/[0.05]">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="flex items-center justify-between gap-4 p-4">
          <div className="flex items-center gap-3.5">
            <SkeletonBlock className="h-10 w-10 rounded-xl" />
            <div className="space-y-2">
              <SkeletonBlock className="h-4 w-36" />
              <SkeletonBlock className="h-3 w-24" />
            </div>
          </div>
          <SkeletonBlock className="h-5 w-20" />
        </div>
      ))}
    </div>
  );
}
