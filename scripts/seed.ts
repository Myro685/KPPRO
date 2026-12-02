/*
 * Naplní prázdnou databázi syntetickými testovacími daty. Pokud už v databázi nějaký
 * sklad je, nedělá nic – opakované `docker compose up` tak data nepřepíše.
 *
 * Data jdou přes služby aplikační vrstvy, takže dodržují všechna obchodní pravidla
 * a každý stav zásob má svůj záznam v knize pohybů. Všechna jména a adresy jsou smyšlené.
 */
import { eq } from "drizzle-orm";
import { closeDb, getDb } from "@/lib/db/client";
import { orders as ordersTable, stockMovements } from "@/lib/db/schema";
import * as catalog from "@/lib/services/catalogService";
import * as customers from "@/lib/services/customerService";
import * as orders from "@/lib/services/orderService";
import * as stock from "@/lib/services/stockService";

async function main() {
  if ((await catalog.listWarehouses()).length > 0) {
    console.log("Databáze už obsahuje data, seed se přeskakuje.");
    return;
  }

  const hradec = await catalog.createWarehouse({
    code: "HK",
    name: "Hradec Králové",
    address: "Průmyslová 12, Hradec Králové",
    priority: 1,
  });
  const garaz = await catalog.createWarehouse({
    code: "TR",
    name: "Garáž Třebechovice",
    address: "Za Humny 3, Třebechovice pod Orebem",
    priority: 2,
  });

  const cat: Record<string, number> = {};
  for (const name of [
    "Pro batolata",
    "Hlavolamy",
    "Káči a vlci",
    "Stavebnice",
    "Dárky do 500 Kč",
    "Vánoční sezóna",
    "Venkovní hry",
  ]) {
    cat[name] = (await catalog.createCategory({ name })).id;
  }

  // [kód, název, nákupní cena, prodejní cena, minimum, kategorie, zásoba HK, zásoba garáž]
  const items: [string, string, number, number, number, string[], number, number][] = [
    ["KAC-CER", "Káča klasická – červená", 85, 189, 10, ["Káči a vlci", "Pro batolata", "Dárky do 500 Kč"], 24, 30],
    ["KAC-MOD", "Káča klasická – modrá", 85, 189, 10, ["Káči a vlci", "Pro batolata", "Dárky do 500 Kč"], 6, 5],
    ["KAC-ZEL", "Káča klasická – zelená", 85, 189, 10, ["Káči a vlci", "Pro batolata", "Dárky do 500 Kč"], 3, 0],
    ["VLK-01", "Dřevěný vlk se šňůrkou", 140, 329, 5, ["Káči a vlci", "Dárky do 500 Kč"], 12, 5],
    ["KOS-30", "Kostky přírodní 30 ks", 260, 590, 6, ["Stavebnice", "Pro batolata"], 15, 10],
    ["KOS-60", "Kostky barevné 60 ks", 420, 949, 4, ["Stavebnice"], 8, 6],
    ["HLA-JEZ", "Hlavolam ježek", 60, 149, 8, ["Hlavolamy", "Dárky do 500 Kč"], 40, 0],
    ["HLA-KRY", "Hlavolam krychle 3×3", 95, 229, 8, ["Hlavolamy", "Dárky do 500 Kč"], 4, 2],
    ["HLA-BLU", "Hlavolam bludiště", 180, 399, 5, ["Hlavolamy", "Dárky do 500 Kč"], 9, 0],
    ["NAV-ZVI", "Navlékací zvířátka", 110, 259, 6, ["Pro batolata", "Dárky do 500 Kč"], 18, 4],
    ["TAH-KAC", "Tahací kachnička", 150, 349, 5, ["Pro batolata", "Dárky do 500 Kč"], 2, 1],
    ["BET-SAD", "Betlém – sada figurek", 690, 1490, 2, ["Vánoční sezóna"], 0, 14],
    ["OZD-HVE", "Ozdoba hvězda (5 ks)", 45, 119, 20, ["Vánoční sezóna", "Dárky do 500 Kč"], 10, 60],
    ["SAN-MAL", "Sáňky pro panenky", 380, 790, 2, ["Vánoční sezóna", "Venkovní hry"], 1, 6],
    ["KRO-SET", "Kroket – rodinná sada", 820, 1690, 2, ["Venkovní hry"], 0, 7],
    ["KUZ-SET", "Kuželky dřevěné", 310, 690, 3, ["Venkovní hry", "Pro batolata"], 5, 3],
    ["MEC-DRE", "Meč rytířský", 120, 279, 5, ["Dárky do 500 Kč"], 14, 0],
    ["VLA-SAD", "Vláčkodráha – základní sada", 1100, 2390, 2, ["Stavebnice"], 3, 2],
  ];

  const productId: Record<string, number> = {};
  for (const [code, name, buy, sell, min, cats, hk, tr] of items) {
    const p = await catalog.createProduct({
      code,
      name,
      description: `${name}. Ručně broušené bukové dřevo, barvy vhodné pro děti.`,
      purchasePrice: buy,
      salePrice: sell,
      minStock: min,
      categoryIds: cats.map((c) => cat[c]),
    });
    productId[code] = p.id;
    if (hk > 0) await stock.receiveStock({ productId: p.id, warehouseId: hradec.id, quantity: hk, note: "Počáteční stav při zavedení systému" });
    if (tr > 0) await stock.receiveStock({ productId: p.id, warehouseId: garaz.id, quantity: tr, note: "Počáteční stav při zavedení systému" });
  }

  const people = [
    ["Alena", "Pokorná", "alena.pokorna@example.com", "+420 601 111 222", "Lipová 5", "Pardubice", "530 02"],
    ["Bohumil", "Šťastný", "bohumil.stastny@example.com", "+420 602 333 444", "Na Výsluní 18", "Hradec Králové", "500 03"],
    ["Cecílie", "Marková", "cecilie.markova@example.com", "+420 603 555 666", "Školní 2", "Jičín", "506 01"],
    ["David", "Vlček", "david.vlcek@example.com", "+420 604 777 888", "Polní 41", "Trutnov", "541 01"],
    ["Eliška", "Horáková", "eliska.horakova@example.com", "+420 605 999 000", "Sadová 7", "Náchod", "547 01"],
    ["František", "Kubíček", "frantisek.kubicek@example.com", "+420 606 121 314", "Krátká 1", "Chrudim", "537 01"],
    ["Gabriela", "Novotná", "gabriela.novotna@example.com", null, "Dlouhá 99", "Praha", "110 00"],
    ["Hynek", "Zelený", "hynek.zeleny@example.com", "+420 608 151 617", null, "Brno", "602 00"],
  ] as const;
  const customerIds: number[] = [];
  for (const [firstName, lastName, email, phone, street, city, zip] of people) {
    customerIds.push((await customers.createCustomer({ firstName, lastName, email, phone, street, city, zip })).id);
  }

  const order = (c: number, lines: [string, number][], note?: string) =>
    orders.createOrder({
      customerId: customerIds[c],
      note,
      lines: lines.map(([code, quantity]) => ({ productId: productId[code], quantity })),
    });

  // Historie za posledních 5 měsíců, aby přehled a report měly s čím srovnávat (trend obratu).
  // Objednávky projdou normálně přes služby, jen se jim pak posune datum do minulosti.
  const history: [number, number, [string, number][][]][] = [
    [5, 0, [[["KAC-CER", 2], ["HLA-JEZ", 2]], [["KOS-30", 1]]]],
    [4, 1, [[["NAV-ZVI", 2], ["MEC-DRE", 1]], [["HLA-JEZ", 3]]]],
    [3, 2, [[["KAC-CER", 3], ["VLK-01", 1]], [["KOS-30", 1], ["HLA-JEZ", 2]]]],
    [2, 3, [[["KAC-CER", 2], ["MEC-DRE", 2], ["NAV-ZVI", 1]], [["KOS-60", 1]]]],
    [1, 4, [[["OZD-HVE", 4], ["BET-SAD", 1]], [["KOS-30", 2], ["KAC-CER", 2]], [["HLA-JEZ", 4]]]],
  ];
  const now = new Date();
  await getDb()
    .update(stockMovements)
    .set({ createdAt: new Date(now.getFullYear(), now.getMonth() - 6, 1, 9) })
    .where(eq(stockMovements.note, "Počáteční stav při zavedení systému"));
  for (const [monthsAgo, firstCustomer, orderLines] of history) {
    for (const [i, lines] of orderLines.entries()) {
      const id = await order((firstCustomer + i) % customerIds.length, lines);
      await orders.markPaid(id);
      await orders.shipOrder(id);
      await backdate(id, new Date(now.getFullYear(), now.getMonth() - monthsAgo, 8 + i * 6, 10));
    }
  }

  // Expedované objednávky – tvoří obrat a výdeje v knize pohybů.
  const o1 = await order(0, [["KAC-CER", 2], ["HLA-JEZ", 3]]);
  await orders.markPaid(o1);
  await orders.shipOrder(o1);

  const o2 = await order(1, [["KOS-30", 1], ["NAV-ZVI", 2], ["OZD-HVE", 4]]);
  await orders.markPaid(o2);
  await orders.shipOrder(o2);

  // Dobírka – expedováno bez předchozí platby.
  const o3 = await order(2, [["BET-SAD", 1], ["OZD-HVE", 10]], "Platba na dobírku");
  await orders.shipOrder(o3);

  const o4 = await order(3, [["VLK-01", 1], ["MEC-DRE", 2]]);
  await orders.markPaid(o4);
  await orders.shipOrder(o4);

  // Objednávka rozdělená mezi dva sklady (modrých kání je v Hradci jen 6).
  const o5 = await order(4, [["KAC-MOD", 9]], "Školka – dárky na Mikuláše");
  await orders.markPaid(o5);

  // Rozpracované objednávky – drží rezervace.
  await order(5, [["KOS-60", 1], ["KUZ-SET", 1]]);
  await order(6, [["HLA-KRY", 2], ["TAH-KAC", 1]], "Zabalit jako dárek");

  // Zrušená objednávka – zůstává dohledatelná.
  const o8 = await order(7, [["KRO-SET", 1]]);
  await orders.cancelOrder(o8);

  // Přesun sezónního zboží z garáže do Hradce.
  await stock.transferStock({
    productId: productId["BET-SAD"],
    fromWarehouseId: garaz.id,
    toWarehouseId: hradec.id,
    quantity: 5,
    note: "Předvánoční přesun z garáže",
  });

  // Inventura v garáži – stav „nikdy nesedí“.
  await stock.recordInventory({
    productId: productId["OZD-HVE"],
    warehouseId: garaz.id,
    counted: 47,
    note: "Inventura garáže – 3 balení poškozená vlhkem",
  });

  console.log("Testovací data vložena.");
}

/** Jen pro syntetická data: posune objednávku i její pohyby do minulosti. */
async function backdate(orderId: number, shippedAt: Date) {
  const db = getDb();
  const createdAt = new Date(shippedAt.getTime() - 2 * 24 * 3600 * 1000);
  await db.update(ordersTable).set({ createdAt, shippedAt }).where(eq(ordersTable.id, orderId));
  await db.update(stockMovements).set({ createdAt: shippedAt }).where(eq(stockMovements.orderId, orderId));
}

main()
  .catch((err) => {
    console.error("Seed selhal:", err);
    process.exitCode = 1;
  })
  .finally(() => closeDb());
