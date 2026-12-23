"use client";

import { maxQuantity, stockState, type CartItem } from "../lib";
import { useCartMutations } from "./use-cart";

/** Aturan satu baris keranjang, dipakai bersama oleh daftar HP dan tabel desktop. */
export function useCartRow(item: CartItem) {
  const { setQuantity, remove } = useCartMutations();
  const stock = stockState(item);
  const unavailable = stock.kind === "habis";
  const busy =
    (setQuantity.isPending && setQuantity.variables?.productId === item.productId) ||
    (remove.isPending && remove.variables?.productId === item.productId);

  const notice: { tone: "error" | "warning"; text: string } | null =
    unavailable || stock.kind === "kurang"
      ? { tone: "error", text: stock.label }
      : item.condition === "bekas" && item.available <= 1
        ? { tone: "warning", text: "Barang bekas, stok hanya 1 unit. Jumlah tidak bisa ditambah." }
        : null;

  return {
    unavailable,
    busy,
    notice,
    canDecrease: !busy && !unavailable && item.quantity > 1,
    canIncrease: !busy && !unavailable && item.quantity < maxQuantity(item),
    changeQuantity: (quantity: number) => setQuantity.mutate({ productId: item.productId, quantity }),
    remove: () => remove.mutate({ productId: item.productId }),
  };
}

export type CartRow = ReturnType<typeof useCartRow>;
