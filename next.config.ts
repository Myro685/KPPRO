import type { NextConfig } from "next";

// Cache Components je vypnuté záměrně: skladová aplikace zobrazuje vždy aktuální
// stav zásob, takže každá stránka se vykresluje až při požadavku (viz app/layout.tsx).
const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
