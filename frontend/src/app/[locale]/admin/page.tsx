'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { api, Order, OrderStatus } from '@/lib/api';
import { useRequireAuth } from '@/lib/use-require-auth';
import { StatusStamp } from '@/components/StatusStamp';

export default function AdminDashboard() {
  const { user, loading: authLoading } = useRequireAuth('ADMIN');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<OrderStatus | 'ALL'>('PENDING');
  const t = useTranslations('admin.orders');
  const tCommon = useTranslations('common');

  const TABS: { label: string; value: OrderStatus | 'ALL' }[] = [
    { label: t('tabPending'), value: 'PENDING' },
    { label: t('tabApproved'), value: 'APPROVED' },
    { label: t('tabDispatched'), value: 'DISPATCHED' },
    { label: t('tabRejected'), value: 'REJECTED' },
    { label: t('tabAll'), value: 'ALL' },
  ];

  useEffect(() => {
    if (!user) return;
    api.listOrders().then(setOrders).finally(() => setLoading(false));
  }, [user]);

  if (authLoading || !user) return null;

  const filtered = tab === 'ALL' ? orders : orders.filter((o) => o.status === tab);
  const pendingCount = orders.filter((o) => o.status === 'PENDING').length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <span className="font-mono text-xs uppercase tracking-widest text-rust">{t('eyebrow')}</span>
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink mt-1 mb-1">{t('title')}</h1>
      <p className="text-sm text-ink/50 mb-8">
        {pendingCount > 0
          ? pendingCount === 1
            ? t('pendingCount', { count: pendingCount })
            : t('pendingCountPlural', { count: pendingCount })
          : t('caughtUp')}
      </p>

      <div className="flex gap-1 mb-6 border-b border-line overflow-x-auto">
        {TABS.map((tb) => (
          <button
            key={tb.value}
            onClick={() => setTab(tb.value)}
            className={`px-4 py-2 text-sm font-body border-b-2 -mb-px transition-colors whitespace-nowrap ${
              tab === tb.value ? 'border-amber text-ink font-medium' : 'border-transparent text-ink/50 hover:text-ink'
            }`}
          >
            {tb.label}
          </button>
        ))}
      </div>

      {loading && <p className="font-mono text-sm text-ink/50">{t('loading')}</p>}
      {!loading && filtered.length === 0 && (
        <p className="text-sm text-ink/50">{t('empty')}</p>
      )}

      <div className="space-y-3">
        {filtered.map((o) => (
          <Link
            key={o.id}
            href={`/admin/orders/${o.id}`}
            className="flex flex-wrap items-center justify-between gap-3 border border-line bg-white rounded-sm px-4 sm:px-5 py-4 hover:border-amber transition-colors"
          >
            <div>
              <p className="font-body font-medium text-ink">{o.customer.storeName}</p>
              <p className="text-xs text-ink/40 font-mono mt-0.5">
                {o.customer.city} · {new Date(o.createdAt).toLocaleString()} · {o.items.length} {t('items')}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <p className="font-mono text-sm text-ink">{tCommon('etb')} {Number(o.totalAmount).toLocaleString()}</p>
              <StatusStamp status={o.status} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
