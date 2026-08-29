import type { ReactNode } from 'react';
import { PackageSearch } from 'lucide-react';

interface Props {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-50 text-brand-400">
        {icon ?? <PackageSearch size={36} />}
      </div>
      <h3 className="text-lg font-bold text-stone-800">{title}</h3>
      {description && (
        <p className="mt-2 max-w-sm text-sm text-stone-500 leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
