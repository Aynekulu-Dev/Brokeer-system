'use client';

import { useEffect } from 'react';
import { useRouter } from '@/i18n/routing';
import { useAuth } from './auth-context';
import { Role } from './api';

export function useRequireAuth(role?: Role) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (role && user.role !== role) {
      router.replace(user.role === 'ADMIN' ? '/admin' : '/catalog');
    }
  }, [user, loading, role, router]);

  return { user, loading };
}
