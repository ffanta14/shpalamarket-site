import { useCallback, useEffect, useMemo, useState } from "react";
import { findProduct, type Product } from "@shared/catalog";

const STORAGE_KEY = "shpalamarket-cart";
export const MAX_QUANTITY = 10000;

export type CartLine = { product: Product; quantity: number };
type StoredItem = { id: string; quantity: number };

export const clampQuantity = (value: number) =>
  Math.min(MAX_QUANTITY, Math.max(1, Math.round(Number.isFinite(value) ? value : 1)));

function loadCart(): StoredItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is StoredItem =>
          !!item && typeof item.id === "string" && typeof item.quantity === "number" && !!findProduct(item.id),
      )
      .map((item) => ({ id: item.id, quantity: clampQuantity(item.quantity) }));
  } catch {
    return [];
  }
}

/** Кошик, що зберігається в браузері між візитами */
export function useCart() {
  const [items, setItems] = useState<StoredItem[]>(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* приватний режим або переповнене сховище — кошик просто не збережеться */
    }
  }, [items]);

  const lines = useMemo<CartLine[]>(
    () =>
      items.flatMap((item) => {
        const product = findProduct(item.id);
        return product ? [{ product, quantity: item.quantity }] : [];
      }),
    [items],
  );

  const total = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const pieces = lines.reduce((sum, line) => sum + line.quantity, 0);

  const add = useCallback((id: string, quantity = 1) => {
    setItems((current) => {
      const existing = current.find((item) => item.id === id);
      if (existing) {
        return current.map((item) =>
          item.id === id ? { ...item, quantity: clampQuantity(item.quantity + quantity) } : item,
        );
      }
      return [...current, { id, quantity: clampQuantity(quantity) }];
    });
  }, []);

  const setQuantity = useCallback((id: string, quantity: number) => {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, quantity: clampQuantity(quantity) } : item)),
    );
  }, []);

  const remove = useCallback((id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const quantityOf = useCallback(
    (id: string) => items.find((item) => item.id === id)?.quantity ?? 0,
    [items],
  );

  return { items, lines, total, pieces, add, setQuantity, remove, clear, quantityOf };
}

export type Cart = ReturnType<typeof useCart>;
