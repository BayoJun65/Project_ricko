import { prisma } from "../lib/prisma.js";

export interface ProductListOptions {
  category?: string;
  q?: string;
}

export async function listProducts(opts: ProductListOptions = {}) {
  const { category, q } = opts;

  return prisma.product.findMany({
    where: {
      isActive: true,
      ...(category ? { category: { slug: category } } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q } },
              { description: { contains: q } },
              { sku: { contains: q } },
            ],
          }
        : {}),
    },
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getProductBySlug(slug: string) {
  return prisma.product.findFirst({
    where: { slug, isActive: true },
    include: { category: true },
  });
}