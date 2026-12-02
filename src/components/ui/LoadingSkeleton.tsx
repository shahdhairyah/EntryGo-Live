export function LoadingSkeleton({ className = "h-32 w-full" }: { className?: string }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading"
      className={`animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60 ${className}`}
    />
  );
}
