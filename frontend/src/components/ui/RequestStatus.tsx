import type { RequestStatus } from '@/types';

const statusConfig: Record<RequestStatus, { bg: string; text: string; dot: string }> = {
  Pending: { bg: 'bg-warm-50', text: 'text-warm-600', dot: 'bg-warm-500' },
  Accepted: { bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500' },
  Declined: { bg: 'bg-red-50', text: 'text-red-600', dot: 'bg-red-500' },
  'Pickup Pending': { bg: 'bg-purple-50', text: 'text-purple-700', dot: 'bg-purple-500' },
  Borrowed: { bg: 'bg-indigo-50', text: 'text-indigo-700', dot: 'bg-indigo-500' },
  'Return Pending': { bg: 'bg-orange-50', text: 'text-orange-700', dot: 'bg-orange-500' },
  Completed: { bg: 'bg-brand-50', text: 'text-brand-700', dot: 'bg-brand-500' },
};

export function RequestStatusBadge({ status }: { status: RequestStatus }) {
  const config = statusConfig[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${config.bg} ${config.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {status}
    </span>
  );
}
