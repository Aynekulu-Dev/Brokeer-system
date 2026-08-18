'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { api, LedgerEntry } from '@/lib/api';
import { useRequireAuth } from '@/lib/use-require-auth';

type Customer = { id: string; storeName: string; ownerName: string; phoneNumber: string; city: string };

export default function AdminLedgerPage() {
  const { user, loading: authLoading } = useRequireAuth('ADMIN');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selected, setSelected] = useState<Customer | null>(null);
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const t = useTranslations('admin.ledger');
  const tCommon = useTranslations('common');

  useEffect(() => {
    if (!user) return;
    api.listCustomers().then(setCustomers);
  }, [user]);

  function openCustomer(c: Customer) {
    setSelected(c);
    api.ledgerFor(c.id).then(setEntries);
  }

  async function recordPayment() {
    if (!selected || !paymentAmount) return;
    setBusy(true);
    setError('');
    try {
      await api.recordPayment(selected.id, paymentAmount, t('paymentNote'));
      setPaymentAmount('');
      const fresh = await api.ledgerFor(selected.id);
      setEntries(fresh);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (authLoading || !user) return null;

  const currentBalance = entries[0] ? Number(entries[0].balance) : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 grid md:grid-cols-[280px_1fr] gap-6 md:gap-8">
      <div>
        <span className="font-mono text-xs uppercase tracking-widest text-rust">{t('eyebrow')}</span>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-ink mt-1 mb-4">{t('title')}</h1>
        <div className="border border-line bg-white rounded-sm divide-y divide-line max-h-72 md:max-h-none overflow-y-auto">
          {customers.map((c) => (
            <button
              key={c.id}
              onClick={() => openCustomer(c)}
              className={`w-full text-left px-4 py-3 text-sm hover:bg-paper transition-colors ${
                selected?.id === c.id ? 'bg-paper' : ''
              }`}
            >
              <p className="text-ink font-medium">{c.storeName}</p>
              <p className="text-xs text-ink/40">{c.city}</p>
            </button>
          ))}
        </div>
      </div>

      <div>
        {!selected ? (
          <p className="text-sm text-ink/50 mt-4 md:mt-12">{t('selectMerchant')}</p>
        ) : (
          <>
            <h2 className="font-display text-xl font-bold text-ink mb-1">{selected.storeName}</h2>
            <p className="text-sm text-ink/50 mb-4">{selected.ownerName} · {selected.phoneNumber}</p>
            <p className={`font-display text-2xl sm:text-3xl font-bold mb-6 ${currentBalance > 0 ? 'text-rust' : 'text-sage'}`}>
              {tCommon('etb')} {currentBalance.toLocaleString()}
              <span className="text-sm font-body text-ink/40 ml-2">
                {currentBalance > 0 ? t('outstanding') : t('settled')}
              </span>
            </p>

            <div className="flex flex-col sm:flex-row gap-2 mb-6">
              <input
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                placeholder={t('amountPlaceholder')}
                className="border border-line rounded-sm px-3 py-2 text-sm flex-1"
              />
              <button
                onClick={recordPayment}
                disabled={busy || !paymentAmount}
                className="bg-sage text-white rounded-sm px-4 py-2 text-sm hover:opacity-90 disabled:opacity-50"
              >
                {t('recordPayment')}
              </button>
            </div>
            {error && <p className="text-rust text-sm mb-4">{error}</p>}

            <div className="border border-line bg-white rounded-sm overflow-x-auto">
              <div className="grid grid-cols-4 gap-2 px-4 sm:px-5 py-3 border-b border-line text-xs font-mono uppercase text-ink/40 min-w-[420px]">
                <span>{t('colDate')}</span>
                <span>{t('colDebit')}</span>
                <span>{t('colCredit')}</span>
                <span className="text-right">{t('colBalance')}</span>
              </div>
              {entries.map((e) => (
                <div key={e.id} className="grid grid-cols-4 gap-2 px-4 sm:px-5 py-3 border-b border-line last:border-0 text-sm min-w-[420px]">
                  <div>
                    <p className="text-ink">{new Date(e.recordedAt).toLocaleDateString()}</p>
                    {e.note && <p className="text-xs text-ink/40">{e.note}</p>}
                  </div>
                  <span className="text-rust font-mono">
                    {Number(e.debitAmount) > 0 ? Number(e.debitAmount).toLocaleString() : '—'}
                  </span>
                  <span className="text-sage font-mono">
                    {Number(e.creditAmount) > 0 ? Number(e.creditAmount).toLocaleString() : '—'}
                  </span>
                  <span className="text-right font-mono text-ink">{Number(e.balance).toLocaleString()}</span>
                </div>
              ))}
              {entries.length === 0 && (
                <p className="px-5 py-8 text-sm text-ink/50 text-center">{t('empty')}</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
