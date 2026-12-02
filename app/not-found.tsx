import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-bold">Nenalezeno</h1>
      <p className="mt-2 text-stone-600">Hledaný záznam neexistuje.</p>
      <Link href="/" className="mt-4 inline-block text-primary-ink hover:underline">Zpět na přehled</Link>
    </div>
  );
}
