import { pgTable, uuid, varchar, decimal, timestamp } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { users } from './users.schema';
import { orders } from './orders.schema';

export const ledgers = pgTable('ledgers', {
  id: uuid('id').primaryKey().defaultRandom(),
  customerId: uuid('customer_id')
    .notNull()
    .references(() => users.id),
  orderId: uuid('order_id').references(() => orders.id),
  debitAmount: decimal('debit_amount', { precision: 12, scale: 2 }).notNull().default('0'),
  creditAmount: decimal('credit_amount', { precision: 12, scale: 2 }).notNull().default('0'),
  balance: decimal('balance', { precision: 12, scale: 2 }).notNull(),
  note: varchar('note', { length: 255 }),
  recordedAt: timestamp('recorded_at').notNull().defaultNow(),
});

export const ledgersRelations = relations(ledgers, ({ one }) => ({
  customer: one(users, { fields: [ledgers.customerId], references: [users.id] }),
  order: one(orders, { fields: [ledgers.orderId], references: [orders.id] }),
}));
