import 'dotenv/config';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as bcrypt from 'bcrypt';
import * as schema from '../schema';

async function main() {
  const client = postgres(process.env.DATABASE_URL as string, { max: 1 });
  const db = drizzle(client, { schema });

  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);

  await db
    .insert(schema.users)
    .values({
      storeName: 'Head Office',
      ownerName: 'Broker Admin',
      phoneNumber: '0900000000',
      city: 'Addis Ababa',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
    })
    .onConflictDoNothing();

  await db
    .insert(schema.products)
    .values([
      { name: 'Edible Oil 20L', category: 'Edible Oil', price: '2450.00', stockQuantity: 200, unit: 'Jerrycan' },
      { name: 'Edible Oil 5L', category: 'Edible Oil', price: '650.00', stockQuantity: 500, unit: 'Bottle' },
      { name: 'Sugar 50kg', category: 'General Commodities', price: '3200.00', stockQuantity: 150, unit: 'Sack' },
      { name: 'Rice 25kg', category: 'General Commodities', price: '1800.00', stockQuantity: 300, unit: 'Sack' },
    ])
    .onConflictDoNothing();

  console.log('Seed complete. Admin login: 0900000000 / Admin@123');
  await client.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
