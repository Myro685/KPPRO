# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Petr Doležal, majitel Dřevěnky s.r.o. (malý e-shop s dřevěnými hračkami), a jeden až dva pomocníci.
U stolu vyřizují objednávky, kontrolují co doobjednat a dívají se na měsíční obrat.
Ve skladu v Hradci Králové a v garáži v Třebechovicích pracují na mobilu: příjem zboží,
přesun mezi sklady, inventura.

## Product Purpose

Interní skladová evidence: produkty v kategoriích, zásoby ve dvou skladech, objednávky
s rezervací a výdejem zboží, kniha pohybů a obrat po kategoriích. Úspěch = Petr vždy ví,
co má odeslat, co dochází a že stav ve skladu sedí s evidencí.

## Operating Context

- Dva sklady s prioritou (Hradec první, garáž druhá); objednávka se může rozdělit mezi oba.
- Životní cyklus objednávky: nová → zaplacená → expedovaná, nebo zrušená; dobírka jde expedovat bez platby.
- Každá změna zásob je záznam v knize pohybů (příjem, výdej, přesun, inventura).
- Semestrální projekt PPRO (FIM UHK); data jsou syntetická.

## Capabilities and Constraints

- Next.js 16 (App Router), Tailwind 4, PostgreSQL, běží v Dockeru.
- Pouze čeština.
- Žádné externí fonty ani CDN – aplikace musí fungovat bez internetu (písmo je uložené přímo v projektu, public/fonts).
- Barevná paleta bezpečná pro barvoslepé zůstává: modrá #0077BB (primární data/akce),
  oranžová #EE7733 (pozor), tyrkysová #009988 (v pořádku), červená #CC3311 (problém).

## Brand Commitments

Název „Dřevěnka · sklad“. Interní nástroj: hlavní je rychlost a přehlednost, značka
(řemeslo, dřevěné hračky) se smí projevit jen jemně v detailech a tónu textů.

## Evidence on Hand

Žádné logo ani fotografie produktů. Nevymýšlet zákazníky, čísla ani tvrzení mimo data v databázi.

## Product Principles

1. Nejdřív to, co je potřeba udělat (odeslat, doobjednat), pak statistiky.
2. Barva nese význam, ne dekoraci.
3. Na mobilu ve skladu musí jít práce jednou rukou a bez hledání.
4. Čísla vždy se srovnáním nebo cílem, aby šlo poznat, jestli jsou dobrá.

## Accessibility & Inclusion

WCAG 2.1 AA: kontrast textu min. 4.5:1, ovládání z klávesnice, barva nikdy jako jediný nosič informace.
