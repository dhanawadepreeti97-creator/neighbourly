interface Props {
  count?: number;
  type?: 'card' | 'detail' | 'list';
}

export function LoadingState({ count = 8, type = 'card' }: Props) {
  if (type === 'detail') {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 animate-pulse">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="skeleton aspect-[4/3] rounded-2xl" />
          <div className="space-y-4">
            <div className="skeleton h-8 w-3/4 rounded-xl" />
            <div className="skeleton h-4 w-1/2 rounded-lg" />
            <div className="skeleton h-24 rounded-xl" />
            <div className="skeleton h-12 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (type === 'list') {
    return (
      <div className="space-y-3 animate-pulse">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 rounded-2xl border border-stone-100 p-4">
            <div className="skeleton h-14 w-14 rounded-xl flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-4 w-2/3 rounded-lg" />
              <div className="skeleton h-3 w-1/2 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 animate-pulse">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl border border-stone-100">
          <div className="skeleton aspect-[4/3]" />
          <div className="space-y-3 p-4">
            <div className="skeleton h-4 w-3/4 rounded-lg" />
            <div className="skeleton h-3 w-full rounded-lg" />
            <div className="skeleton h-3 w-1/2 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}
