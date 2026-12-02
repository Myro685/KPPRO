import Link from "next/link";
import { formatChange, formatDateTime } from "@/app/_lib/format";
import { MOVEMENT_TYPE_LABELS, type MovementType } from "@/lib/domain/stock";
import { Empty, Table } from "./ui";

export interface MovementRow {
  id: number;
  createdAt: Date;
  type: MovementType;
  quantityChange: number;
  balanceAfter: number;
  note: string | null;
  orderId: number | null;
  productId: number;
  productCode: string;
  productName: string;
  warehouseName: string;
}

/** Kniha pohybů: kdy, kde, kolik a proč se stav změnil. */
export function MovementTable({ movements, hideProduct }: { movements: MovementRow[]; hideProduct?: boolean }) {
  if (movements.length === 0) return <Empty>Žádné pohyby.</Empty>;
  return (
    <Table>
      <thead>
        <tr>
          <th>Kdy</th>
          {!hideProduct && <th>Produkt</th>}
          <th>Sklad</th>
          <th>Typ</th>
          <th className="text-right">Změna</th>
          <th className="text-right">Stav po</th>
          <th>Důvod</th>
        </tr>
      </thead>
      <tbody>
        {movements.map((m) => (
          <tr key={m.id}>
            <td className="whitespace-nowrap">{formatDateTime(m.createdAt)}</td>
            {!hideProduct && (
              <td>
                <Link href={`/produkty/${m.productId}`} className="hover:underline">{m.productName}</Link>
                <div className="text-sm text-neutral-700">{m.productCode}</div>
              </td>
            )}
            <td>{m.warehouseName}</td>
            <td>{MOVEMENT_TYPE_LABELS[m.type]}</td>
            <td className={`text-right font-bold ${m.quantityChange < 0 ? "text-bad-ink" : "text-good-ink"}`}>
              {formatChange(m.quantityChange)}
            </td>
            <td className="text-right">{m.balanceAfter}</td>
            <td className="text-neutral-600">
              {m.orderId && (
                <Link href={`/objednavky/${m.orderId}`} className="mr-1 font-bold text-ink underline decoration-1 hover:decoration-2">
                  Obj. #{m.orderId}
                </Link>
              )}
              {m.note}
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
