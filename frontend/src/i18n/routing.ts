import { defineRouting } from 'next-intl/routing';
import { createNavigation } from 'next-intl/navigation';

export const routing = defineRouting({
  locales: ['am', 'en'],
  defaultLocale: 'am',
  // 'am' stays unprefixed (e.g. /catalog), English is prefixed (e.g. /en/catalog).
  localePrefix: 'as-needed',
});

export type Locale = (typeof routing.locales)[number];

export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
