'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { api, LedgerEntry } from '@/lib/api';
import { useRequireAuth } from '@/lib/use-require-auth';

export default function LedgerPage() {
  const { user, loading: authLoading } = useRequireAuth('CUSTOMER');
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const t = useTranslations('ledger');
  const tCommon = useTranslations('common');

  useEffect(() => {
    if (!user) return;
    api.myLedger().then(setEntries).finally(() => setLoading(false));
  }, [user]);

  if (authLoading || !user) return null;

  const currentBalance = entries[0] ? Number(entries[0].balance) : 0;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <span className="font-mono text-xs uppercase tracking-widest text-rust">{t('eyebrow')}</span>
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink mt-1 mb-2">{t('title')}</h1>
      <p className={`font-display text-3xl sm:text-4xl font-bold mb-8 ${currentBalance > 0 ? 'text-rust' : 'text-sage'}`}>
        {tCommon('etb')} {currentBalance.toLocaleString()}
        <span className="text-sm font-body text-ink/40 ml-2">
          {currentBalance > 0 ? t('outstanding') : t('settled')}
        </span>
      </p>

      {loading && <p className="font-mono text-sm text-ink/50">{t('loading')}</p>}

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
        {!loading && entries.length === 0 && (
          <p className="px-5 py-8 text-sm text-ink/50 text-center">{t('empty')}</p>
        )}
      </div>
    </div>
  );
}
