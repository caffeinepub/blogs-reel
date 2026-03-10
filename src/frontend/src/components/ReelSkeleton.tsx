export function ReelSkeleton() {
  return (
    <div className="reel-item relative w-full overflow-hidden bg-[oklch(0.06_0.005_260)]">
      {/* Video area skeleton */}
      <div className="absolute inset-0 skeleton-shimmer" />

      {/* Bottom panel skeleton */}
      <div className="absolute bottom-0 left-0 right-0 px-4 pb-6 pt-8 pr-20 z-10">
        {/* Author */}
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-full skeleton-shimmer" />
          <div className="h-3 w-24 rounded skeleton-shimmer" />
        </div>
        {/* Title */}
        <div className="h-5 w-3/4 rounded mb-2 skeleton-shimmer" />
        <div className="h-5 w-1/2 rounded mb-3 skeleton-shimmer" />
        {/* Description */}
        <div className="h-3 w-full rounded mb-1.5 skeleton-shimmer" />
        <div className="h-3 w-5/6 rounded mb-4 skeleton-shimmer" />
        {/* Tags */}
        <div className="flex gap-2">
          <div className="h-5 w-16 rounded-full skeleton-shimmer" />
          <div className="h-5 w-14 rounded-full skeleton-shimmer" />
          <div className="h-5 w-18 rounded-full skeleton-shimmer" />
        </div>
      </div>

      {/* Right action column skeleton */}
      <div className="absolute right-3 bottom-32 z-10 flex flex-col items-center gap-5">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <div className="w-11 h-11 rounded-full skeleton-shimmer" />
            <div className="h-2.5 w-8 rounded skeleton-shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
}
