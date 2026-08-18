'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { api, Product } from '@/lib/api';
import { useCart } from '@/lib/cart';
import { useRequireAuth } from '@/lib/use-require-auth';

export default function CatalogPage() {
  const { user, loading: authLoading } = useRequireAuth('CUSTOMER');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { quantities, setQuantity, count } = useCart(products);
  const t = useTranslations('catalog');
  const tCommon = useTranslations('common');

  useEffect(() => {
    if (!user) return;
    api
      .listProducts()
      .then(setProducts)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [user]);

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category))),
    [products],
  );

  if (authLoading || !user) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-rust">{t('eyebrow')}</span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink mt-1">{t('title')}</h1>
        </div>
        <Link
          href="/cart"
          className="bg-navy text-paper rounded-sm px-4 py-2.5 text-sm font-body hover:bg-navyDeep transition-colors"
        >
          {t('viewCart')} {count > 0 ? `(${count})` : ''}
        </Link>
      </div>

      {loading && <p className="font-mono text-sm text-ink/50">{t('loading')}</p>}
      {error && <p className="text-rust text-sm">{error}</p>}

      {categories.map((cat) => (
        <div key={cat} className="mb-10">
          <h2 className="font-display text-lg font-bold text-ink mb-3 pb-2 border-b border-line">
            {cat}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products
              .filter((p) => p.category === cat)
              .map((p) => (
                <div key={p.id} className="border border-line bg-white rounded-sm p-4 flex flex-col gap-3">
                  <div>
                    <p className="font-body font-medium text-ink">{p.name}</p>
                    <p className="text-xs text-ink/50 font-mono mt-0.5">
                      {p.stockQuantity > 0
                        ? t('inStock', { count: p.stockQuantity, unit: p.unit })
                        : t('outOfStock')}
                    </p>
                  </div>
                  <p className="font-display text-xl font-bold text-navy">
                    {tCommon('etb')} {Number(p.price).toLocaleString()}
                    <span className="text-xs font-body text-ink/40"> {t('perUnit', { unit: p.unit })}</span>
                  </p>
                  <div className="flex items-center gap-2 mt-auto">
                    <input
                      type="number"
                      min={0}
                      max={p.stockQuantity}
                      value={quantities[p.id] || ''}
                      placeholder="0"
                      disabled={p.stockQuantity === 0}
                      onChange={(e) => {
                        const val = Math.max(0, Math.min(p.stockQuantity, Number(e.target.value) || 0));
                        setQuantity(p.id, val);
                      }}
                      className="w-20 border border-line rounded-sm px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber disabled:bg-line/30"
                    />
                    <span className="text-xs text-ink/50">{t('unitCount', { unit: p.unit })}</span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}
