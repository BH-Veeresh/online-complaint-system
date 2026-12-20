export function SkeletonBox({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`skeleton-shimmer rounded-lg ${className}`}
    />
  );
}

export function TableRowsSkeleton({ rows = 5, columns = 6 }) {
  return (
    <div className="p-6 space-y-4" aria-busy="true" aria-label="Loading table data">
      <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {Array.from({ length: columns }).map((_, idx) => (
          <SkeletonBox key={`head-${idx}`} className="h-3.5 w-3/4" />
        ))}
      </div>
      <div className="divide-y divide-slate-100 border-t border-slate-200 pt-2 space-y-3">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div
            key={`row-${rIdx}`}
            className="grid gap-4 pt-3 items-center"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: columns }).map((_, cIdx) => (
              <SkeletonBox
                key={`cell-${rIdx}-${cIdx}`}
                className={`h-4 ${cIdx === 1 ? 'w-11/12' : 'w-4/5'}`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardSkeleton({ statCards = 5 }) {
  const gridClass =
    statCards === 3
      ? 'grid-cols-1 sm:grid-cols-3'
      : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-5';

  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className={`grid gap-4 ${gridClass}`}>
        {Array.from({ length: statCards }).map((_, idx) => (
          <div key={idx} className="gov-card p-5 flex items-center justify-between">
            <div className="space-y-2.5 flex-1">
              <SkeletonBox className="h-3.5 w-28" />
              <SkeletonBox className="h-8 w-14" />
            </div>
            <SkeletonBox className="h-11 w-11 rounded-xl shrink-0" />
          </div>
        ))}
      </div>

      <div className="gov-card overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="space-y-2">
            <SkeletonBox className="h-4 w-48" />
            <SkeletonBox className="h-3 w-64" />
          </div>
          <SkeletonBox className="h-4 w-20" />
        </div>
        <TableRowsSkeleton rows={4} columns={6} />
      </div>
    </div>
  );
}

export function ComplaintDetailSkeleton() {
  return (
    <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12" aria-busy="true" aria-label="Loading complaint details">
      <div className="xl:col-span-7 space-y-6">
        <div className="gov-card p-6 space-y-4">
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="space-y-2.5 flex-1">
              <div className="flex gap-2">
                <SkeletonBox className="h-5 w-28" />
                <SkeletonBox className="h-5 w-44" />
              </div>
              <SkeletonBox className="h-6 w-3/4" />
              <SkeletonBox className="h-3.5 w-1/2" />
            </div>
            <SkeletonBox className="h-6 w-24 rounded-full" />
          </div>
          <div className="space-y-2">
            <SkeletonBox className="h-3 w-24" />
            <SkeletonBox className="h-4 w-full" />
            <SkeletonBox className="h-4 w-11/12" />
            <SkeletonBox className="h-4 w-2/3" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-200 pt-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-1.5">
                <SkeletonBox className="h-3 w-24" />
                <SkeletonBox className="h-4 w-40" />
              </div>
            ))}
          </div>
        </div>
        <div className="gov-card p-6 space-y-3">
          <SkeletonBox className="h-5 w-48" />
          <SkeletonBox className="h-48 w-full rounded-xl" />
        </div>
      </div>

      <div className="xl:col-span-5 space-y-6">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="gov-card p-6 space-y-4">
            <SkeletonBox className="h-5 w-52" />
            <SkeletonBox className="h-3 w-3/4" />
            <SkeletonBox className="h-20 w-full" />
            <SkeletonBox className="h-10 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function TrackResultSkeleton() {
  return (
    <div className="mt-8 space-y-6" aria-busy="true" aria-label="Searching complaint">
      <div className="gov-card p-6 space-y-4">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="space-y-2 flex-1">
            <SkeletonBox className="h-5 w-32" />
            <SkeletonBox className="h-6 w-2/3" />
            <SkeletonBox className="h-3.5 w-40" />
          </div>
          <SkeletonBox className="h-6 w-24 rounded-full" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-1.5">
              <SkeletonBox className="h-3 w-24" />
              <SkeletonBox className="h-4 w-44" />
            </div>
          ))}
        </div>
      </div>
      <div className="gov-card p-6 space-y-4">
        <SkeletonBox className="h-5 w-52" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex gap-3 items-start">
            <SkeletonBox className="h-5 w-5 rounded-full shrink-0" />
            <div className="space-y-1.5 flex-1">
              <SkeletonBox className="h-4 w-28" />
              <SkeletonBox className="h-3.5 w-3/4" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RankingWidgetSkeleton({ rows = 5 }) {
  return (
    <div className="divide-y divide-slate-200" aria-busy="true" aria-label="Loading office rankings">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3.5 flex-1">
            <SkeletonBox className="h-9 w-9 rounded-full shrink-0" />
            <div className="space-y-2 flex-1">
              <div className="flex gap-2">
                <SkeletonBox className="h-4 w-44" />
                <SkeletonBox className="h-4 w-20" />
              </div>
              <SkeletonBox className="h-3 w-64" />
            </div>
          </div>
          <div className="sm:w-64 space-y-2 shrink-0">
            <div className="flex justify-between">
              <SkeletonBox className="h-3 w-20" />
              <SkeletonBox className="h-4 w-24 rounded-full" />
            </div>
            <SkeletonBox className="h-2 w-full rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function RankingsPageSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading Gram Panchayat rankings">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="gov-card p-6 space-y-4">
            <div className="flex justify-between">
              <SkeletonBox className="h-6 w-20 rounded-full" />
              <SkeletonBox className="h-5 w-24" />
            </div>
            <div className="space-y-2">
              <SkeletonBox className="h-5 w-3/4" />
              <SkeletonBox className="h-3 w-1/2" />
            </div>
            <div className="flex justify-between items-baseline pt-2">
              <SkeletonBox className="h-8 w-20" />
              <SkeletonBox className="h-4 w-24" />
            </div>
            <SkeletonBox className="h-2.5 w-full rounded-full" />
          </div>
        ))}
      </div>
      <div className="gov-card overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-4 flex justify-between items-center">
          <SkeletonBox className="h-5 w-52" />
          <SkeletonBox className="h-9 w-64" />
        </div>
        <TableRowsSkeleton rows={5} columns={7} />
      </div>
    </div>
  );
}

export function ReportsSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Generating complaint report">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="gov-card p-5 space-y-3">
            <SkeletonBox className="h-3.5 w-32" />
            <SkeletonBox className="h-8 w-20" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="gov-card p-6 space-y-4">
          <SkeletonBox className="h-5 w-48" />
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="space-y-1.5">
              <div className="flex justify-between">
                <SkeletonBox className="h-3.5 w-36" />
                <SkeletonBox className="h-3.5 w-14" />
              </div>
              <SkeletonBox className="h-2.5 w-full rounded-full" />
            </div>
          ))}
        </div>
        <div className="gov-card p-6 space-y-4">
          <SkeletonBox className="h-5 w-48" />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-lg border border-slate-200 p-3.5 space-y-2">
                <SkeletonBox className="h-3 w-16" />
                <SkeletonBox className="h-6 w-10" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function TwoColumnCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2" aria-busy="true" aria-label="Loading records">
      {Array.from({ length: 2 }).map((_, col) => (
        <div key={col} className="gov-card p-6 space-y-4">
          <SkeletonBox className="h-5 w-48" />
          {Array.from({ length: 4 }).map((_, row) => (
            <div key={row} className="rounded-lg border border-slate-200 p-4 space-y-2">
              <SkeletonBox className="h-4 w-56" />
              <SkeletonBox className="h-3 w-full" />
              <SkeletonBox className="h-3 w-40" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
