import { useCallback, useState } from 'react';
import { api, clearToken, formatPrice, getToken, setToken } from '../api/client.ts';
import type { CartItem, User } from '../types.ts';

export interface AuthState {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const CURRENT_USER_KEY = 'rickowatch_user';

export function useAuth(): AuthState {
  const [user, setUser] = useState<User | null>(() => {
    if (!getToken()) return null;
    try {
      return JSON.parse(localStorage.getItem(CURRENT_USER_KEY) ?? 'null') as User;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  const persist = useCallback((result: { token: string; user: User }) => {
    setToken(result.token);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(result.user));
    setUser(result.user);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      setLoading(true);
      try {
        persist(await api.login(email, password));
      } finally {
        setLoading(false);
      }
    },
    [persist],
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      setLoading(true);
      try {
        persist(await api.register(name, email, password));
      } finally {
        setLoading(false);
      }
    },
    [persist],
  );

  const logout = useCallback(() => {
    clearToken();
    localStorage.removeItem(CURRENT_USER_KEY);
    setUser(null);
  }, []);

  return {
    user,
    loading,
    isAuthenticated: user !== null && Boolean(getToken()),
    login,
    register,
    logout,
  };
}

// ---- Cart -----------------------------------------------------------------

const CART_KEY = 'rickowatch_cart';

export interface CartState {
  items: CartItem[];
  count: number;
  subtotal: number;
  add: (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

export function useCart(): CartState {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) ?? '[]') as CartItem[];
    } catch {
      return [];
    }
  });

  const save = (next: CartItem[]) => {
    setItems(next);
    localStorage.setItem(CART_KEY, JSON.stringify(next));
  };

  const add = (product: Omit<CartItem, 'quantity'> & { quantity?: number }) => {
    const qty = product.quantity ?? 1;
    const existing = items.find((i) => i.productId === product.productId);
    if (existing) {
      save(
        items.map((i) =>
          i.productId === product.productId
            ? { ...i, quantity: Math.min(i.quantity + qty, i.snapshot.stock) }
            : i,
        ),
      );
    } else {
      const line: CartItem = {
        productId: product.productId,
        quantity: Math.min(qty, product.snapshot.stock),
        snapshot: product.snapshot,
      };
      save([...items, line]);
    }
  };

  const updateQuantity = (productId: string, quantity: number) => {
    save(
      items.map((i) =>
        i.productId === productId
          ? { ...i, quantity: Math.max(1, Math.min(quantity, i.snapshot.stock)) }
          : i,
      ),
    );
  };

  const remove = (productId: string) => {
    save(items.filter((i) => i.productId !== productId));
  };

  const clear = () => {
    save([]);
  };

  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.snapshot.price * i.quantity, 0);

  return { items, count, subtotal, add, updateQuantity, remove, clear };
}

export { formatPrice as formatMoney };