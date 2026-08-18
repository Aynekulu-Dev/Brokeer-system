'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '@/i18n/routing';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function LoginPage() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();
  const t = useTranslations('login');

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.login({ phoneNumber, password });
      login(res.accessToken, res.user);
      router.push(res.user.role === 'ADMIN' ? '/admin' : '/catalog');
    } catch (err: any) {
      setError(err.message || t('genericError'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 sm:px-6 bg-paper">
      <div className="w-full max-w-sm">
        <div className="mb-8">
          <span className="font-mono text-xs uppercase tracking-widest text-rust">{t('eyebrow')}</span>
          <h1 className="font-display text-3xl font-bold text-ink mt-2">{t('title')}</h1>
        </div>
        <form onSubmit={onSubmit} className="space-y-4 border border-line bg-white rounded-sm p-6">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wide text-ink/60 mb-1.5">
              {t('phoneNumber')}
            </label>
            <input
              required
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder={t('phonePlaceholder')}
              className="w-full border border-line rounded-sm px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber"
            />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-wide text-ink/60 mb-1.5">
              {t('password')}
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('passwordPlaceholder')}
              className="w-full border border-line rounded-sm px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber"
            />
          </div>
          {error && <p className="text-rust text-sm">{error}</p>}
          <button
            disabled={loading}
            className="w-full bg-navy text-paper rounded-sm py-2.5 font-body text-sm hover:bg-navyDeep transition-colors disabled:opacity-50"
          >
            {loading ? t('submitting') : t('submit')}
          </button>
        </form>
        <p className="text-sm text-ink/60 mt-4 text-center">
          {t('newMerchant')}{' '}
          <Link href="/register" className="text-rust hover:underline">
            {t('createAccount')}
          </Link>
        </p>
      </div>
    </div>
  );
}
