"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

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

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="border-b border-stone-950 bg-stone-900 text-stone-50">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-bold tracking-tight">
          Dřevěnka · sklad
        </Link>
        <button
          type="button"
          className="rounded border border-stone-500 px-3 py-1 text-sm md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
        >
          Menu
        </button>
        <nav className="hidden gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded px-3 py-1.5 text-sm ${isActive(l.href) ? "bg-stone-700 font-semibold" : "hover:bg-stone-800"}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
      {open && (
        <nav className="flex flex-col border-t border-stone-700 px-4 py-2 md:hidden">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`rounded px-3 py-2 text-sm ${isActive(l.href) ? "bg-stone-700 font-semibold" : ""}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
