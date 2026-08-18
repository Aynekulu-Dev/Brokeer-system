'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { useAuth } from '@/lib/auth-context';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const t = useTranslations('common');

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace('/login');
    else router.replace(user.role === 'ADMIN' ? '/admin' : '/catalog');
  }, [user, loading, router]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <p className="font-mono text-sm text-ink/50">{t('loading')}</p>
    </div>
  );
}
