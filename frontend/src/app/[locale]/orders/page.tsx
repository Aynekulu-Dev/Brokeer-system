'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { api, Order } from '@/lib/api';
import { useRequireAuth } from '@/lib/use-require-auth';
import { StatusStamp } from '@/components/StatusStamp';

export default function OrdersPage() {
  const { user, loading: authLoading } = useRequireAuth('CUSTOMER');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const t = useTranslations('orders');
  const tCommon = useTranslations('common');

  useEffect(() => {
    if (!user) return;
    api.listOrders().then(setOrders).finally(() => setLoading(false));
  }, [user]);

  if (authLoading || !user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <span className="font-mono text-xs uppercase tracking-widest text-rust">{t('eyebrow')}</span>
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink mt-1 mb-8">{t('title')}</h1>

      {loading && <p className="font-mono text-sm text-ink/50">{t('loading')}</p>}
      {!loading && orders.length === 0 && (
        <p className="text-ink/60 text-sm">{t('empty')}</p>
      )}

      <div className="space-y-3">
        {orders.map((o) => (
          <Link
            key={o.id}
            href={`/orders/${o.id}`}
            className="flex flex-wrap items-center justify-between gap-3 border border-line bg-white rounded-sm px-4 sm:px-5 py-4 hover:border-amber transition-colors"
          >
            <div>
              <p className="font-mono text-xs text-ink/40">
                {new Date(o.createdAt).toLocaleString()}
              </p>
              <p className="font-body font-medium text-ink mt-0.5">
                {o.items.length === 1 ? t('itemCount', { count: o.items.length }) : t('itemCountPlural', { count: o.items.length })} · {tCommon('etb')}{' '}
                {Number(o.totalAmount).toLocaleString()}
              </p>
            </div>
            <StatusStamp status={o.status} />
          </Link>
        ))}
      </div>
    </div>
  );
}
