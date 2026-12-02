import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dřevěnka – sklad",
  description: "Evidence produktů, zásob a objednávek",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="cs" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
