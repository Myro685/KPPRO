---
name: Dřevěnka · sklad
description: Interní skladová evidence čtená jako letištní orientační systém – jedna žlutá cedule s dalším krokem, zbytek klidná černobílá informace.
colors:
  sign: "#ffcc00"
  sign-hover: "#f5c400"
  ink: "#0b0b0b"
  frame: "#1a1a1a"
  ground: "#e6e6e6"
  surface: "#ffffff"
  primary: "#0077bb"
  primary-ink: "#005a8c"
  good: "#009988"
  good-ink: "#00665b"
  warn: "#ee7733"
  warn-ink: "#9a4510"
  bad: "#cc3311"
  bad-ink: "#a3290d"
  good-on-dark: "#5fd4c4"
  warn-on-dark: "#ffa66b"
  bad-on-dark: "#ff8a70"
typography:
  gate-number:
    fontFamily: "Hind, Segoe UI, system-ui, sans-serif"
    fontSize: "6rem"
    fontWeight: 700
    lineHeight: 0.85
    letterSpacing: "-0.04em"
    fontFeature: "tnum"
  display:
    fontFamily: "Hind, Segoe UI, system-ui, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Hind, Segoe UI, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  value:
    fontFamily: "Hind, Segoe UI, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.01em"
    fontFeature: "tnum"
  title:
    fontFamily: "Hind, Segoe UI, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.375
  body:
    fontFamily: "Hind, Segoe UI, system-ui, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 400
    lineHeight: 1.45
    fontFeature: "tnum"
  small:
    fontFamily: "Hind, Segoe UI, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "Hind, Segoe UI, system-ui, sans-serif"
    fontSize: "0.8rem"
    fontWeight: 700
    lineHeight: 1.45
rounded:
  xs: "2px"
spacing:
  hairline: "1px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "24px"
  2xl: "28px"
  3xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    typography: "{typography.body}"
    rounded: "{rounded.xs}"
    padding: "8px 16px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.frame}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xs}"
    padding: "8px 16px"
    height: "40px"
  button-danger:
    backgroundColor: "{colors.bad}"
    textColor: "{colors.surface}"
    rounded: "{rounded.xs}"
    padding: "8px 16px"
    height: "40px"
  button-danger-hover:
    backgroundColor: "{colors.bad-ink}"
  button-danger-quiet:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.bad-ink}"
    rounded: "{rounded.xs}"
    padding: "8px 16px"
    height: "40px"
  sign-band:
    backgroundColor: "{colors.sign}"
    textColor: "{colors.ink}"
    typography: "{typography.display}"
    rounded: "{rounded.xs}"
    padding: "28px"
  sign-band-hover:
    backgroundColor: "{colors.sign-hover}"
  decision-strip-item:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    typography: "{typography.value}"
    padding: "16px 16px 16px 20px"
  decision-strip-item-hover:
    backgroundColor: "{colors.frame}"
  departure-board:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    rounded: "{rounded.xs}"
    padding: "20px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xs}"
    padding: "20px"
  nav-bar:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
  nav-item-active:
    backgroundColor: "{colors.sign}"
    textColor: "{colors.ink}"
    padding: "0 12px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xs}"
    padding: "8px 12px"
    height: "40px"
  pictogram:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    rounded: "{rounded.xs}"
    size: "44px"
  status-badge:
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "2px 8px"
---

# Design System: Dřevěnka · sklad

## Overview

**Creative North Star: "Odletová hala skladu"**

Sklad se čte jako letištní orientační systém. Každá pracovní obrazovka má nejvýš jednu žlutou ceduli, která říká, co udělat jako další, a číslo cíle (číslo objednávky) nese v měřítku čísla brány. Všechno ostatní je klidná, hustá, černobílá informace: šedá podkladová plocha, bílé informační plochy v černém rámu, černé cedulové panely s bílým písmem.

Hustota je pracovní, ne dekorativní: tabulky, fronty a čísla s tabulkovými číslicemi, věty malými písmeny, žádné stíny ani karty v kartách. Barva nese význam: žlutá orientaci, modrá data a „k vyřízení“, tyrkysová / oranžová / červená stav, vždy s piktogramem nebo textem. Systém vědomě odmítá šablonu „řada KPI karet + graf + tabulky v bílých kartách“.

