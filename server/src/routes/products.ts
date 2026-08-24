import { Hono } from "hono";
import { getProductBySlug, listProducts } from "../services/product.service.js";

export const productsRoute = new Hono();

// GET /api/products?category=classic&q=gold  -> active products, optionally filtered/searched
productsRoute.get("/", async (c) => {
  const category = c.req.query("category") ?? undefined;
  const q = c.req.query("q") ?? undefined;

  const products = await listProducts({ category, q });
  return c.json(products);
});

// GET /api/products/:slug
productsRoute.get("/:slug", async (c) => {
  const { slug } = c.req.param();

  const product = await getProductBySlug(slug);
  if (!product) {
    return c.json({ error: "Product not found" }, 404);
  }

  return c.json(product);
});