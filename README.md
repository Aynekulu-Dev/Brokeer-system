# Broker Ledger — B2B Wholesale Order & Ledger Management System

Full implementation of the system described in the business analysis document: a digital
replacement for Telegram-group ordering and paper ledgers, for a wholesale brokerage
distributing edible oil and general commodities to regional merchants.

## Stack

- **Backend:** NestJS + Drizzle ORM + PostgreSQL, JWT auth, Telegram Bot alerts
- **Frontend:** Next.js 14 (App Router) + Tailwind CSS
- **Deployment target:** Render (as specified in the SRS)

## What's implemented

| Requirement | Where |
|---|---|
| FR-01 Auth & role restriction | `backend/src/auth`, `RolesGuard` |
| FR-02 Dynamic catalog & pricing | `backend/src/products`, `frontend/src/app/admin/products` |
| FR-03 Cart, checkout, receipt upload | `backend/src/orders`, `backend/src/upload`, `frontend/src/app/cart` |
| FR-04 Admin approval + auto stock deduction | `OrdersService.approve()` (atomic DB transaction) |
| FR-05 Logistics / dispatch tracking | `OrdersService.dispatch()`, `deliveries` table |
| FR-06 Digital ledger & running balance | `ledgers` table, `frontend/src/app/ledger`, `frontend/src/app/admin/ledger` |
| FR-07 Telegram alerts on new orders | `backend/src/telegram/telegram.service.ts` |

## 1. Set up the database

You need a PostgreSQL instance (local, Render, or Supabase all work).

```bash
cd backend
cp .env.example .env
# edit .env and set DATABASE_URL, JWT_SECRET, TELEGRAM_BOT_TOKEN, etc.
```

## 2. Backend

```bash
cd backend
npm install
npm run db:generate   # generates SQL migrations from the Drizzle schema
npm run db:migrate    # applies them to your database
npm run db:seed       # creates an admin user (0900000000 / Admin@123) + sample products
npm run start:dev     # http://localhost:4000/api
```

## 3. Frontend

```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev            # http://localhost:3000
```

## 4. Telegram bot (FR-07)

1. Message [@BotFather](https://t.me/BotFather) on Telegram, run `/newbot`, copy the token into `TELEGRAM_BOT_TOKEN`.
2. Message your new bot once (or add it to a group) so it can message you back.
3. Get your chat ID (e.g. via `https://api.telegram.org/bot<TOKEN>/getUpdates` after messaging the bot) and set `TELEGRAM_ADMIN_CHAT_ID`.
4. Restart the backend. New orders and payment-receipt uploads will now alert the admin instantly.

If you skip this step, the app still works — the Telegram service just logs a warning and no-ops.

## Default login

After seeding:
- **Admin:** phone `0900000000`, password `Admin@123`
- **Merchants:** register their own account from `/register`

## Notes on the MVP scope (per the document)

- Payment is verified manually via uploaded bank receipts — no payment gateway integration yet (explicitly deferred in the source document).
- File uploads are stored on local disk under `backend/uploads` and served at `/files/*`. Swap the `multer.diskStorage` in `upload.controller.ts` for S3/Cloudinary before production use.
- Stock is only deducted on **admin approval**, not at order placement, matching FR-04. The system re-validates stock at approval time inside a DB transaction to prevent overselling if multiple orders are pending against the same limited stock.

## Project structure

```
broker-system/
├── backend/                 # NestJS API
│   └── src/
│       ├── auth/             # register/login, JWT, role guard
│       ├── db/                # Drizzle schema, migration & seed scripts
│       ├── products/         # catalog & dynamic pricing
│       ├── orders/           # cart, approval, dispatch, ledger
│       ├── upload/           # bank receipt uploads
│       ├── telegram/         # admin alert bot
│       └── users/
└── frontend/                 # Next.js app
    └── src/
        ├── app/
        │   ├── login/ register/        # auth
        │   ├── catalog/ cart/          # customer ordering
        │   ├── orders/[id]/            # order tracking + delivery info
        │   ├── ledger/                 # customer's own balance
        │   └── admin/                  # order queue, product control, ledger oversight
        ├── components/
        └── lib/               # API client, auth context, cart state
```
