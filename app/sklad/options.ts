import { listProductOptions, listWarehouses } from "@/lib/services/catalogService";

/** Volby pro výběr produktu a skladu ve skladových formulářích. */
export async function stockFormOptions() {
  const [products, warehouses] = await Promise.all([listProductOptions(), listWarehouses()]);
  return {
    products: products.map((p) => ({ value: p.id, label: `${p.name} (${p.code})` })),
    warehouses: warehouses.map((w) => ({ value: w.id, label: w.name })),
  };
}
