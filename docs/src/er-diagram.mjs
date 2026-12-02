// Vygeneruje ER diagram datového modelu do er-diagram.svg.
// Spuštění: node docs/src/er-diagram.mjs
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const W = 210; // šířka entity
const HEAD = 28;
const LINE = 17;

// [název, x, y, atributy, zvýraznění M:N]
const entities = {
  categories: [20, 20, ["PK id", "name (UQ)", "created_at"]],
  product_categories: [290, 20, ["PK,FK product_id", "PK,FK category_id"], "M:N produkt–kategorie"],
  products: [560, 20, ["PK id", "code (UQ)", "name", "description", "purchase_price", "sale_price", "min_stock", "active", "created_at"]],
  warehouses: [830, 20, ["PK id", "code (UQ)", "name", "address", "priority"]],
  customers: [20, 300, ["PK id", "first_name", "last_name", "email (UQ)", "phone", "street", "city", "zip", "created_at"]],
  orders: [290, 300, ["PK id", "FK customer_id", "status", "note", "created_at", "paid_at", "shipped_at", "cancelled_at"]],
  order_items: [560, 300, ["PK id", "FK order_id", "FK product_id", "quantity", "unit_price"], "M:N objednávka–produkt"],
  stock_levels: [830, 300, ["PK,FK product_id", "PK,FK warehouse_id", "quantity", "reserved"]],
  order_item_allocations: [560, 560, ["PK id", "FK order_item_id", "FK warehouse_id", "quantity"]],
  stock_movements: [830, 560, ["PK id", "FK product_id", "FK warehouse_id", "FK order_id", "type", "quantity_change", "balance_after", "transfer_id", "note", "created_at"]],
};

const box = (name) => {
  const [x, y, attrs] = entities[name];
  return { x, y, w: W, h: HEAD + attrs.length * LINE + 8 };
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

let svg = "";
for (const [name, [x, y, attrs, mn]] of Object.entries(entities)) {
  const { h } = box(name);
  const head = mn ? "#c2410c" : "#92400e";
  svg += `<g>
  <rect x="${x}" y="${y}" width="${W}" height="${h}" rx="6" fill="${mn ? "#fff7ed" : "#ffffff"}" stroke="${mn ? "#c2410c" : "#78716c"}" stroke-width="${mn ? 2.5 : 1.2}"/>
  <rect x="${x}" y="${y}" width="${W}" height="${HEAD}" rx="6" fill="${head}"/>
  <rect x="${x}" y="${y + HEAD - 6}" width="${W}" height="6" fill="${head}"/>
  <text x="${x + 10}" y="${y + 19}" font-size="13" font-weight="700" fill="#fff">${esc(name)}</text>\n`;
  if (mn) svg += `  <text x="${x + W - 8}" y="${y + 19}" font-size="11" font-weight="700" fill="#fed7aa" text-anchor="end">M:N</text>\n`;
  attrs.forEach((a, i) => {
    const key = a.startsWith("PK") || a.startsWith("FK");
    const [tag, ...rest] = key ? a.split(" ") : ["", a];
    svg += `  <text x="${x + 10}" y="${y + HEAD + 14 + i * LINE}" font-size="11.5" fill="#1c1917">${
      key ? `<tspan font-weight="700" fill="#92400e">${tag}</tspan> ` : ""
    }${esc(key ? rest.join(" ") : a)}</text>\n`;
  });
  svg += "</g>\n";
}

// Vztah 1:N – čára s popisky „1“ a „N“ u konců. points = lomená čára od strany „1“ ke straně „N“.
function rel(points, { dashed = false } = {}) {
  const d = points.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  const [x1, y1] = points[0];
  const [x2, y2] = points[points.length - 1];
  const [px, py] = points[points.length - 2];
  const label = (x, y, t, dx, dy) =>
    `<text x="${x + dx}" y="${y + dy}" font-size="13" font-weight="700" fill="#44403c">${t}</text>`;
  const off = (ax, ay, bx, by) => (ax === bx ? [6, ay < by ? 16 : -6] : [ax < bx ? 4 : -14, -6]);
  const [o1x, o1y] = off(x1, y1, points[1][0], points[1][1]);
  const [o2x, o2y] = off(x2, y2, px, py);
  svg += `<path d="${d}" fill="none" stroke="#57534e" stroke-width="1.6"${dashed ? ' stroke-dasharray="6 4"' : ""}/>
${label(x1, y1, "1", o1x, o1y)}${label(x2, y2, "N", o2x, o2y)}
<circle cx="${x2}" cy="${y2}" r="3.5" fill="#57534e"/>\n`;
}

const b = Object.fromEntries(Object.keys(entities).map((k) => [k, box(k)]));
const right = (n) => b[n].x + b[n].w;
const bottom = (n) => b[n].y + b[n].h;
const cx = (n) => b[n].x + b[n].w / 2;

rel([[right("categories"), 60], [b.product_categories.x, 60]]);
rel([[b.products.x, 60], [right("product_categories"), 60]]);
rel([[right("customers"), 345], [b.orders.x, 345]]);
rel([[right("orders"), 345], [b.order_items.x, 345]]);
rel([[cx("products"), bottom("products")], [cx("products"), b.order_items.y]]);
rel([[right("products"), 200], [880, 200], [880, b.stock_levels.y]]);
rel([[980, bottom("warehouses")], [980, b.stock_levels.y]]);
rel([[cx("order_items"), bottom("order_items")], [cx("order_items"), b.order_item_allocations.y]]);
rel([[right("warehouses"), 80], [1065, 80], [1065, 535], [740, 535], [740, b.order_item_allocations.y]]);
rel([[cx("orders"), bottom("orders")], [cx("orders"), 790], [900, 790], [900, bottom("stock_movements")]]);
rel([[cx("stock_levels"), bottom("stock_levels")], [cx("stock_levels"), b.stock_movements.y]], { dashed: true });

const legend = `<g font-size="11.5" fill="#44403c">
  <rect x="20" y="600" width="12" height="12" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/>
  <text x="40" y="610">vazební entita M:N</text>
  <text x="20" y="632"><tspan font-weight="700">1 — N</tspan>  vztah jedna ku mnoha (tečka na straně N)</text>
  <line x1="20" y1="650" x2="60" y2="650" stroke="#57534e" stroke-width="1.6" stroke-dasharray="6 4"/>
  <text x="68" y="654">pohyb patří ke stavu zásoby (FK product_id + warehouse_id)</text>
  <text x="20" y="676">PK primární klíč · FK cizí klíč · UQ unikátní</text>
</g>`;

const out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 810" width="1080" height="810" font-family="Segoe UI, Arial, sans-serif">
<rect width="1080" height="810" fill="#ffffff"/>
${svg}${legend}
</svg>
`;

writeFileSync(fileURLToPath(new URL("./er-diagram.svg", import.meta.url)), out);
console.log("er-diagram.svg vygenerován");
