import { Hono } from "hono";
import { jwt } from "hono/jwt";
import { createOrder, getOrderById, listOrdersForUser } from "../services/order.service.js";
import type { TokenPayload } from "../services/auth.service.js";

export const ordersRoute = new Hono();

const JWT_SECRET = process.env["JWT_SECRET"] ?? "dev-secret-change-me";

ordersRoute.use("*", jwt({ secret: JWT_SECRET, alg: "HS256" }));

// POST /api/orders  -> checkout current cart (no payment gateway yet)
ordersRoute.post("/", async (c) => {
  const payload = c.get("jwtPayload") as TokenPayload;
  const body = await c.req.json().catch(() => null);

  if (!body || !Array.isArray(body.items)) {
    return c.json({ error: "items[] is required" }, 400);
  }

  const order = await createOrder({
    userId: payload.sub,
    items: body.items.map((item: { productId?: unknown; quantity?: unknown }) => ({
      productId: String(item.productId ?? ""),
      quantity: Number(item.quantity ?? 0),
    })),
  });

  return c.json(order, 201);
});

// GET /api/orders -> list my orders (ADMIN sees all)
ordersRoute.get("/", async (c) => {
  const payload = c.get("jwtPayload") as TokenPayload;
  const orders = await listOrdersForUser(payload.sub, payload.role);
  return c.json(orders);
});

// GET /api/orders/:id -> single order (owner or ADMIN)
ordersRoute.get("/:id", async (c) => {
  const payload = c.get("jwtPayload") as TokenPayload;
  const order = await getOrderById(c.req.param("id"), payload.sub, payload.role);
  return c.json(order);
});