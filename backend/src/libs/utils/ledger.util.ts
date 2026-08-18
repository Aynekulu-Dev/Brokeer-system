/**
 * Computes the new running balance for a customer's ledger.
 * A debit (goods purchased on credit) increases what they owe;
 * a credit (payment received) reduces it.
 */
export function computeNewBalance(priorBalance: number, debit: number, credit: number): string {
  return (priorBalance + debit - credit).toFixed(2);
}
