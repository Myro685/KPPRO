# Dřevěnka – sklad pro malý e-shop

Semestrální projekt předmětu Pokročilé programování (PPRO), ZS 2026/2027, **zadání B: Sklad pro malý e-shop**.

Webová aplikace nahrazuje sdílenou excelovou tabulku Dřevěnky s.r.o.: eviduje produkty v kategoriích,
zásoby ve dvou skladech (Hradec a garáž v Třebechovicích) a objednávky zákazníků. Systém **odmítne
objednávku, na kterou nejsou volné zásoby**, a každou změnu stavu zásob zapisuje do knihy pohybů, takže
jde vždy dohledat, proč je na skladě 17 kusů a ne 20.

Dokumentace ve školní šabloně: [`docs/dokumentace.docx`](docs/dokumentace.docx). Podrobnější technická dokumentace (architektura, testy, spuštění, práce s AI): [`docs/dokumentace.pdf`](docs/dokumentace.pdf).

## Co aplikace umí

- produkty s kódem, cenami a minimální zásobou; produkt patří do více kategorií zároveň (vazba M:N),
- stav zásob po skladech včetně rezervací, barevné hlídání toho, co je pod minimem („co doobjednat“ na úvodní stránce),
- objednávky: přijetí (rezervace zásob), zaplacení, expedice (výdej ze skladu), zrušení, úprava položek do expedice,
- příjem zboží, přesun mezi sklady a inventura – vše jako záznamy v knize pohybů,
- dohledání pohybů podle produktu, skladu, typu nebo objednávky,
- obrat po kategoriích za zvolený měsíc,
- zákazníci (nemažou se, jen upravují).

## Spuštění

Potřeba je jen **Docker Desktop** (s Docker Compose v2) a **Git**.

```bash
git clone https://github.com/Myro685/KPPRO.git
cd KPPRO
cp .env.example .env        # ve Windows PowerShellu: Copy-Item .env.example .env
docker compose up --build
```

Po startu je aplikace na **http://localhost:3000**. Při prvním spuštění se automaticky provedou migrace
databáze a vloží se syntetická testovací data (2 sklady, 7 kategorií, 18 produktů, 8 zákazníků,
8 objednávek v různých stavech). Opakované spuštění data nepřepíše.

| Služba | Adresa | Přihlášení |
|---|---|---|
| Webová aplikace | http://localhost:3000 | bez přihlášení (viz Rozhodnutí R12) |
| PostgreSQL | `localhost:5433`, databáze `sklad` | uživatel a heslo podle `.env` (vzor: `sklad` / `zmente-me`) |

Začít znovu s čistými daty: `docker compose down -v` a pak znovu `docker compose up`.

### Vývoj bez Dockeru pro aplikaci

```bash
npm install
docker compose up -d db     # jen databáze
npm run db:migrate && npm run db:seed
npm run dev                 # http://localhost:3000
```

## Testy

```bash
npm install
npm test                    # všechny testy
npm run test:unit           # jednotkové testy doménové logiky (bez databáze)
npm run test:integration    # integrační testy proti PostgreSQL (potřebují běžící Docker)
npm run lint                # mimo jiné hlídá, že závislosti mezi vrstvami vedou jen jedním směrem
```

Integrační testy si samy spustí čistý PostgreSQL v Dockeru (Testcontainers) a provedou na něm stejné migrace
jako produkce. Mimo jiné ověřují, že ze tří souběžných objednávek na poslední kus projde právě jedna.

## Struktura a vrstvy

```
app/                 prezentační vrstva – stránky a server actions (Next.js)
lib/services/        aplikační logika – pravidla skladu, transakce, validace vstupů
lib/domain/          čistá doménová logika bez závislostí (rozdělení mezi sklady, stavy objednávky…)
lib/repositories/    práce s databází – jediné místo s dotazy (Drizzle ORM)
lib/db/              schéma databáze a připojení
drizzle/             verzované SQL migrace
scripts/             spuštění migrací a vložení testovacích dat
tests/unit, tests/integration
```

Závislosti vedou jen směrem `app → services → repositories → db`. Hlídá to ESLint
(`no-restricted-imports` v `eslint.config.mjs`): import repozitáře nebo databáze ze stránky je chyba lintu.

