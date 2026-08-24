// Shared domain types mirroring the backend API response shapes.

export type UserRole = "CUSTOMER" | "ADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { products: number };
  products?: Product[];
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number; // minor units (cents)
  sku: string;
  stock: number;
  isActive: boolean;
  imageUrl: string | null;
  categoryId: string;
  category: Category;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  product?: { id: string; name: string; slug: string };
}

export type OrderStatus = "PENDING" | "PAID" | "CANCELLED";

export interface Order {
  id: string;
  userId: string;
  status: OrderStatus;
  total: number;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
  user?: { id: string; name: string; email: string };
}

export interface AuthResult {
  token: string;
  user: User;
}

// Client-side cart line. Backend orders accept { productId, quantity }[].
export interface CartItem {
  productId: string;
  quantity: number;
  snapshot: {
    name: string;
    slug: string;
    price: number;
    sku: string;
    stock: number;
    imageUrl: string | null;
    category: { name: string; slug: string };
  };
}

export interface ApiErrorBody {
  error?: string;
}
