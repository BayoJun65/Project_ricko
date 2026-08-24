import type {
  AuthResult,
  Category,
  Order,
  OrderItem,
  Product,
  User,
} from '../types.ts';

const API_BASE = '/api';

const TOKEN_KEY = 'rickowatch_token';

export function getToken(): string | null {
  return typeof localStorage === 'undefined' ? null : localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  auth?: boolean;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = false } = options;

  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    const message =
      (data as { error?: string })?.error ??
      `Request failed with status ${res.status}`;
    throw new ApiError(message, res.status);
  }

  return data as T;
}

export const api = {
  async listProducts(opts: { category?: string; q?: string } = {}): Promise<Product[]> {
    const params = new URLSearchParams();
    if (opts.category) params.set('category', opts.category);
    if (opts.q) params.set('q', opts.q);
    const qs = params.toString();
    return request<Product[]>(`/products${qs ? `?${qs}` : ''}`);
  },

  async getProduct(slug: string): Promise<Product> {
    return request<Product>(`/products/${encodeURIComponent(slug)}`);
  },

  async listCategories(): Promise<Category[]> {
    return request<Category[]>('/categories');
  },

  async getCategory(slug: string): Promise<Category> {
    return request<Category>(`/categories/${encodeURIComponent(slug)}`);
  },

  async login(email: string, password: string): Promise<AuthResult> {
    return request<AuthResult>('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
  },

  async register(name: string, email: string, password: string): Promise<AuthResult> {
    return request<AuthResult>('/auth/register', {
      method: 'POST',
      body: { name, email, password },
    });
  },

  async me(): Promise<User> {
    return request<{ user: User }>('/auth/me', { auth: true }).then((r) => r.user);
  },

  async createOrder(items: { productId: string; quantity: number }[]): Promise<Order> {
    return request<Order>('/orders', { method: 'POST', body: { items }, auth: true });
  },

  async listOrders(): Promise<Order[]> {
    return request<Order[]>('/orders', { auth: true });
  },

  async getOrder(id: string): Promise<Order> {
    return request<Order>(`/orders/${encodeURIComponent(id)}`, { auth: true });
  },
};

/** Format a minor-unit price as a currency string. */
export function formatPrice(value: number): string {
  const currency = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  return currency.format(value / 100);
}

/** Snapshot an order's line items into a cart-like structure. */
export function orderLines(order: Order): (OrderItem & { subtotal: number })[] {
  return order.items.map((item) => ({
    ...item,
    subtotal: item.price * item.quantity,
  }));
}