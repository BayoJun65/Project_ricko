import { prisma } from "../lib/prisma.js";

export interface OrderItemInput {
  productId: string;
  quantity: number;
}

export interface CreateOrderInput {
  userId: string;
  items: OrderItemInput[];
}

function httpError(message: string, status: number): Error & { status: number } {
  return Object.assign(new Error(message), { status });
}

// Creates a PENDING order, validates stock, snapshots name/price, and decrements inventory.
// Runs in a transaction so the order and stock adjustments are atomic.
export async function createOrder(input: CreateOrderInput) {
  const { userId, items } = input;

  if (!Array.isArray(items) || items.length === 0) {
    throw httpError("Cart must contain at least one item", 400);
  }

  // Validate + normalize quantities (integers >= 1)
  const normalized = items.map((item) => {
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw httpError(`Invalid quantity for product ${item.productId}`, 400);
    }
    return { productId: item.productId, quantity };
  });

  // Merge duplicate productIds into a single line
  const merged = new Map<string, number>();
  for (const item of normalized) {
    merged.set(item.productId, (merged.get(item.productId) ?? 0) + item.quantity);
  }

  const order = await prisma.$transaction(async (tx) => {
    const products = await tx.product.findMany({
      where: { id: { in: [...merged.keys()] }, isActive: true },
    });

    const byId = new Map(products.map((p) => [p.id, p]));

    const orderItems = [...merged.entries()].map(([productId, quantity]) => {
      const product = byId.get(productId);
      if (!product) {
        throw httpError(`Product not found or inactive: ${productId}`, 400);
      }
      if (product.stock < quantity) {
        throw httpError(`Insufficient stock for ${product.name}`, 409);
      }
      return {
        productId: product.id,
        productName: product.name,
        price: product.price,
        quantity,
      };
    });

    const total = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const created = await tx.order.create({
      data: {
        userId,
        status: "PENDING",
        total,
        items: { create: orderItems },
      },
      include: { items: true },
    });

    // Decrement stock for each purchased product
    for (const item of orderItems) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    return created;
  });

  return order;
}

export async function listOrdersForUser(userId: string, role: string) {
  return prisma.order.findMany({
    where: role === "ADMIN" ? {} : { userId },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getOrderById(orderId: string, userId: string, role: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: { include: { product: { select: { id: true, name: true, slug: true } } } },
      user: { select: { id: true, name: true, email: true } },
    },
  });

  if (!order) throw httpError("Order not found", 404);
  if (order.userId !== userId && role !== "ADMIN") {
    throw httpError("Forbidden", 403);
  }

  return order;
}