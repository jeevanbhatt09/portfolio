export function LoadingSpinner({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex min-h-[45vh] flex-col items-center justify-center gap-3 px-6 py-16">
      <div
        className="h-8 w-8 animate-spin rounded-full border-2 border-hairline border-t-[#FFC928]"
        role="status"
        aria-label={label}
      />
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}

export function CardSkeletonGrid({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse overflow-hidden rounded-2xl border border-hairline bg-card"
        >
          <div className="aspect-[4/3] w-full bg-surface" />
          <div className="space-y-3 p-6">
            <div className="h-3 w-24 rounded bg-surface" />
            <div className="h-6 w-3/4 rounded bg-surface" />
            <div className="h-4 w-full rounded bg-surface" />
            <div className="h-4 w-2/3 rounded bg-surface" />
          </div>
        </div>
      ))}
    </div>
  );
}
