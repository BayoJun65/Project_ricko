import { Hono } from "hono";
import { getCategoryBySlug, listCategories } from "../services/category.service.js";

export const categoriesRoute = new Hono();

// GET /api/categories -> all categories with active-product counts
categoriesRoute.get("/", async (c) => {
  const categories = await listCategories();
  return c.json(categories);
});

// GET /api/categories/:slug -> category with its active products
categoriesRoute.get("/:slug", async (c) => {
  const { slug } = c.req.param();

  const category = await getCategoryBySlug(slug);
  if (!category) {
    return c.json({ error: "Category not found" }, 404);
  }

  return c.json(category);
});