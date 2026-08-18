// Barrel file: every module in the app imports table/relations from here,
// never from an individual *.schema.ts file directly. This is also the
// single entry point drizzle-kit reads to generate migrations.
export * from './users.schema';
export * from './products.schema';
export * from './orders.schema';
export * from './deliveries.schema';
export * from './ledgers.schema';
