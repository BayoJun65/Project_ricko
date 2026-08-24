import { serve } from "@hono/node-server";
import { Hono } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { cors } from "hono/cors";
import { prisma } from "./lib/prisma.js";
import { productsRoute } from "./routes/products.js";
import { categoriesRoute } from "./routes/categories.js";
import { authRoute } from "./routes/auth.js";
import { ordersRoute } from "./routes/orders.js";

const app = new Hono();

// Allow the Vite dev server (http://localhost:5173) to call this API.
app.use("*", cors({ origin: "*" }));

app.get("/health", (c) => c.json({ status: "ok" }));

app.route("/api/auth", authRoute);
app.route("/api/products", productsRoute);
app.route("/api/categories", categoriesRoute);
app.route("/api/orders", ordersRoute);

app.notFound((c) => c.json({ error: "Not found" }, 404));

// Services throw errors with an optional `status`; map those to real HTTP codes.
app.onError((err, c) => {
  const status = Math.max(400, Math.min(599, (err as { status?: number }).status ?? 500));
  if (status >= 500) console.error("Unhandled error:", err);
  return c.json(
    { error: err instanceof Error ? err.message : "Internal server error" },
    status as ContentfulStatusCode,
  );
});

const port = Number(process.env["PORT"] ?? 3000);

console.log(`🌱 Ricko Watch API listening on http://localhost:${port}`);

const server = serve({ fetch: app.fetch, port });

function shutdown() {
  server.close(() => {
    void prisma
      .$disconnect()
      .catch(() => undefined)
      .finally(() => process.exit(0));
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);