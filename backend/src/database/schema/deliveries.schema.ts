import { pgTable, uuid, varchar, timestamp } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { orders } from './orders.schema';

export const deliveries = pgTable('deliveries', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderId: uuid('order_id')
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  vehiclePlateNumber: varchar('vehicle_plate_number', { length: 64 }).notNull(),
  driverName: varchar('driver_name', { length: 255 }).notNull(),
  driverPhone: varchar('driver_phone', { length: 32 }).notNull(),
  dispatchedAt: timestamp('dispatched_at').notNull().defaultNow(),
});

export const deliveriesRelations = relations(deliveries, ({ one }) => ({
  order: one(orders, { fields: [deliveries.orderId], references: [orders.id] }),
}));
