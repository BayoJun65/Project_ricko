import "dotenv/config";
import { PrismaClient, UserRole } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import bcrypt from "bcrypt";

// Prisma 7 requires a driver adapter to connect. We use the libsql adapter
// because it ships prebuilt binaries (no native compilation needed on Windows).
const adapter = new PrismaLibSql({
  url: process.env["DATABASE_URL"] ?? "file:./prisma/dev.db",
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Starting database seed...");

  // --------------------------------------------------
  // Users
  // --------------------------------------------------

  const adminPassword = await bcrypt.hash("Admin123!", 12);
  const testUserPassword = await bcrypt.hash("Test123!", 12);

  const admin = await prisma.user.upsert({
    where: {
      email: "admin@rickowatch.com",
    },
    update: {},
    create: {
      name: "Ricko Watch Admin",
      email: "admin@rickowatch.com",
      passwordHash: adminPassword,
      role: UserRole.ADMIN,
    },
  });

  const testUser = await prisma.user.upsert({
    where: {
      email: "test@rickowatch.com",
    },
    update: {},
    create: {
      name: "Test Customer",
      email: "test@rickowatch.com",
      passwordHash: testUserPassword,
      role: UserRole.CUSTOMER,
    },
  });

  console.log(`Created admin: ${admin.email}`);
  console.log(`Created customer: ${testUser.email}`);

  // --------------------------------------------------
  // Categories
  // --------------------------------------------------

  const categories = await Promise.all([
    prisma.category.upsert({
      where: {
        slug: "luxury",
      },
      update: {},
      create: {
        name: "Luxury Watches",
        slug: "luxury",
        description: "Premium and luxury timepieces.",
      },
    }),

    prisma.category.upsert({
      where: {
        slug: "classic",
      },
      update: {},
      create: {
        name: "Classic Watches",
        slug: "classic",
        description: "Elegant watches for timeless style.",
      },
    }),

    prisma.category.upsert({
      where: {
        slug: "sport",
      },
      update: {},
      create: {
        name: "Sport Watches",
        slug: "sport",
        description: "Durable watches designed for active lifestyles.",
      },
    }),

    prisma.category.upsert({
      where: {
        slug: "smart",
      },
      update: {},
      create: {
        name: "Smart Watches",
        slug: "smart",
        description: "Modern watches with smart features.",
      },
    }),
  ]);

  console.log(`Created ${categories.length} categories`);

  const luxury = categories.find((category) => category.slug === "luxury")!;
  const classic = categories.find((category) => category.slug === "classic")!;
  const sport = categories.find((category) => category.slug === "sport")!;
  const smart = categories.find((category) => category.slug === "smart")!;

  // --------------------------------------------------
  // Products
  // --------------------------------------------------

  const products = [
    {
      name: "Classic Automatic Gold",
      slug: "classic-automatic-gold",
      description: "A sophisticated automatic watch with a gold-tone finish.",
      price: 185000,
      sku: "RW-CLASSIC-001",
      stock: 10,
      imageUrl: "/images/watches/1.jpg",
      categoryId: classic.id,
    },

    {
      name: "Luxury Chronograph",
      slug: "luxury-chronograph",
      description: "A premium chronograph designed for timeless elegance.",
      price: 450000,
      sku: "RW-LUXURY-001",
      stock: 5,
      imageUrl: "/images/watches/2.jpg",
      categoryId: luxury.id,
    },

    {
      name: "Sport Pro Black",
      slug: "sport-pro-black",
      description: "A rugged black sport watch built for everyday adventures.",
      price: 125000,
      sku: "RW-SPORT-001",
      stock: 15,
      imageUrl: "/images/watches/3.jpg",
      categoryId: sport.id,
    },

    {
      name: "Smart Watch X1",
      slug: "smart-watch-x1",
      description: "A modern smartwatch with health and activity tracking.",
      price: 95000,
      sku: "RW-SMART-001",
      stock: 20,
      imageUrl: "/images/watches/4.jpg",
      categoryId: smart.id,
    },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: {
        sku: product.sku,
      },
      update: {
        name: product.name,
        slug: product.slug,
        description: product.description,
        price: product.price,
        stock: product.stock,
        imageUrl: product.imageUrl,
      },
      create: product,
    });
  }

  console.log(`Created ${products.length} products`);

  console.log("✅ Database seed completed!");
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:");
    console.error(error);

    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });