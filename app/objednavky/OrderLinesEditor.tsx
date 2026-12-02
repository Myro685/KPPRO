"use client";

import { useState } from "react";
import { inputClass } from "@/app/_components/fields";
import { Alert, Close, Plus } from "@/app/_components/icons";
import { buttonBase, buttonStyles } from "@/app/_components/ui";
import { formatMoney } from "@/app/_lib/format";

export interface ProductOption {
  id: number;
  code: string;
  name: string;
  salePrice: number;
  free: number;
}

interface Line {
  key: number;
  productId: string;
  quantity: string;
}

/**
 * Řádky nové objednávky. Ukazuje volné množství, aby recepce hned viděla, co jde prodat.
 * Skutečná kontrola zásob ale probíhá na serveru při uložení (v transakci se zámkem).
 */
export function OrderLinesEditor({ products }: { products: ProductOption[] }) {
  const [lines, setLines] = useState<Line[]>([{ key: 1, productId: "", quantity: "1" }]);
  const byId = new Map(products.map((p) => [String(p.id), p]));

  const update = (key: number, patch: Partial<Line>) =>
    setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...patch } : l)));

  const total = lines.reduce((sum, l) => {
    const p = byId.get(l.productId);
    return p ? sum + p.salePrice * (Number(l.quantity) || 0) : sum;
  }, 0);

  return (
    <div className="space-y-2">
      {lines.map((line) => {
        const p = byId.get(line.productId);
        const over = p && Number(line.quantity) > p.free;
        return (
          <div key={line.key} className="flex flex-wrap items-center gap-2 rounded-xs border border-neutral-200 p-2">
            <select
              name="productId"
              aria-label="Produkt"
              value={line.productId}
              onChange={(e) => update(line.key, { productId: e.target.value })}
              className={`${inputClass} mt-0 min-w-0 flex-1 basis-64`}
            >
              <option value="">— vyberte produkt —</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.code}) – volných {p.free} ks
                </option>
              ))}
            </select>
            <input
              name="quantity"
              type="number"
              min={1}
              aria-label="Množství"
              value={line.quantity}
              onChange={(e) => update(line.key, { quantity: e.target.value })}
              className={`${inputClass} mt-0 w-24!`}
            />
            <span className="w-28 text-right font-bold">{p ? formatMoney(p.salePrice * (Number(line.quantity) || 0)) : ""}</span>
            <button
              type="button"
              onClick={() => setLines((ls) => (ls.length > 1 ? ls.filter((l) => l.key !== line.key) : ls))}
              className="inline-grid size-10 place-items-center rounded-xs text-bad-ink hover:bg-bad/10"
              aria-label="Odebrat řádek"
            >
              <Close className="size-5" />
            </button>
            {over && (
              <p className="flex w-full items-center gap-1.5 text-sm font-bold text-warn-ink">
                <Alert className="size-4" />
                Pozor: volných je jen {p.free} ks, objednávka bude odmítnuta.
              </p>
            )}
          </div>
        );
      })}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setLines((ls) => [...ls, { key: Math.max(...ls.map((l) => l.key)) + 1, productId: "", quantity: "1" }])}
          className={`${buttonBase} ${buttonStyles.secondary}`}
        >
          <Plus className="size-4" />
          Přidat položku
        </button>
        <span className="text-lg">
          Celkem: <b>{formatMoney(total)}</b>
        </span>
      </div>
    </div>
  );
}
