// Skeleton loader components
export function SkeletonLine({ width = 'w-full', height = 'h-4' }: { width?: string; height?: string }) {
  return <div className={`skeleton ${width} ${height}`} />;
}

export function SkeletonCard() {
  return (
    <div className="admin-card p-5 animate-pulse space-y-4">
      <div className="flex items-center gap-3">
        <div className="skeleton w-10 h-10 rounded-xl" />
        <div className="flex-1 space-y-2">
          <SkeletonLine width="w-32" height="h-4" />
          <SkeletonLine width="w-20" height="h-3" />
        </div>
      </div>
      <SkeletonLine height="h-3" />
      <SkeletonLine width="w-3/4" height="h-3" />
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="admin-card overflow-hidden">
      <div className="p-4 border-b border-gray-100 flex gap-4">
        <div className="skeleton w-64 h-9 rounded-lg" />
        <div className="skeleton w-36 h-9 rounded-lg ml-auto" />
      </div>
      <table className="data-table">
        <thead>
          <tr>
            {Array.from({ length: cols }).map((_, i) => (
              <th key={i}><div className="skeleton h-3 w-20 rounded" /></th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, r) => (
            <tr key={r}>
              {Array.from({ length: cols }).map((_, c) => (
                <td key={c}><div className="skeleton h-4 rounded" style={{ width: `${50 + Math.random() * 50}%` }} /></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SkeletonKPI() {
  return (
    <div className="kpi-card animate-pulse">
      <div className="flex items-center justify-between">
        <div className="skeleton w-8 h-8 rounded-xl" />
        <div className="skeleton w-16 h-4 rounded" />
      </div>
      <div className="skeleton w-12 h-8 rounded" />
      <div className="skeleton w-28 h-3 rounded" />
    </div>
  );
}

interface EmptyStateProps {
  title?: string;
  message?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export function EmptyState({ title = 'No data found', message = 'Try adjusting your search or filters.', icon, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-4">
      {icon ? (
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-gray-400">{icon}</div>
      ) : (
        <div className="text-5xl mb-4">📭</div>
      )}
      <h3 className="font-heading font-semibold text-gray-900 text-lg mb-1">{title}</h3>
      <p className="text-gray-500 text-sm max-w-xs mb-5">{message}</p>
      {action}
    </div>
  );
}
