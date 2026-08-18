'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { api, Order } from '@/lib/api';
import { useRequireAuth } from '@/lib/use-require-auth';
import { StatusStamp } from '@/components/StatusStamp';

export default function AdminOrderDetailPage() {
  const { user, loading: authLoading } = useRequireAuth('ADMIN');
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [showReject, setShowReject] = useState(false);
  const [dispatch, setDispatch] = useState({ vehiclePlateNumber: '', driverName: '', driverPhone: '' });
  const t = useTranslations('admin.orderDetail');
  const tCommon = useTranslations('common');

  function refresh() {
    return api.getOrder(id).then(setOrder);
  }

  useEffect(() => {
    if (!user) return;
    refresh();
  }, [user, id]);

  async function handleApprove() {
    setBusy(true);
    setError('');
    try {
      await api.approveOrder(id);
      await refresh();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleReject() {
    setBusy(true);
    setError('');
    try {
      await api.rejectOrder(id, rejectReason || undefined);
      await refresh();
      setShowReject(false);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDispatch(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.dispatchOrder(id, dispatch);
      await refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (authLoading || !user) return null;
  if (!order) return <p className="max-w-3xl mx-auto px-4 sm:px-6 py-10 font-mono text-sm text-ink/50">{t('loading')}</p>;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="flex items-center justify-between mb-1">
        <span className="font-mono text-xs uppercase tracking-widest text-rust">{t('eyebrow')}</span>
        <StatusStamp status={order.status} />
      </div>
      <h1 className="font-display text-2xl font-bold text-ink mb-1">{order.customer.storeName}</h1>
      <p className="text-sm text-ink/50 mb-8">
        {order.customer.ownerName} · {order.customer.phoneNumber} · {order.customer.city}
      </p>

      <div className="border border-line bg-white rounded-sm mb-6">
        {order.items.map((item) => (
          <div key={item.id} className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-line last:border-0">
            <p className="font-body text-ink">
              {item.product.name} <span className="text-ink/40">× {item.quantity}</span>
            </p>
            <p className="font-mono text-sm text-ink">
              {tCommon('etb')} {(item.quantity * Number(item.unitPrice)).toLocaleString()}
            </p>
          </div>
        ))}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 bg-paper">
          <p className="font-display font-bold text-ink">{t('total')}</p>
          <p className="font-display font-bold text-navy">{tCommon('etb')} {Number(order.totalAmount).toLocaleString()}</p>
        </div>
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

      {error && <p className="text-rust text-sm mb-4">{error}</p>}

      {order.status === 'PENDING' && (
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <button
            onClick={handleApprove}
            disabled={busy}
            className="flex-1 bg-sage text-white rounded-sm py-2.5 text-sm hover:opacity-90 disabled:opacity-50"
          >
            {t('approve')}
          </button>
          <button
            onClick={() => setShowReject((s) => !s)}
            className="flex-1 border border-rust text-rust rounded-sm py-2.5 text-sm hover:bg-rust/5"
          >
            {t('reject')}
          </button>
        </div>
      )}

      {showReject && (
        <div className="border border-rust/30 bg-rust/5 rounded-sm p-4 mb-8 space-y-3">
          <textarea
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder={t('rejectReasonPlaceholder')}
            className="w-full border border-line rounded-sm px-3 py-2 text-sm"
            rows={2}
          />
          <button
            onClick={handleReject}
            disabled={busy}
            className="bg-rust text-white rounded-sm px-4 py-2 text-sm hover:opacity-90 disabled:opacity-50"
          >
            {t('confirmReject')}
          </button>
        </div>
      )}

      {order.status === 'APPROVED' && (
        <form onSubmit={handleDispatch} className="border border-line bg-white rounded-sm p-5 space-y-3">
          <p className="font-body font-medium text-ink mb-1">{t('dispatchTitle')}</p>
          <input
            required
            value={dispatch.vehiclePlateNumber}
            onChange={(e) => setDispatch((d) => ({ ...d, vehiclePlateNumber: e.target.value }))}
            placeholder={t('vehiclePlaceholder')}
            className="w-full border border-line rounded-sm px-3 py-2 text-sm"
          />
          <input
            required
            value={dispatch.driverName}
            onChange={(e) => setDispatch((d) => ({ ...d, driverName: e.target.value }))}
            placeholder={t('driverNamePlaceholder')}
            className="w-full border border-line rounded-sm px-3 py-2 text-sm"
          />
          <input
            required
            value={dispatch.driverPhone}
            onChange={(e) => setDispatch((d) => ({ ...d, driverPhone: e.target.value }))}
            placeholder={t('driverPhonePlaceholder')}
            className="w-full border border-line rounded-sm px-3 py-2 text-sm"
          />
          <button
            disabled={busy}
            className="w-full bg-navy text-paper rounded-sm py-2.5 text-sm hover:bg-navyDeep disabled:opacity-50"
          >
            {t('markDispatched')}
          </button>
        </form>
      )}

      {order.delivery && (
        <div className="border border-sage bg-sage/5 rounded-sm p-5 mt-6">
          <p className="font-body font-medium text-sage mb-2">{t('dispatchedTitle')}</p>
          <p className="text-sm text-ink">
            {order.delivery.driverName} · {order.delivery.driverPhone} · {order.delivery.vehiclePlateNumber}
          </p>
        </div>
      )}
    </div>
  );
}
