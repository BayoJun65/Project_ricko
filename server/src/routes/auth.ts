import { Hono } from "hono";
import { jwt } from "hono/jwt";
import { prisma } from "../lib/prisma.js";
import { loginService, registerService, type TokenPayload } from "../services/auth.service.js";

export const authRoute = new Hono();

const JWT_SECRET = process.env["JWT_SECRET"] ?? "dev-secret-change-me";

function bodyError(message: string) {
  return { error: message };
}

// POST /api/auth/register
authRoute.post("/register", async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body || typeof body.name !== "string" || typeof body.email !== "string" || typeof body.password !== "string") {
    return c.json(bodyError("name, email and password are required"), 400);
  }

  const name = body.name.trim();
  const email = body.email.trim().toLowerCase();
  if (!name || !email || body.password.length < 6) {
    return c.json(bodyError("Valid name, email and a password of at least 6 characters are required"), 400);
  }

  const result = await registerService({ name, email, password: body.password });
  return c.json(result, 201);
});

// POST /api/auth/login
authRoute.post("/login", async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body || typeof body.email !== "string" || typeof body.password !== "string") {
    return c.json(bodyError("email and password are required"), 400);
  }

  const email = body.email.trim().toLowerCase();
  const result = await loginService({ email, password: body.password });
  return c.json(result);
});

// GET /api/auth/logout (stateless JWT -> nothing to invalidate server-side)
authRoute.get("/logout", async (c) => {
  return c.json({ ok: true });
});

// GET /api/auth/me
authRoute.get("/me", jwt({ secret: JWT_SECRET, alg: "HS256" }), async (c) => {
  const payload = c.get("jwtPayload") as TokenPayload;
  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, name: true, email: true, role: true },
  });

  if (!user) return c.json({ error: "User not found" }, 404);
  return c.json({ user });
});