Pohyb je jediný a krátký: text cedule se při načtení jednou „překlopí“ jako split-flap tabule; při `prefers-reduced-motion` se nehýbe nic.

**Key Characteristics:**
- Jedna žlutá cedule na obrazovku, s piktogramem v černém čtverci a monumentálním číslem.
- Černé panely (navigace, pás rozhodovacích bodů, fronta k expedici) jako cedulové plochy.
- Bílé informační plochy s rámem 1.5 px černé, rohy 2 px.
- Humanistický sans Hind (self-host, 400 a 700), tučné tabulkové číslice.
- Stavové barvy z palety bezpečné pro barvoslepé, nikdy jako jediný nosič informace.

## Colors

Černobílá cedulová paleta s jedinou signální žlutou a čtyřmi významovými barvami bezpečnými pro barvoslepé.

### Primary
- **Cedulová žlutá** (sign): výhradně orientace – cedule „co dál“ (sign band, cedule dalšího kroku na detailu objednávky), aktivní položka navigace a aktivní filtr, čísla objednávek na odletové tabuli, šipka v primárním tlačítku, fokus a výběr textu. Hover cedule je o stupeň tmavší (sign-hover).
- **Datová modrá** (primary / primary-ink): data a „k vyřízení“ – aktuální měsíc v grafu (plocha modře, popisek primary-ink), rámeček stavu „Nová“.

### Neutral
- **Cedulová čerň** (ink): text, rámy ploch, cedulové panely, piktogramové čtverce, primární tlačítka, linka pod záhlavím tabulky (2 px).
- **Rám** (frame): hover a oddělovače uvnitř černých panelů (1px mezery mezi body pásu, linky fronty), zvýrazněný řádek fronty.
- **Podklad** (ground): šedá plocha stránky, na které leží bílé a černé plochy.
- **Informační bílá** (surface): karty, vstupy, sekundární tlačítka.
- Tailwind neutral škála pro sekundární text: neutral-700 (podtitulky, záhlaví tabulek), neutral-300 (sekundární text na černé), neutral-200/400 (linky řádků, historie v grafu, rámeček vstupu).

### Stavové barvy
- **Tyrkysová** (good / good-ink): v pořádku, expedováno, růst.
- **Oranžová** (warn / warn-ink): pod minimem, pozor; jako plocha jen ve 20% tónu s textem warn-ink.
- **Červená** (bad / bad-ink): vyprodáno, chyba, ničivá akce.
- Varianty `*-ink` jsou tmavší odstíny pro text na světlém pozadí (kontrast min. 4.5:1). Varianty `*-on-dark` jsou světlé odstíny pro poznámky na černých panelech.

### Named Rules
**The Yellow Is Wayfinding Rule.** Žlutá znamená jen „tady jste“ nebo „tudy dál“. Nikdy neznačí stav, varování ani úspěch, a na obrazovce je nejvýš jedna žlutá cedule.

**The Never Color Alone Rule.** Každý stav nese i piktogram (fajfka, výstražný trojúhelník, plný trojúhelník trendu) nebo slovo. Barva informaci jen zesiluje.

## Typography

**Display Font:** Hind 700 (s „Segoe UI“, system-ui, sans-serif)
**Body Font:** Hind 400
**Label/Mono Font:** žádné; čísla používají `tabular-nums` na celém těle stránky.

**Character:** Humanistický sans orientačních systémů – otevřený, čitelný z dálky, s výraznou tučnou řezbou pro čísla. Písmo je self-hostované (latin + latin-ext), aplikace běží bez internetu.

### Hierarchy
- **Gate number** (700, 4.5rem mobil / 6rem desktop, 0.85, −0.04em): číslo objednávky na ceduli; jediný monumentální prvek obrazovky.
- **Display** (700, 1.75rem / 2.5rem, 1.25, −0.02em): text cedule; sloveso lehčím řezem 400, cíl tučně („Zabalit **Eliška Horáková**“).
- **Headline** (700, 2rem, 1.25, −0.02em): nadpis stránky, `text-balance`.
- **Value** (700, 1.5rem, −0.01em): hodnota v pásu rozhodovacích bodů; čísla objednávek ve frontě 1.25rem.
- **Title** (700, 1.25rem, 1.375): nadpis karty / panelu formulovaný jako zjištění („Obrat roste 4 měsíce v řadě“).
- **Body** (400, 0.95rem, 1.45): text, tabulky, tlačítka (tlačítka 700). Podtitulky max. 70ch.
- **Small** (400, 0.875rem): popisky polí (700), podtitulky, poznámky, patička dat.
- **Label** (700, 0.8rem): záhlaví tabulek a stavové štítky.

