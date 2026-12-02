import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-bold">Nenalezeno</h1>
      <p className="mt-2 text-neutral-600">Hledaný záznam neexistuje.</p>
      <Link href="/" className="mt-4 inline-block font-bold text-ink underline decoration-1 hover:decoration-2">Zpět na přehled</Link>
    </div>
  );
}
