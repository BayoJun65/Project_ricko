import "dotenv/config";
import bcrypt from "bcrypt";
import { sign, verify } from "hono/jwt";
import type { User } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

const JWT_SECRET = process.env["JWT_SECRET"] ?? "dev-secret-change-me";

export type SafeUser = Pick<User, "id" | "name" | "email" | "role">;

export interface AuthResult {
  token: string;
  user: SafeUser;
}

// hono/jwt requires an index signature to match its JwtPayload type
export type TokenPayload = {
  sub: string;
  role: string;
} & { [key: string]: unknown };

const BCRYPT_ROUNDS = 12;

function toSafeUser(user: User): SafeUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export function signToken(user: SafeUser): Promise<string> {
  const payload: TokenPayload = {
    sub: user.id,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60, // 7 days
  };
  return sign(payload, JWT_SECRET, "HS256");
}

export async function verifyToken(token: string): Promise<TokenPayload> {
  return (await verify(token, JWT_SECRET, "HS256")) as TokenPayload;
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_ROUNDS);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

async function makeAuthResult(user: User) {
  const safe = toSafeUser(user);
  const token = await signToken(safe);
  return { token, user: safe };
}

function httpError(message: string, status: number): Error & { status: number } {
  return Object.assign(new Error(message), { status });
}

export async function registerService(input: {
  name: string;
  email: string;
  password: string;
}) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw httpError("Email already registered", 409);

  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash,
      role: "CUSTOMER",
    },
  });

  return await makeAuthResult(user);
}

export async function loginService(input: { email: string; password: string }) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user) throw httpError("Invalid credentials", 401);

  const ok = await verifyPassword(input.password, user.passwordHash);
  if (!ok) throw httpError("Invalid credentials", 401);

  return await makeAuthResult(user);
}