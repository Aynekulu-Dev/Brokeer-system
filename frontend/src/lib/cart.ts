'use client';

import { useCallback, useEffect, useState } from 'react';
import { Product } from './api';

export type CartLine = { product: Product; quantity: number };

const KEY = 'broker_cart';

function read(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    return {};
  }
}

function write(cart: Record<string, number>) {
  localStorage.setItem(KEY, JSON.stringify(cart));
  window.dispatchEvent(new Event('cart-updated'));
}

export function useCart(products: Product[]) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  useEffect(() => {
    setQuantities(read());
    const handler = () => setQuantities(read());
    window.addEventListener('cart-updated', handler);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener('cart-updated', handler);
      window.removeEventListener('storage', handler);
    };
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    const current = read();
    if (quantity <= 0) delete current[productId];
    else current[productId] = quantity;
    write(current);
  }, []);

  const clear = useCallback(() => write({}), []);

  const lines: CartLine[] = products
    .filter((p) => quantities[p.id] > 0)
    .map((p) => ({ product: p, quantity: quantities[p.id] }));

  const total = lines.reduce((sum, l) => sum + Number(l.product.price) * l.quantity, 0);

  return { quantities, setQuantity, clear, lines, total, count: lines.length };
}
