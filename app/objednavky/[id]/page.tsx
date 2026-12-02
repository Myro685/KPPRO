import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, SubmitButton } from "@/app/_components/ActionForm";
import { inputClass } from "@/app/_components/fields";
import { MovementTable } from "@/app/_components/MovementTable";
import { Card, PageHeader, StatusBadge, Table } from "@/app/_components/ui";
import { formatDateTime, formatMoney, numberParam } from "@/app/_lib/format";
import { NotFoundError } from "@/lib/domain/errors";
import { listProductOptions } from "@/lib/services/catalogService";
import { getOrderDetail } from "@/lib/services/orderService";
import { addItemAction, cancelOrderAction, changeItemAction, payOrderAction, shipOrderAction } from "../actions";

export default async function OrderDetailPage({ params }: PageProps<"/objednavky/[id]">) {
  const id = numberParam((await params).id);
  if (!id) notFound();
  const detail = await getOrderDetail(id).catch((e) => {
    if (e instanceof NotFoundError) notFound();
    throw e;
  });
  const { order, customer, items, movements, total, actions } = detail;
  const products = actions.canEdit ? await listProductOptions() : [];
  const shipped = order.status === "SHIPPED";

  return (
    <>
      <PageHeader title={`Objednávka #${order.id}`} actions={<StatusBadge status={order.status} />}>
        Zákazník:{" "}
        <Link href={`/zakaznici/${customer.id}`} className="font-medium hover:underline">
          {customer.firstName} {customer.lastName}
        </Link>{" "}
        · {customer.email}
      </PageHeader>

      {(actions.canPay || actions.canShip || actions.canCancel) && (
        <div className="mb-6 flex flex-wrap gap-2">
          {actions.canPay && (
            <ActionForm action={payOrderAction.bind(null, id)} className="">
              <SubmitButton variant="secondary">Označit jako zaplacenou</SubmitButton>
            </ActionForm>
          )}
          {actions.canShip && (
            <ActionForm
              action={shipOrderAction.bind(null, id)}
              className=""
              confirmMessage={order.status === "NEW" ? "Objednávka není zaplacená. Expedovat na dobírku?" : undefined}
            >
              <SubmitButton>Expedovat</SubmitButton>
            </ActionForm>
          )}
          {actions.canCancel && (
            <ActionForm action={cancelOrderAction.bind(null, id)} className="" confirmMessage="Opravdu zrušit objednávku? Rezervované zboží se uvolní.">
              <SubmitButton variant="danger">Zrušit objednávku</SubmitButton>
            </ActionForm>
          )}
        </div>
      )}

      <div className="mb-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card title="Položky">
            <Table>
              <thead>
                <tr>
                  <th>Produkt</th>
                  <th>{shipped ? "Vydáno ze skladu" : "Rezervováno ve skladu"}</th>
                  <th className="text-right">Cena/ks</th>
                  <th className="text-right">Množství</th>
                  <th className="text-right">Celkem</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <Link href={`/produkty/${item.productId}`} className="font-medium hover:underline">{item.productName}</Link>
                      <div className="font-mono text-xs text-stone-500">{item.productCode}</div>
                    </td>
                    <td className="text-sm">
                      {item.allocations.map((a) => (
                        <div key={a.id}>{a.warehouseName}: {a.quantity} ks</div>
                      ))}
                    </td>
                    <td className="text-right">{formatMoney(item.unitPrice)}</td>
                    <td className="text-right">
                      {actions.canEdit ? (
                        <ActionForm action={changeItemAction.bind(null, id, item.id)} className="flex flex-col items-end gap-1">
                          <div className="flex items-center justify-end gap-1">
                            <input name="quantity" type="number" min={0} defaultValue={item.quantity} aria-label="Množství" className={`${inputClass} mt-0 w-20`} />
                            <SubmitButton variant="secondary">Změnit</SubmitButton>
                          </div>
                        </ActionForm>
                      ) : (
                        item.quantity
                      )}
                    </td>
                    <td className="text-right">{formatMoney(item.quantity * item.unitPrice)}</td>
                  </tr>
                ))}
                <tr className="font-semibold">
                  <td colSpan={4}>Celkem</td>
                  <td className="text-right">{formatMoney(total)}</td>
                </tr>
              </tbody>
            </Table>
            {actions.canEdit && (
              <p className="mt-2 text-xs text-stone-500">
                Množství 0 položku odebere. Cena položky zůstává ta, za kterou byla objednána.
              </p>
            )}
          </Card>
        </div>
        <Card title="Průběh">
          <dl className="space-y-1 text-sm">
            <div><dt className="inline text-stone-500">Vytvořena: </dt><dd className="inline">{formatDateTime(order.createdAt)}</dd></div>
            <div><dt className="inline text-stone-500">Zaplacena: </dt><dd className="inline">{formatDateTime(order.paidAt)}</dd></div>
            <div><dt className="inline text-stone-500">Expedována: </dt><dd className="inline">{formatDateTime(order.shippedAt)}</dd></div>
            {order.cancelledAt && (
              <div><dt className="inline text-stone-500">Zrušena: </dt><dd className="inline">{formatDateTime(order.cancelledAt)}</dd></div>
            )}
          </dl>
          {order.note && <p className="mt-3 rounded bg-stone-100 p-2 text-sm">{order.note}</p>}
        </Card>
      </div>

      {actions.canEdit && (
        <div className="mb-6">
          <Card title="Přidat položku">
            <ActionForm action={addItemAction.bind(null, id)} className="flex flex-wrap items-start gap-2">
              <select name="productId" aria-label="Produkt" className={`${inputClass} mt-0 max-w-md`} defaultValue="">
                <option value="">— vyberte produkt —</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({p.code}) – {formatMoney(p.salePrice)}</option>
                ))}
              </select>
              <input name="quantity" type="number" min={1} defaultValue={1} aria-label="Množství" className={`${inputClass} mt-0 w-24`} />
              <SubmitButton>Přidat</SubmitButton>
            </ActionForm>
          </Card>
        </div>
      )}

      {shipped && (
        <Card title="Výdeje ze skladu">
          <MovementTable movements={movements} />
        </Card>
      )}
    </>
  );
}
