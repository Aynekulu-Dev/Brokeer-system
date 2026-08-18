'use client';

import { useTranslations } from 'next-intl';
import { OrderStatus } from '@/lib/api';

const styles: Record<OrderStatus, string> = {
  PENDING: 'border-amber text-amberDeep bg-amber/10',
  APPROVED: 'border-sage text-sage bg-sage/10',
  DISPATCHED: 'border-navy text-navy bg-navy/5',
  REJECTED: 'border-rust text-rust bg-rust/10',
};

export function StatusStamp({ status }: { status: OrderStatus }) {
  const t = useTranslations('status');
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-sm border-2 px-2.5 py-1 font-mono text-xs uppercase tracking-widest ${styles[status]}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {t(status)}
    </span>
  );
}
