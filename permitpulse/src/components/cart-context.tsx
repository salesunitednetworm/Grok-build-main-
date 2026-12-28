"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getCounty } from "@/lib/inventory";
import { canSellStarter, priceCartLine, type CartLine, type LockMode, type PackKind } from "@/lib/pricing";

const STORAGE_KEY = "permitpulse-cart";

type CartContextValue = {
  lines: CartLine[];
  lockMode: LockMode;
  setLockMode: (mode: LockMode) => void;
  addLine: (countyId: string, kind: PackKind, leads: number) => string | null;
  updateQuantity: (countyId: string, leads: number) => void;
  removeLine: (countyId: string) => void;
  clear: () => void;
  subtotalCents: number;
  leadCount: number;
  ready: boolean;
};

const CartContext = createContext<CartContextValue | null>(null);

function reprice(lines: CartLine[], lockMode: LockMode): CartLine[] {
  return lines
    .map((line) => {
      const county = getCounty(line.countyId);
      if (!county) return null;
      return priceCartLine(county, {
        countyId: line.countyId,
        kind: line.requestedKind ?? line.kind,
        leads: line.requestedLeads ?? line.leads,
        lockMode,
      });
    })
    .filter((line): line is CartLine => line !== null);
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [lockMode, setLockModeState] = useState<LockMode>("standard");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { lines?: CartLine[]; lockMode?: LockMode };
        const mode = parsed.lockMode === "exclusive" ? "exclusive" : "standard";
        setLockModeState(mode);
        setLines(reprice(parsed.lines ?? [], mode));
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ lines, lockMode }));
  }, [lines, lockMode, ready]);

  const value = useMemo<CartContextValue>(() => {
    return {
      lines,
      lockMode,
      setLockMode: (mode) => {
        setLockModeState(mode);
        setLines((current) => reprice(current, mode));
      },
      addLine: (countyId, kind, leads) => {
        const county = getCounty(countyId);
        if (!county) return "County not found.";
        if (lines.some((line) => line.trade !== county.trade)) {
          return "Keep HVAC, roofing, and solar in separate orders.";
        }
        const nextMode: LockMode =
          kind === "exclusive" || !canSellStarter(county) ? "exclusive" : lockMode;
        const priced = priceCartLine(county, {
          countyId,
          kind,
          leads,
          lockMode: nextMode,
        });
        if (!priced) return "This county is not available as a phone pack yet.";
        if (nextMode !== lockMode) setLockModeState(nextMode);
        setLines((current) =>
          reprice([...current.filter((line) => line.countyId !== countyId), priced], nextMode),
        );
        return null;
      },
      updateQuantity: (countyId, leads) => {
        setLines((current) =>
          current.map((line) => {
            if (line.countyId !== countyId || line.lockMode === "exclusive") return line;
            const county = getCounty(countyId);
            if (!county) return line;
            return (
              priceCartLine(county, {
                countyId,
                kind: "bundle",
                leads,
                lockMode: "standard",
              }) ?? line
            );
          }),
        );
      },
      removeLine: (countyId) => setLines((current) => current.filter((line) => line.countyId !== countyId)),
      clear: () => setLines([]),
      subtotalCents: lines.reduce((sum, line) => sum + line.totalCents, 0),
      leadCount: lines.reduce((sum, line) => sum + line.leads, 0),
      ready,
    };
  }, [lines, lockMode, ready]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used within CartProvider");
  return value;
}
