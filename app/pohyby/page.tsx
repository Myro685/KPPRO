import { inputClass } from "@/app/_components/fields";
import { MovementTable } from "@/app/_components/MovementTable";
import { Card, PageHeader } from "@/app/_components/ui";
import { numberParam, stringParam } from "@/app/_lib/format";
import { MOVEMENT_TYPE_LABELS, type MovementType } from "@/lib/domain/stock";
import { listProductOptions, listWarehouses } from "@/lib/services/catalogService";
import { listMovements } from "@/lib/services/stockService";

export default async function MovementsPage({ searchParams }: PageProps<"/pohyby">) {
  const params = await searchParams;
  const productId = numberParam(params.produkt);
  const warehouseId = numberParam(params.sklad);
  const typeParam = stringParam(params.typ);
  const type = typeParam && typeParam in MOVEMENT_TYPE_LABELS ? (typeParam as MovementType) : undefined;

  const [movements, products, warehouses] = await Promise.all([
    listMovements({ productId, warehouseId, type }),
    listProductOptions(),
    listWarehouses(),
  ]);

  return (
    <>
      <PageHeader title="Pohyby zásob">
        Kniha všech změn stavu: příjmy, výdeje k objednávkám, přesuny a inventury. Záznamy se nikdy nemažou.
      </PageHeader>
      <Card>
        <form className="mb-4 flex flex-wrap gap-2">
          <select name="produkt" defaultValue={productId ?? ""} className={`${inputClass} mt-0 max-w-xs`}>
            <option value="">Všechny produkty</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.name} ({p.code})</option>
            ))}
          </select>
          <select name="sklad" defaultValue={warehouseId ?? ""} className={`${inputClass} mt-0 max-w-48`}>
            <option value="">Všechny sklady</option>
            {warehouses.map((w) => (
              <option key={w.id} value={w.id}>{w.name}</option>
            ))}
          </select>
          <select name="typ" defaultValue={type ?? ""} className={`${inputClass} mt-0 max-w-48`}>
            <option value="">Všechny typy</option>
            {Object.entries(MOVEMENT_TYPE_LABELS).map(([k, label]) => (
              <option key={k} value={k}>{label}</option>
            ))}
          </select>
          <button className="rounded-xs border border-neutral-300 bg-white px-4 py-2 text-sm hover:bg-neutral-50">Filtrovat</button>
        </form>
        <MovementTable movements={movements} />
      </Card>
    </>
  );
}