### Named Rules
**The Sentence Case Rule.** Všechny popisky, nadpisy a tlačítka jsou věty malými písmeny. Žádné verzálky, žádné prostrkávání.

**The Bold Numbers Rule.** Čísla, která se hledají očima (číslo objednávky, chybějící kusy, volné množství), jsou tučná a tabulková.

## Layout

Jeden sloupec obsahu `max-w-6xl` (72rem) s okrajem 16 px, horní odsazení 28 px. Přehled je svislý sled: záhlaví stránky s akcemi vpravo, cedule + pás rozhodovacích bodů (spojené, bez mezery), dvousloupec (graf 2/3, fronta 1/3 od `lg` 1024 px) a tabulka přes celou šířku. Mezi bloky 32 px (mb-8), mezi sloupci 24 px, uvnitř karet 20 px.

Responzivně: pás rozhodovacích bodů má tři sloupce od `sm` (640 px), pod tím se skládá pod sebe. Cedule na mobilu dává piktogram a číslo vedle sebe nahoře a text pod ně. Navigace se pod `md` (768 px) mění na tlačítko „Menu“ s mřížkou 2×N. Tabulky se na úzkém displeji posouvají vodorovně a méně důležité sloupce (Minimum, Stav) se skryjí; stav pak nese slovo v buňce.

## Elevation & Depth

Systém je zcela plochý. Hloubku nese kontrast ploch: šedý podklad, bílé plochy v černém rámu a černé cedulové panely. Žádné stíny. Jediný `box-shadow` je 1px černá linka fokusu pod žlutým obrysem.

### Named Rules
**The No Shadow, No Nesting Rule.** Plochy leží vedle sebe na podkladu, nikdy nad sebou. Žádné stíny, žádné karty v kartách.

## Shapes

Ostré hrany: všechny plochy, tlačítka, štítky, vstupy a piktogramové čtverce mají roh 2 px. Rámy bílých ploch a tlačítek 1.5 px, linka pod záhlavím tabulky a základna grafu 2 px černá, řádky tabulky 1 px neutral-200. Cedule a pás tvoří jeden tvar: cedule má zaoblené jen horní rohy, pás jen dolní.

Piktogramy: vlastní sada na mřížce 24 px, tah 2.25, zakulacené konce, barva z `currentColor`; bílé v černém čtverci (32 / 44 / 64–80 px). Šipky stojí u pravé hrany řádku nebo bodu. Trend je plný trojúhelník (tvar nese směr).

## Components

### Buttons
Cedulová tlačítka: plná, ostrá, tučný text.
- **Shape:** roh 2 px, min. výška 40 px, padding 8 × 16 px, mezera ikony 8 px.
- **Primary:** černá plocha, bílý text, žlutá šipka vpravo; hover rám (frame).
- **Secondary:** bílá plocha, 1.5px černý rám, černý text, chevron; hover neutral-100.
- **Danger:** červená plocha, bílý text; hover bad-ink.
- **Danger quiet:** bílá plocha, 1.5px rám bad-ink, text bad-ink; hover 10% tón červené. Pro ničivé akce mimo ceduli (zrušit objednávku), aby nesoupeřily s hlavním směrem.
- **Disabled / pending:** 60% průhlednost, kurzor wait, text „Ukládám…“.

### Sign band (cedule dalšího kroku)
Celá plocha je odkaz. Žlutá, černý text; vlevo piktogram (lg) se šipkou, uprostřed sloveso + cíl ve velikosti display a řádek detailu (stav tučně, položky, čekání; při překročení cíle výstražný trojúhelník a tučně), vpravo gate number. Padding 20 px / 28 px. Text i číslo se při načtení překlopí animací flap. Na detailu objednávky menší varianta: piktogram (md), title 1.25–1.5rem a akční tlačítka v ceduli.

