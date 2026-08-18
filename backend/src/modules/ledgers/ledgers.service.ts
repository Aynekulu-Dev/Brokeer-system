import { Inject, Injectable } from '@nestjs/common';
import { desc, eq } from 'drizzle-orm';
import { DB, DbType } from '../../database/database.module';
import { ledgers } from '../../database/schema';
import { computeNewBalance } from '../../libs/utils/ledger.util';

@Injectable()
export class LedgersService {
  constructor(@Inject(DB) private db: DbType) {}

  /**
   * Debits the customer's ledger (goods purchased on credit).
   * Accepts an explicit db handle so callers (e.g. OrdersService.approve)
   * can pass the active transaction and keep the debit atomic with the
   * order-approval write instead of committing separately.
   */
  async recordDebit(
    dbOrTx: DbType,
    customerId: string,
    orderId: string,
    amount: string,
    note = 'Order approved — goods purchased on credit',
  ) {
    const lastEntry = await dbOrTx.query.ledgers.findFirst({
      where: eq(ledgers.customerId, customerId),
      orderBy: desc(ledgers.recordedAt),
    });
    const priorBalance = lastEntry ? Number(lastEntry.balance) : 0;
    const balance = computeNewBalance(priorBalance, Number(amount), 0);

    const [entry] = await dbOrTx
      .insert(ledgers)
      .values({ customerId, orderId, debitAmount: amount, creditAmount: '0', balance, note })
      .returning();
    return entry;
  }

  // ---------- Admin/Customer: record a manual payment against ledger balance ----------
  async recordPayment(customerId: string, amount: string, note?: string) {
    const lastEntry = await this.db.query.ledgers.findFirst({
      where: eq(ledgers.customerId, customerId),
      orderBy: desc(ledgers.recordedAt),
    });
    const priorBalance = lastEntry ? Number(lastEntry.balance) : 0;
    const balance = computeNewBalance(priorBalance, 0, Number(amount));

    const [entry] = await this.db
      .insert(ledgers)
      .values({
        customerId,
        debitAmount: '0',
        creditAmount: amount,
        balance,
        note: note ?? 'Payment received',
      })
      .returning();
    return entry;
  }

  findByCustomer(customerId: string) {
    return this.db.query.ledgers.findMany({
      where: eq(ledgers.customerId, customerId),
      orderBy: desc(ledgers.recordedAt),
    });
  }
}
