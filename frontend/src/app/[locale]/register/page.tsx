'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '@/i18n/routing';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function RegisterPage() {
  const [form, setForm] = useState({
    storeName: '',
    ownerName: '',
    phoneNumber: '',
    city: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();
  const t = useTranslations('register');

  function set(field: string) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.register(form);
      login(res.accessToken, res.user);
      router.push('/catalog');
    } catch (err: any) {
      setError(err.message || t('genericError'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 sm:px-6 bg-paper py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8">
          <span className="font-mono text-xs uppercase tracking-widest text-rust">{t('eyebrow')}</span>
          <h1 className="font-display text-3xl font-bold text-ink mt-2">{t('title')}</h1>
        </div>
        <form onSubmit={onSubmit} className="space-y-4 border border-line bg-white rounded-sm p-6">
          <Field label={t('storeName')} value={form.storeName} onChange={set('storeName')} placeholder={t('storeNamePlaceholder')} />
          <Field label={t('ownerName')} value={form.ownerName} onChange={set('ownerName')} placeholder={t('ownerNamePlaceholder')} />
          <Field label={t('phoneNumber')} value={form.phoneNumber} onChange={set('phoneNumber')} placeholder={t('phonePlaceholder')} />
          <Field label={t('city')} value={form.city} onChange={set('city')} placeholder={t('cityPlaceholder')} />
          <Field label={t('password')} value={form.password} onChange={set('password')} type="password" placeholder={t('passwordPlaceholder')} />
          {error && <p className="text-rust text-sm">{error}</p>}
          <button
            disabled={loading}
            className="w-full bg-navy text-paper rounded-sm py-2.5 font-body text-sm hover:bg-navyDeep transition-colors disabled:opacity-50"
          >
            {loading ? t('submitting') : t('submit')}
          </button>
        </form>
        <p className="text-sm text-ink/60 mt-4 text-center">
          {t('alreadyRegistered')}{' '}
          <Link href="/login" className="text-rust hover:underline">
            {t('signIn')}
          </Link>
        </p>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  type?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-mono uppercase tracking-wide text-ink/60 mb-1.5">{label}</label>
      <input
        required
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        minLength={type === 'password' ? 6 : undefined}
        className="w-full border border-line rounded-sm px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber"
      />
    </div>
  );
}
