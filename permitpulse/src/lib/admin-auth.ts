import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { sql } from "./db";

const COOKIE = "permitpulse_seller";

function published(): boolean {
  return (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
}

export function sellerKeyConfigured(): boolean {
  return (process.env.PERMITPULSE_SELLER_KEY?.trim() ?? "") !== "";
}

export function localDemoDeskEnabled(): boolean {
  return !published() && !sellerKeyConfigured();
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function safeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function passcodeAccepted(passcode: string): boolean {
  const expected = process.env.PERMITPULSE_SELLER_KEY?.trim() ?? "";
  if (expected === "") return false;
  return safeEqual(passcode, expected);
}

export async function createSellerSession(): Promise<string> {
  const token = crypto.randomUUID() + crypto.randomUUID();
  const expires = new Date(Date.now() + 1000 * 60 * 60 * 12).toISOString();
  await sql("insert into seller_sessions (token_hash, expires_at) values ($1, $2)", [
    hashToken(token),
    expires,
  ]);
  return token;
}

export async function sellerCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: Boolean(
      process.env.CURSOR_APP_ID || process.env.VERCEL || process.env.NODE_ENV === "production",
    ),
    path: "/",
    maxAge: 60 * 60 * 12,
  };
}

export async function isSellerAuthenticated(): Promise<boolean> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value ?? "";
  if (!token) return false;
  const rows = await sql<{ token_hash: string }>(
    "select token_hash from seller_sessions where token_hash = $1 and expires_at > now()",
    [hashToken(token)],
  );
  return rows.length > 0;
}

export async function clearSellerSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value ?? "";
  if (token) {
    await sql("delete from seller_sessions where token_hash = $1", [hashToken(token)]);
  }
}

export { COOKIE as SELLER_COOKIE };
