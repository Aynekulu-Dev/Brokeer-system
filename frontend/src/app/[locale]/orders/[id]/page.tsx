'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { api, Order } from '@/lib/api';
import { useRequireAuth } from '@/lib/use-require-auth';
import { StatusStamp } from '@/components/StatusStamp';

export default function OrderDetailPage() {
  const { user, loading: authLoading } = useRequireAuth('CUSTOMER');
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const t = useTranslations('orderDetail');
  const tCommon = useTranslations('common');

  useEffect(() => {
    if (!user) return;
    api.getOrder(id).then(setOrder).catch((e) => setError(e.message));
  }, [user, id]);

  if (authLoading || !user) return null;
  if (error) return <p className="max-w-3xl mx-auto px-4 sm:px-6 py-10 text-rust text-sm">{error}</p>;
  if (!order) return <p className="max-w-3xl mx-auto px-4 sm:px-6 py-10 font-mono text-sm text-ink/50">{t('loading')}</p>;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="flex items-center justify-between mb-1">
        <span className="font-mono text-xs uppercase tracking-widest text-rust">{t('eyebrow')}</span>
        <StatusStamp status={order.status} />
      </div>
      <h1 className="font-display text-2xl font-bold text-ink mb-1">
        {tCommon('etb')} {Number(order.totalAmount).toLocaleString()}
      </h1>
      <p className="text-xs text-ink/40 font-mono mb-8">
        {t('placed', { date: new Date(order.createdAt).toLocaleString(), id: order.id.slice(0, 8) })}
      </p>

      {order.status === 'REJECTED' && order.rejectionReason && (
        <div className="border border-rust bg-rust/5 rounded-sm p-4 mb-6">
          <p className="text-sm text-rust font-medium">{t('rejectedTitle')}</p>
          <p className="text-sm text-ink/70 mt-1">{order.rejectionReason}</p>
        </div>
      )}

      <div className="border border-line bg-white rounded-sm mb-6">
        {order.items.map((item) => (
          <div key={item.id} className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-line last:border-0">
            <div>
              <p className="font-body text-ink">{item.product.name}</p>
              <p className="text-xs text-ink/40 font-mono">
                {item.quantity} × {tCommon('etb')} {Number(item.unitPrice).toLocaleString()}
              </p>
            </div>
            <p className="font-mono text-sm text-ink">
              {tCommon('etb')} {(item.quantity * Number(item.unitPrice)).toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      <div className="border border-line bg-white rounded-sm p-5 mb-6">
        <p className="font-body font-medium text-ink mb-2">{t('receiptTitle')}</p>
        <a
          href={order.paymentReceiptUrl}
          target="_blank"
          rel="noreferrer"
          className="text-sm text-rust hover:underline"
        >
          {t('viewReceipt')}
        </a>
      </div>

      {order.delivery ? (
        <div className="border border-sage bg-sage/5 rounded-sm p-5">
          <p className="font-body font-medium text-sage mb-3">{t('dispatchedTitle')}</p>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-xs text-ink/40 font-mono uppercase">{t('vehiclePlate')}</dt>
              <dd className="text-ink">{order.delivery.vehiclePlateNumber}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink/40 font-mono uppercase">{t('driver')}</dt>
              <dd className="text-ink">{order.delivery.driverName}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink/40 font-mono uppercase">{t('driverPhone')}</dt>
              <dd className="text-ink">{order.delivery.driverPhone}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink/40 font-mono uppercase">{t('dispatchedAt')}</dt>
              <dd className="text-ink">{new Date(order.delivery.dispatchedAt).toLocaleString()}</dd>
            </div>
          </dl>
        </div>
      ) : (
        order.status === 'APPROVED' && (
          <p className="text-sm text-ink/50">{t('awaitingDispatch')}</p>
        )
      )}
    </div>
  );
}
