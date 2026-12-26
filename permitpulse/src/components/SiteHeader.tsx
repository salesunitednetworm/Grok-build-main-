"use client";

import Link from "next/link";
import { useCart } from "./cart-context";

export function SiteHeader({ onOpenCart }: { onOpenCart?: () => void }) {
  const cart = useCart();
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[rgba(7,17,28,0.88)] backdrop-blur">
      <div className="shell flex items-center justify-between gap-3 py-3">
        <Link href="/" className="flex items-center gap-3 no-underline">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--emerald)] text-sm font-black text-[#062016]">
            PP
          </span>
          <span>
            <span className="block text-sm font-bold tracking-wide">PermitPulse</span>
            <span className="block text-xs text-[var(--muted)]">HELP Technologies LLC</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-5 text-sm text-[var(--muted)] md:flex">
          <Link href="/#inventory">Inventory</Link>
          <Link href="/#builder">Pack builder</Link>
          <Link href="/#method">How files are built</Link>
          <Link href="/admin">Seller desk</Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/admin" className="btn btn-ghost header-desk-mobile" style={{ minHeight: 40, padding: "0 12px" }}>
            Desk
          </Link>
          {onOpenCart ? (
            <button className="btn btn-primary" type="button" onClick={onOpenCart}>
              Cart · {cart.lines.length}
            </button>
          ) : (
            <Link href="/checkout" className="btn btn-primary">
              Cart · {cart.lines.length}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
