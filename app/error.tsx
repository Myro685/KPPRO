"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-bold">Něco se pokazilo</h1>
      <p className="mt-2 text-stone-600">Stránku se nepodařilo načíst. Běží databáze?</p>
      <button onClick={reset} className="mt-4 rounded-md bg-primary px-4 py-2 text-sm text-white hover:bg-primary-ink">
        Zkusit znovu
      </button>
    </div>
  );
}
