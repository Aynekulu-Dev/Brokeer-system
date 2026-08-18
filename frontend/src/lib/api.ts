const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export type Role = 'ADMIN' | 'CUSTOMER';

export type SessionUser = {
  id: string;
  storeName: string;
  ownerName: string;
  phoneNumber: string;
  city: string;
  role: Role;
};

export type Product = {
  id: string;
  name: string;
  category: string;
  price: string;
  stockQuantity: number;
  unit: string;
  updatedAt: string;
};

export type OrderItem = { id: string; quantity: number; unitPrice: string; product: Product };
export type Delivery = {
  vehiclePlateNumber: string;
  driverName: string;
  driverPhone: string;
  dispatchedAt: string;
};
export type OrderStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'DISPATCHED';

export type Order = {
  id: string;
  customerId: string;
  totalAmount: string;
  status: OrderStatus;
  paymentReceiptUrl: string;
  rejectionReason: string | null;
  createdAt: string;
  customer: { storeName: string; ownerName: string; phoneNumber: string; city: string };
  items: OrderItem[];
  delivery: Delivery | null;
};

export type LedgerEntry = {
  id: string;
  debitAmount: string;
  creditAmount: string;
  balance: string;
  note: string | null;
  recordedAt: string;
};

function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('broker_token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body && !(options.body instanceof FormData)
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      message = Array.isArray(body.message) ? body.message.join(', ') : body.message || message;
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  // ---------- Auth ----------
  register: (data: {
    storeName: string;
    ownerName: string;
    phoneNumber: string;
    city: string;
    password: string;
  }) => request<{ accessToken: string; user: SessionUser }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  login: (data: { phoneNumber: string; password: string }) =>
    request<{ accessToken: string; user: SessionUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  me: () => request<SessionUser>('/users/me'),

  // ---------- Products ----------
  listProducts: () => request<Product[]>('/products'),
  createProduct: (data: Omit<Product, 'id' | 'updatedAt'>) =>
    request<Product>('/products', { method: 'POST', body: JSON.stringify(data) }),
  updateProduct: (id: string, data: Partial<Omit<Product, 'id' | 'updatedAt'>>) =>
    request<Product>(`/products/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteProduct: (id: string) => request(`/products/${id}`, { method: 'DELETE' }),

  // ---------- Uploads ----------
  uploadReceipt: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return request<{ url: string }>('/uploads/receipt', { method: 'POST', body: form });
  },

  // ---------- Orders ----------
  createOrder: (data: { items: { productId: string; quantity: number }[]; paymentReceiptUrl: string }) =>
    request<Order>('/orders', { method: 'POST', body: JSON.stringify(data) }),
  listOrders: () => request<Order[]>('/orders'),
  getOrder: (id: string) => request<Order>(`/orders/${id}`),
  approveOrder: (id: string) => request<Order>(`/orders/${id}/approve`, { method: 'PATCH' }),
  rejectOrder: (id: string, reason?: string) =>
    request<Order>(`/orders/${id}/reject`, { method: 'PATCH', body: JSON.stringify({ reason }) }),
  dispatchOrder: (
    id: string,
    data: { vehiclePlateNumber: string; driverName: string; driverPhone: string },
  ) => request<Delivery>(`/orders/${id}/dispatch`, { method: 'PATCH', body: JSON.stringify(data) }),

  // ---------- Ledger ----------
  myLedger: () => request<LedgerEntry[]>('/orders/ledger/mine'),
  ledgerFor: (customerId: string) => request<LedgerEntry[]>(`/orders/ledger/${customerId}`),
  recordPayment: (customerId: string, amount: string, note?: string) =>
    request<LedgerEntry>(`/orders/ledger/${customerId}/payment`, {
      method: 'POST',
      body: JSON.stringify({ amount, note }),
    }),

  // ---------- Customers (admin) ----------
  listCustomers: () =>
    request<
      { id: string; storeName: string; ownerName: string; phoneNumber: string; city: string }[]
    >('/users/customers'),
};

export function saveSession(token: string, user: SessionUser) {
  localStorage.setItem('broker_token', token);
  localStorage.setItem('broker_user', JSON.stringify(user));
}

export function loadSession(): SessionUser | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('broker_user');
  return raw ? JSON.parse(raw) : null;
}

export function clearSession() {
  localStorage.removeItem('broker_token');
  localStorage.removeItem('broker_user');
}
