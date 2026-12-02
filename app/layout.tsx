import type { Metadata } from "next";
import { Nav } from "./_components/Nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dřevěnka – sklad",
  description: "Evidence produktů, zásob a objednávek",
};

// Každá stránka čte aktuální stav skladu z databáze, nic se nepředgenerovává.
export const dynamic = "force-dynamic";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="cs" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-ground text-ink">
        <Nav />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-7 pb-10">{children}</main>
        <footer className="border-t border-neutral-300 py-4 text-center text-xs text-neutral-700">
          Dřevěnka s.r.o. – skladová evidence · semestrální projekt PPRO
        </footer>
      </body>
    </html>
  );
}