### Decision strip (pás rozhodovacích bodů)
Tři černé odkazy pod cedulí oddělené 1px mezerou v barvě rámu: popisek (small, neutral-300), hodnota (value, bílá), poznámka (small) v tónu on-dark s trojúhelníkem trendu, vpravo bílá šipka 24 px, která se při hoveru posune o 4 px. Každý bod nese srovnání nebo cíl („cíl 0“, „+45 % proti celému listopadu“).

### Departure board (fronta k expedici)
Černý panel s nadpisem (title, bílá) a odkazem „Všechny“. Řádky jsou odkazy v mřížce: číslo objednávky žlutě tučně (1.25rem) jako číslo letu, jméno tučně a čekání + částka neutral-300, vpravo slovesný stav („připravit“ / „čeká na platbu“). Opožděná položka: oranžová on-dark, tučně, výstražný trojúhelník. Řádek, který je na ceduli, má pozadí frame.

### Cards / Containers
- **Corner Style:** 2 px.
- **Background:** bílá na šedém podkladu.
- **Shadow Strategy:** žádná (viz Elevation & Depth).
- **Border:** 1.5 px černá.
- **Internal Padding:** 20 px; záhlaví s nadpisem vlevo a odkazem „dál“ (tučně + chevron) vpravo, pod ním podtitulek small neutral-700. Šířky formulářů 42rem / 48rem.

### Status & health badges
Štítky 0.8rem tučně, roh 2 px, padding 2 × 8 px. Stav objednávky: Nová = rámeček primary-ink, Zaplacená = černá plocha (připravená k odeslání, nejtmavší), Expedovaná = good-ink plocha s fajfkou, Zrušená = neutral-200 přeškrtnutá. Zásoby: Vyprodáno = červená plocha + trojúhelník, Pod minimem = 20% oranžová + text warn-ink + trojúhelník, V pořádku = text good-ink + fajfka bez plochy.

### Inputs / Fields
- **Style:** bílá, 1.5px rám neutral-400 (hover neutral-600), roh 2 px, min. výška 40 px, padding 8 × 12 px; popisek nad polem small tučně.
- **Focus:** rám černý + 2px černý ring (místo žlutého obrysu).
- **Error:** text bad-ink pod polem; hlášení formuláře v rámečku 40% a ploše 10% tónu bad / good.

### Navigation
Černá lišta: vlevo znak (piktogram balíku v rámovém čtverci) a název s podtitulkem skladů, vpravo položky tučně 0.95rem v plné výšce lišty. Aktivní položka je žlutá plocha s černým textem, ostatní neutral-200, hover frame. Na mobilu tlačítko „Menu“ s 1.5px rámem a mřížka dvou sloupců, aktivní položka žlutá.

### Bar chart (obrat)
Sloupce bez os a legendy, hodnoty napsané nad sloupci; historie neutral-400, aktuální měsíc primary s tučným popiskem primary-ink; základna 2px černá. Nadpis karty je zjištění.

## Do's and Don'ts

### Do:
- **Do** dát každé pracovní obrazovce nejvýš jednu žlutou ceduli s jedním dalším krokem a číslem cíle.
- **Do** používat žlutou jen pro orientaci: cedule, aktivní navigace / filtr, čísla na odletové tabuli, šipka primárního tlačítka, fokus (3px žlutý obrys + 1px černá linka), výběr textu.
- **Do** psát stavy vždy s piktogramem nebo slovem a pro text na světlém pozadí brát `*-ink` odstíny.
- **Do** dávat číslům srovnání nebo cíl a nadpisům karet tvar zjištění.
- **Do** držet rohy 2 px, rámy 1.5 px černé a plochy bez stínů.
- **Do** vypnout animaci flap při `prefers-reduced-motion`.

### Don't:
- **Don't** používat žlutou pro stav, varování nebo úspěch.
- **Don't** skládat přehled jako řadu KPI karet nad grafem a tabulkami v bílých kartách.
- **Don't** přidávat stíny, gradienty ani karty v kartách.
- **Don't** používat ikonové fonty nebo cizí sady ikon; piktogramy kreslit na mřížce 24 px tahem 2.25.
- **Don't** dávat ničivé akci plné červené tlačítko vedle cedule; mimo ceduli patří danger quiet.
