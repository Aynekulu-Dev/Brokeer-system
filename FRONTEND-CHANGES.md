# Frontend updates — bilingual (Amharic/English) + responsive pass

## What changed

### 1. Language support (next-intl)
- Amharic (`am`) is the **default** language, served with no URL prefix — e.g. `/catalog`.
- English (`en`) is the **secondary** language, served under a prefix — e.g. `/en/catalog`.
- A language switcher (🇪🇹 አማርኛ / English) is in the navbar, both desktop and mobile.
- All UI text — labels, buttons, placeholders, statuses, error/empty states — now comes from
  `frontend/src/messages/am.json` and `frontend/src/messages/en.json`.
- Amharic text renders with **Noto Sans Ethiopic** as an automatic font fallback (added
  alongside your existing Space Grotesk / Inter / JetBrains Mono), so headings and body text
  both look correct in Ge'ez script without changing your existing Latin typography.

### 2. Responsiveness
- The navbar now has a real mobile hamburger menu (nav links used to just disappear below
  `md` width with no way to reach them on a phone).
- Page padding, card layouts, and button rows now wrap and scale properly from phone → tablet
  → desktop across every screen.
- The admin **Products** page had a fixed-column grid table that would have broken on small
  screens — it now shows a stacked-card layout on mobile and the original table on larger
  screens.
- Ledger tables (customer + admin) scroll horizontally on narrow screens instead of squashing
  columns unreadably.

### 3. Housekeeping
- Bumped `next` from `14.2.5` → `14.2.35` to clear a batch of known security advisories
  flagged by `npm audit` (same major version, no breaking changes). A jump to Next 15 would
  clear the rest but is a separate, larger upgrade — ask if you'd like that done too.

## Project structure change
Every route moved from `frontend/src/app/*` to `frontend/src/app/[locale]/*` (required by
next-intl's App Router integration). New files:
- `frontend/src/i18n/routing.ts` — locale list + navigation helpers
- `frontend/src/i18n/request.ts` — loads the right message file per request
- `frontend/src/middleware.ts` — locale detection/redirects
- `frontend/src/messages/am.json`, `frontend/src/messages/en.json` — all translated strings

## Running it
```bash
cd frontend
npm install
npm run dev
```
Then visit `http://localhost:3000` — it will land on the Amharic UI by default. Click
"English" in the navbar (or visit `/en/...` directly) to switch.

The backend is unchanged from what you uploaded.
