import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Hlídání tří vrstev: závislosti smí vést jen směrem
//   app (prezentace) -> lib/services (aplikační logika) -> lib/repositories (data) -> lib/db
// Porušení směru je chyba lintu, ne jen dohoda.
const dbPackages = ["drizzle-orm", "drizzle-orm/*", "pg"];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["app/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: dbPackages.filter((p) => !p.includes("*")).map((name) => ({
            name,
            message: "Prezentační vrstva nesmí pracovat s databází. Volejte službu z lib/services.",
          })),
          patterns: [
            {
              group: ["@/lib/repositories/*", "@/lib/db/*", "drizzle-orm/*"],
              message: "Prezentační vrstva smí volat jen služby z lib/services.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["lib/services/**/*.ts", "lib/domain/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            { name: "drizzle-orm", message: "Služby nepracují s ORM přímo, jen přes lib/repositories." },
            { name: "pg", message: "Služby nepracují s databází přímo, jen přes lib/repositories." },
            { name: "next/cache", message: "Služby nesmí záviset na Next.js." },
            { name: "next/navigation", message: "Služby nesmí záviset na Next.js." },
          ],
          patterns: [
            { group: ["@/lib/db/*", "drizzle-orm/*"], message: "Služby přistupují k datům jen přes lib/repositories." },
            { group: ["@/app/*"], message: "Závislost proti směru vrstev." },
          ],
        },
      ],
    },
  },
  {
    files: ["lib/domain/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            { group: ["@/lib/repositories/*", "@/lib/services/*", "@/lib/db/*", "@/app/*"], message: "Doménová logika je čistá, bez závislostí na ostatních vrstvách." },
          ],
        },
      ],
    },
  },
  {
    files: ["lib/repositories/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            { group: ["@/lib/services/*", "@/app/*"], message: "Datová vrstva nesmí volat vyšší vrstvy." },
          ],
        },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "drizzle/**", "docs/**"]),
]);

export default eslintConfig;
