'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { api, Product } from '@/lib/api';
import { useRequireAuth } from '@/lib/use-require-auth';

export default function AdminProductsPage() {
  const { user, loading: authLoading } = useRequireAuth('ADMIN');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: '',
    price: '',
    stockQuantity: 0,
    unit: '',
  });
  const [error, setError] = useState('');
  const t = useTranslations('admin.products');

  function refresh() {
    return api.listProducts().then(setProducts);
  }

  useEffect(() => {
    if (!user) return;
    refresh().finally(() => setLoading(false));
  }, [user]);

  async function updateField(id: string, field: 'price' | 'stockQuantity', value: string) {
    setProducts((ps) => ps.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  }

  async function commit(id: string, field: 'price' | 'stockQuantity', value: string) {
    try {
      await api.updateProduct(id, { [field]: field === 'stockQuantity' ? Number(value) : value } as any);
    } catch (e: any) {
      setError(e.message);
      refresh();
    }
  }

  async function createProduct(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await api.createProduct(newProduct as any);
      setNewProduct({ name: '', category: '', price: '', stockQuantity: 0, unit: '' });
      setShowNew(false);
      refresh();
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function remove(id: string) {
    if (!confirm(t('removeConfirm'))) return;
    await api.deleteProduct(id);
    refresh();
  }

  if (authLoading || !user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-rust">{t('eyebrow')}</span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink mt-1">{t('title')}</h1>
        </div>
        <button
          onClick={() => setShowNew((s) => !s)}
          className="bg-navy text-paper rounded-sm px-4 py-2.5 text-sm hover:bg-navyDeep transition-colors"
        >
          {showNew ? t('cancel') : t('addProduct')}
        </button>
      </div>

      {error && <p className="text-rust text-sm mb-4">{error}</p>}

      {showNew && (
        <form onSubmit={createProduct} className="border border-line bg-white rounded-sm p-5 mb-8 grid sm:grid-cols-2 gap-3">
          <input required placeholder={t('namePlaceholder')} value={newProduct.name} onChange={(e) => setNewProduct((p) => ({ ...p, name: e.target.value }))} className="border border-line rounded-sm px-3 py-2 text-sm" />
          <input required placeholder={t('categoryPlaceholder')} value={newProduct.category} onChange={(e) => setNewProduct((p) => ({ ...p, category: e.target.value }))} className="border border-line rounded-sm px-3 py-2 text-sm" />
          <input required placeholder={t('pricePlaceholder')} value={newProduct.price} onChange={(e) => setNewProduct((p) => ({ ...p, price: e.target.value }))} className="border border-line rounded-sm px-3 py-2 text-sm" />
          <input required type="number" placeholder={t('stockPlaceholder')} value={newProduct.stockQuantity || ''} onChange={(e) => setNewProduct((p) => ({ ...p, stockQuantity: Number(e.target.value) }))} className="border border-line rounded-sm px-3 py-2 text-sm" />
          <input required placeholder={t('unitPlaceholder')} value={newProduct.unit} onChange={(e) => setNewProduct((p) => ({ ...p, unit: e.target.value }))} className="border border-line rounded-sm px-3 py-2 text-sm sm:col-span-2" />
          <button className="sm:col-span-2 bg-sage text-white rounded-sm py-2.5 text-sm hover:opacity-90">
            {t('createProduct')}
          </button>
        </form>
      )}

      {loading && <p className="font-mono text-sm text-ink/50">{t('loading')}</p>}

      {/* Desktop / tablet: table layout */}
      <div className="hidden sm:block border border-line bg-white rounded-sm">
        <div className="grid grid-cols-[1fr_repeat(3,120px)_40px] gap-2 px-5 py-3 border-b border-line text-xs font-mono uppercase text-ink/40">
          <span>{t('colProduct')}</span>
          <span>{t('colPrice')}</span>
          <span>{t('colStock')}</span>
          <span>{t('colUnit')}</span>
          <span />
        </div>
        {products.map((p) => (
          <div key={p.id} className="grid grid-cols-[1fr_repeat(3,120px)_40px] gap-2 items-center px-5 py-3 border-b border-line last:border-0">
            <div>
              <p className="text-sm text-ink">{p.name}</p>
              <p className="text-xs text-ink/40">{p.category}</p>
            </div>
            <input
              value={p.price}
              onChange={(e) => updateField(p.id, 'price', e.target.value)}
              onBlur={(e) => commit(p.id, 'price', e.target.value)}
              className="border border-line rounded-sm px-2 py-1.5 text-sm"
            />
            <input
              type="number"
              value={p.stockQuantity}
              onChange={(e) => updateField(p.id, 'stockQuantity', e.target.value)}
              onBlur={(e) => commit(p.id, 'stockQuantity', e.target.value)}
              className="border border-line rounded-sm px-2 py-1.5 text-sm"
            />
            <span className="text-sm text-ink/60">{p.unit}</span>
            <button onClick={() => remove(p.id)} className="text-rust text-xs hover:underline">
              {t('remove')}
            </button>
          </div>
        ))}
      </div>

      {/* Mobile: stacked cards, since a fixed-column grid doesn't fit small screens */}
      <div className="sm:hidden space-y-3">
        {products.map((p) => (
          <div key={p.id} className="border border-line bg-white rounded-sm p-4">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-sm font-medium text-ink">{p.name}</p>
                <p className="text-xs text-ink/40">{p.category}</p>
              </div>
              <button onClick={() => remove(p.id)} className="text-rust text-xs hover:underline">
                {t('remove')}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono uppercase text-ink/40 mb-1">{t('colPrice')}</label>
                <input
                  value={p.price}
                  onChange={(e) => updateField(p.id, 'price', e.target.value)}
                  onBlur={(e) => commit(p.id, 'price', e.target.value)}
                  className="w-full border border-line rounded-sm px-2 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase text-ink/40 mb-1">{t('colStock')}</label>
                <input
                  type="number"
                  value={p.stockQuantity}
                  onChange={(e) => updateField(p.id, 'stockQuantity', e.target.value)}
                  onBlur={(e) => commit(p.id, 'stockQuantity', e.target.value)}
                  className="w-full border border-line rounded-sm px-2 py-1.5 text-sm"
                />
              </div>
            </div>
            <p className="text-xs text-ink/40 mt-2">{t('colUnit')}: {p.unit}</p>
          </div>
        ))}
      </div>

      <p className="text-xs text-ink/40 mt-3">{t('autoSaveHint')}</p>
    </div>
  );
}
