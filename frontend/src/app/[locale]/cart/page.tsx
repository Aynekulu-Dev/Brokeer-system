'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { api, Product } from '@/lib/api';
import { useCart } from '@/lib/cart';
import { useRequireAuth } from '@/lib/use-require-auth';

export default function CartPage() {
  const { user, loading: authLoading } = useRequireAuth('CUSTOMER');
  const [products, setProducts] = useState<Product[]>([]);
  const { lines, setQuantity, total, clear } = useCart(products);
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const t = useTranslations('cart');
  const tCommon = useTranslations('common');

  useEffect(() => {
    if (!user) return;
    api.listProducts().then(setProducts);
  }, [user]);

  async function submitOrder() {
    setError('');
    if (lines.length === 0) {
      setError(t('errorEmpty'));
      return;
    }
    if (!file) {
      setError(t('errorNoFile'));
      return;
    }
    setSubmitting(true);
    try {
      const { url } = await api.uploadReceipt(file);
      const order = await api.createOrder({
        items: lines.map((l) => ({ productId: l.product.id, quantity: l.quantity })),
        paymentReceiptUrl: url,
      });
      clear();
      router.push(`/orders/${order.id}`);
    } catch (err: any) {
      setError(err.message || t('errorGeneric'));
    } finally {
      setSubmitting(false);
    }
  }

  if (authLoading || !user) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <span className="font-mono text-xs uppercase tracking-widest text-rust">{t('eyebrow')}</span>
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink mt-1 mb-8">{t('title')}</h1>

      {lines.length === 0 ? (
        <div className="border border-dashed border-line rounded-sm p-10 text-center">
          <p className="text-ink/60 text-sm">{t('empty')}</p>
        </div>
      ) : (
        <div className="border border-line bg-white rounded-sm">
          {lines.map((l) => (
            <div key={l.product.id} className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-4 border-b border-line last:border-0">
              <div>
                <p className="font-body font-medium text-ink">{l.product.name}</p>
                <p className="text-xs text-ink/50 font-mono">
                  {tCommon('etb')} {Number(l.product.price).toLocaleString()} / {l.product.unit}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min={0}
                  max={l.product.stockQuantity}
                  value={l.quantity}
                  onChange={(e) =>
                    setQuantity(l.product.id, Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-16 border border-line rounded-sm px-2 py-1 text-sm text-center"
                />
                <p className="font-mono text-sm w-24 text-right text-ink">
                  {tCommon('etb')} {(Number(l.product.price) * l.quantity).toLocaleString()}
                </p>
                <button
                  onClick={() => setQuantity(l.product.id, 0)}
                  className="text-rust text-xs hover:underline"
                >
                  {t('remove')}
                </button>
              </div>
            </div>
          ))}
          <div className="flex items-center justify-between px-4 sm:px-5 py-4 bg-paper">
            <p className="font-display font-bold text-ink">{t('total')}</p>
            <p className="font-display font-bold text-xl text-navy">{tCommon('etb')} {total.toLocaleString()}</p>
          </div>
        </div>
      )}

      <div className="mt-8 border border-line bg-white rounded-sm p-5">
        <p className="font-body font-medium text-ink mb-1">{t('uploadReceiptTitle')}</p>
        <p className="text-xs text-ink/50 mb-3">{t('uploadReceiptHint')}</p>
        <input
          type="file"
          accept="image/*,application/pdf"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="text-sm"
        />
      </div>

      {error && <p className="text-rust text-sm mt-4">{error}</p>}

      <button
        onClick={submitOrder}
        disabled={submitting}
        className="w-full mt-6 bg-navy text-paper rounded-sm py-3 font-body text-sm hover:bg-navyDeep transition-colors disabled:opacity-50"
      >
        {submitting ? t('submitting') : t('submit')}
      </button>
    </div>
  );
}
