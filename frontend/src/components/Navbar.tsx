'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname, useRouter } from '@/i18n/routing';
import { useAuth } from '@/lib/auth-context';

export function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations('nav');
  const tCommon = useTranslations('common');
  const [menuOpen, setMenuOpen] = useState(false);

  if (!user) return null;

  const customerLinks = [
    { href: '/catalog', label: t('catalog') },
    { href: '/cart', label: t('cart') },
    { href: '/orders', label: t('orders') },
    { href: '/ledger', label: t('ledger') },
  ];
  const adminLinks = [
    { href: '/admin', label: t('adminOrders') },
    { href: '/admin/products', label: t('adminCatalog') },
    { href: '/admin/ledger', label: t('adminLedgers') },
  ];
  const links = user.role === 'ADMIN' ? adminLinks : customerLinks;

  function switchLocale(next: string) {
    router.replace(pathname, { locale: next });
    setMenuOpen(false);
  }

  return (
    <header className="border-b border-line bg-navy sticky top-0 z-40">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 flex items-center justify-between h-16">
        <div className="flex items-center gap-8">
          <Link href={user.role === 'ADMIN' ? '/admin' : '/catalog'} className="flex items-center gap-2 shrink-0">
            <span className="w-7 h-7 rounded-sm bg-amber text-navyDeep font-display font-bold flex items-center justify-center text-sm">
              B
            </span>
            <span className="font-display text-paper text-lg tracking-tight">{t('brand')}</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`text-sm font-body pb-1 border-b-2 transition-colors ${
                  pathname === l.href
                    ? 'text-amber border-amber'
                    : 'text-paper/70 border-transparent hover:text-paper'
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Language switcher */}
          <div className="hidden sm:flex items-center border border-paper/20 rounded-sm overflow-hidden text-xs font-mono">
            <button
              onClick={() => switchLocale('am')}
              className={`px-2.5 py-1.5 transition-colors ${
                locale === 'am' ? 'bg-amber text-navyDeep' : 'text-paper/70 hover:text-paper'
              }`}
            >
              {tCommon('amharic')}
            </button>
            <button
              onClick={() => switchLocale('en')}
              className={`px-2.5 py-1.5 transition-colors border-l border-paper/20 ${
                locale === 'en' ? 'bg-amber text-navyDeep' : 'text-paper/70 hover:text-paper'
              }`}
            >
              {tCommon('english')}
            </button>
          </div>
          <div className="text-right hidden lg:block">
            <p className="text-paper text-sm font-body leading-tight">{user.storeName}</p>
            <p className="text-paper/50 text-xs font-mono leading-tight">{user.role}</p>
          </div>
          <button
            onClick={logout}
            className="hidden md:inline-block text-xs font-body text-paper/70 border border-paper/20 rounded-sm px-3 py-1.5 hover:border-amber hover:text-amber transition-colors"
          >
            {tCommon('signOut')}
          </button>
          {/* Mobile menu toggle */}
          <button
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Menu"
            aria-expanded={menuOpen}
            className="md:hidden w-9 h-9 flex items-center justify-center border border-paper/20 rounded-sm text-paper"
          >
            {menuOpen ? (
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M2 2l14 14M16 2L2 16" strokeLinecap="round" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M2 4.5h14M2 9h14M2 13.5h14" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu panel */}
      {menuOpen && (
        <div className="md:hidden border-t border-paper/10 bg-navyDeep px-4 sm:px-6 py-4">
          <nav className="flex flex-col gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMenuOpen(false)}
                className={`text-sm font-body py-2.5 px-2 rounded-sm transition-colors ${
                  pathname === l.href ? 'text-amber bg-paper/5' : 'text-paper/70 hover:text-paper'
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-paper/10">
            <div className="flex items-center border border-paper/20 rounded-sm overflow-hidden text-xs font-mono">
              <button
                onClick={() => switchLocale('am')}
                className={`px-3 py-1.5 transition-colors ${
                  locale === 'am' ? 'bg-amber text-navyDeep' : 'text-paper/70'
                }`}
              >
                {tCommon('amharic')}
              </button>
              <button
                onClick={() => switchLocale('en')}
                className={`px-3 py-1.5 transition-colors border-l border-paper/20 ${
                  locale === 'en' ? 'bg-amber text-navyDeep' : 'text-paper/70'
                }`}
              >
                {tCommon('english')}
              </button>
            </div>
            <button
              onClick={logout}
              className="text-xs font-body text-paper/70 border border-paper/20 rounded-sm px-3 py-1.5 hover:border-amber hover:text-amber transition-colors"
            >
              {tCommon('signOut')}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
