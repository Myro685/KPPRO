"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Close, Menu, Parcel } from "./icons";

const links = [
  { href: "/", label: "Přehled" },
  { href: "/objednavky", label: "Objednávky" },
  { href: "/produkty", label: "Produkty" },
  { href: "/sklad", label: "Zásoby" },
  { href: "/pohyby", label: "Pohyby" },
  { href: "/zakaznici", label: "Zákazníci" },
  { href: "/kategorie", label: "Kategorie" },
  { href: "/reporty", label: "Obrat" },
];

/** Černá cedulová lišta; žlutě svítí jen místo, kde právě jste. */
export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="bg-ink text-white">
      <div className="mx-auto flex max-w-6xl items-stretch justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-3 py-2.5">
          <span className="inline-grid size-9 place-items-center rounded-xs border border-neutral-600 bg-frame text-white">
            <Parcel className="size-5" />
          </span>
          <span className="leading-tight">
            <span className="block text-lg font-bold">Dřevěnka</span>
            <span className="block text-xs text-neutral-300">sklad Hradec · garáž Třebechovice</span>
          </span>
        </Link>
        <button
          type="button"
          className="my-2.5 inline-flex items-center gap-2 rounded-xs border-[1.5px] border-neutral-500 px-3 text-sm font-bold md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-nav"
        >
          {open ? <Close className="size-4" /> : <Menu className="size-4" />}
          Menu
        </button>
        <nav className="hidden items-stretch md:flex" aria-label="Hlavní navigace">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={`flex items-center px-3 text-[0.95rem] font-bold transition-colors ${
                isActive(l.href) ? "bg-sign text-ink" : "text-neutral-200 hover:bg-frame hover:text-white"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
      {open && (
        <nav id="mobile-nav" className="grid grid-cols-2 gap-px border-t border-frame bg-frame md:hidden" aria-label="Hlavní navigace">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={`px-4 py-3.5 text-base font-bold ${isActive(l.href) ? "bg-sign text-ink" : "bg-ink text-white"}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