## Rozhodnutí

Otevřené body zadání (O1–O5) a další návrhová rozhodnutí. Podrobněji v technické dokumentaci.

| Č. | Bod | Rozhodnutí a důvod |
|---|---|---|
| O1 | Objednávka ze dvou skladů | **Ano.** Položka se vezme celá z jednoho skladu, pokud to jde (přednost má Hradec, pak garáž) – jedna zásilka. Když žádný sklad sám nestačí, položka se rozdělí podle priority skladů. Ze kterého skladu se co bere, je uložené u položky (`order_item_allocations`). |
| O2 | Co znamená „dost zásob“ | Počítá se **volná zásoba = fyzický stav − rezervace** rozpracovaných objednávek. Zásoba se rezervuje při přijetí objednávky a fyzicky odečte (pohyb „výdej“) až při expedici. Zrušení rezervaci uvolní. Jinak by dvě objednávky mohly prodat tentýž kus. |
| O3 | Záporný stav | **Zakázán** – hlídá ho služba i kontrola (CHECK) v databázi. Nesoulad s realitou se řeší **inventurou**: zadá se napočítaný stav a rozdíl se zapíše jako pohyb „inventura“, takže je vidět, kolik čeho chybělo. |
| O4 | Varianty produktu | Každá barva je **samostatný produkt** s vlastním kódem (KAC-CER, KAC-MOD…). Každá barva má vlastní zásobu i minimum a objednává se zvlášť; vlastnost „barva“ by stav zásob neuměla rozlišit. |
| O5 | Změna objednávky po zaplacení | Položky (množství, přidání, odebrání) jde měnit **až do expedice**, i po zaplacení. Navýšení musí projít kontrolou volných zásob. Vrácení peněz se řeší mimo systém. Expedovanou ani zrušenou objednávku už měnit nejde. |
| R6 | Cena v objednávce | Prodejní cena se při objednání **zkopíruje do položky** (`unit_price`). Změna ceníku tak objednávky neovlivní. |
| R7 | Dohledatelnost zásob | Každá změna fyzického stavu je řádek v **knize pohybů** (`stock_movements`) se stavem po pohybu. Kniha se jen doplňuje, nic se z ní nemaže. Integrační testy ověřují, že součet pohybů = stav skladu. |
| R8 | Souběh | Rezervace a výdej běží v transakci, která zamkne řádky zásob (`SELECT … FOR UPDATE`) v pevném pořadí. Dvě objednávky tak nemohou prodat tentýž poslední kus. |
| R9 | Zákazník se nemaže | Aplikace mazání zákazníka nenabízí a databáze ho blokuje cizím klíčem z objednávek. Zákazník se jednoznačně určuje **e-mailem** (unikátní). |
| R10 | Expedice bez zaplacení | Povolena (dobírka). Aplikace se při ní zeptá na potvrzení. |
| R11 | Obrat po kategoriích | Počítá se z **expedovaných** objednávek v měsíci expedice, za ceny z objednávky. Produkt ve více kategoriích se započítá do každé z nich; celkový obrat je zobrazen zvlášť bez dvojího započtení. |
| R12 | Přihlášení | Aplikace je interní nástroj pro jednoho podnikatele a dva počítače v kanceláři, přihlášení zadání nevyžaduje – **neřeší se**. Při nasazení mimo lokální síť je třeba ho doplnit. |
| R13 | Poštovné, faktury | Mimo rozsah (poštovné počítá e-shop, faktury „zatím ne“). Model počítá s tím, že faktura bude navázaná na objednávku. |
| R15 | Vzhled rozhraní | Orientační značení: žlutá jen pro „co dál“ a místo v navigaci, stav vždy s ikonou nebo textem (paleta bezpečná pro barvoslepé). Písmo je v projektu, aplikace funguje bez internetu. Pravidla jsou v `DESIGN.md`. |

## Použití AI

Projekt byl vytvořen s pomocí AI agenta (Claude Code). Podrobnosti, protokol o zacyklení a způsob ověření
jsou v technické dokumentaci.
