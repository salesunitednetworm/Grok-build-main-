import { NextResponse } from "next/server";
import {
  SELLER_COOKIE,
  createSellerSession,
  localDemoDeskEnabled,
  passcodeAccepted,
  sellerCookieOptions,
  sellerKeyConfigured,
} from "@/lib/admin-auth";
import { cleanText } from "@/lib/validation";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!rateLimit(clientKey(request, "seller-session"), 12, 60_000)) {
    return NextResponse.json({ error: "Too many unlock attempts. Wait a minute and try again." }, { status: 429 });
  }
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Send the passcode as JSON." }, { status: 400 });
  }

  const demo = body.demo === true;
  if (demo) {
    if (!localDemoDeskEnabled()) {
      return NextResponse.json({ error: "Demo desk unlock is not available." }, { status: 403 });
    }
  } else {
    if (!sellerKeyConfigured()) {
      return NextResponse.json({ error: "Seller desk is locked until the seller key is set." }, { status: 403 });
    }
    const passcode = cleanText(body.passcode, 200);
    if (!passcodeAccepted(passcode)) {
      return NextResponse.json({ error: "That seller key was not accepted." }, { status: 401 });
    }
  }

  const token = await createSellerSession();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SELLER_COOKIE, token, await sellerCookieOptions());
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SELLER_COOKIE, "", {
    ...(await sellerCookieOptions()),
    maxAge: 0,
  });
  return response;
}
