export default function DashboardLoading() {
  return (
    <div className="space-y-8 animate-pulse">
      {/* Header Skeleton */}
      <div className="space-y-2">
        <div className="h-9 w-64 bg-white/5 rounded-xl" />
        <div className="h-5 w-96 bg-white/5 rounded-lg" />
      </div>

      {/* Stats Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="p-6 rounded-3xl border border-white/5 bg-white/5 shadow-sm h-28 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white/5" />
            <div className="space-y-2 flex-1">
              <div className="h-4 w-24 bg-white/5 rounded" />
              <div className="h-7 w-36 bg-white/5 rounded-lg" />
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Area Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Card 1 Skeleton */}
        <div className="p-6 rounded-3xl border border-white/5 bg-white/5 h-[400px] flex flex-col justify-between">
          <div className="flex justify-between items-center mb-6">
            <div className="h-6 w-40 bg-white/5 rounded" />
            <div className="h-4 w-20 bg-white/5 rounded" />
          </div>
          <div className="space-y-4 flex-1">
            {[1, 2, 3, 4].map((j) => (
              <div key={j} className="flex justify-between items-center py-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/5" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-32 bg-white/5 rounded" />
                    <div className="h-3 w-20 bg-white/5 rounded" />
                  </div>
                </div>
                <div className="h-5 w-24 bg-white/5 rounded" />
              </div>
            ))}
          </div>
        </div>

        {/* Card 2 Skeleton */}
        <div className="p-6 rounded-3xl border border-white/5 bg-white/5 h-[400px] flex flex-col">
          <div className="h-6 w-48 bg-white/5 rounded mb-8" />
          <div className="flex-1 flex items-center justify-center">
            <div className="w-48 h-48 rounded-full border-[12px] border-white/5 flex items-center justify-center">
              <div className="w-32 h-32 rounded-full border-[12px] border-white/5" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
