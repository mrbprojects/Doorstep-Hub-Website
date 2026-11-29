export default function Loading() {
  return (
    <div className="min-h-screen bg-gray-50/30 pt-24 pb-20">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-9 w-20 bg-gray-200 rounded-full animate-pulse mb-6" />

        {/* Corporate Hero Skeleton */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 min-h-[230px] bg-slate-200 animate-pulse" />
            <div className="lg:col-span-7 p-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-slate-200 animate-pulse shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-48 bg-slate-200 rounded animate-pulse" />
                  <div className="h-6 w-3/4 bg-slate-200 rounded animate-pulse" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 pt-4 border-t border-slate-100">
                <div className="sm:col-span-7 space-y-2.5">
                  <div className="h-4 w-5/6 bg-slate-200 rounded animate-pulse" />
                  <div className="h-4 w-2/3 bg-slate-200 rounded animate-pulse" />
                </div>
                <div className="sm:col-span-5 h-24 bg-slate-100 rounded-xl animate-pulse" />
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <div className="flex gap-2.5">
                  <div className="h-10 w-32 bg-slate-200 rounded-xl animate-pulse" />
                  <div className="h-10 w-32 bg-slate-200 rounded-xl animate-pulse" />
                </div>
                <div className="h-10 w-36 bg-emerald-200/70 rounded-xl animate-pulse" />
              </div>
            </div>
          </div>
        </div>

        {/* Services + Booking Summary Skeleton */}
        <div className="grid lg:grid-cols-[1fr_360px] gap-8">
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-28 rounded-2xl bg-slate-100 animate-pulse" />
            ))}
          </div>
          <div className="space-y-4">
            <div className="h-48 rounded-2xl bg-slate-100 animate-pulse" />
            <div className="h-12 rounded-2xl bg-slate-200 animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}
