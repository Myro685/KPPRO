---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["app/layout.tsx","app/_components/Nav.tsx"]
---

# Celá aplikace (shell) – Přehled jako první obrazovka

Mode: operate. Publikum: Petr a 1–2 pomocníci, u stolu i na mobilu ve skladu. Úloha: vědět, co odeslat jako další, co doobjednat, a zapsat příjem/přesun/inventuru.

## Direction contract

THESIS: Sklad se čte jako letištní orientační systém: každá obrazovka má jednu žlutou ceduli s dalším rozhodnutím a vše ostatní je klidná, hustá, černobílá informace. Odmítá šablonu „řada KPI karet + graf + tabulky v bílých kartách“.

OWN-WORLD: Šedá podkladová plocha #e6e6e6, černé cedulové panely #0b0b0b / rám #1a1a1a, bílé informační plochy, žlutá #ffcc00 vyhrazená jen pro orientaci (cedule dalšího kroku, aktivní položka navigace, fokus). Stavové barvy z palety pro barvoslepé jen tam, kde nesou význam, vždy s piktogramem a textem; žlutá nikdy neznamená stav. Humanistický sans (Hind, self-host), věty malými písmeny, tučné tabulkové číslice. Piktogramy bílé v černých čtvercích, šipky zarovnané k hraně. Hrany ostré (2 px), rámy 1.5 px černé, žádné stíny ani karty v kartách.

STORY: Petr otevře přehled a hned ví, kterou objednávku zabalit (číslo jako číslo brány), kolik dalších čeká a co dochází; jedním klikem je u objednávky nebo u příjmu zboží.

FIRST VIEWPORT: Nahoře černá navigační lišta, aktivní položka žlutá. Pod ní přes celou šířku žlutá cedule: černý čtverec se šipkou, „Odeslat jako další: Eliška Horáková“ + detail, vpravo monumentální „#16“. Pod cedulí černý pás rozhodovacích bodů (Potom #17 →, pod minimem 4 →, obrat prosinec ▲ →). Níž dvousloupec: graf obratu (data modře, historie šedě) a seznam čekajících; pak tabulka co doobjednat. Primární akce = cedule (odkaz na objednávku) a tlačítko Nová objednávka v liště stránky.

FORM: challenger „terminal yellow wayfinding“, zvolen uživatelem na rozhodovací stránce (dealt challenger, competitive). seed:ea36cd3f9dc78d88. Signature move: fronta k expedici jako orientační cedule s číslem objednávky v měřítku čísla brány; na mobilu se zúží na jediný další krok. Motion: výměna textu cedule jako split-flap (clip-path), jednou při načtení, vypnuto při prefers-reduced-motion.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
