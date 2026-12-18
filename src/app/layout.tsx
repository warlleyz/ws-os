import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "warlleys.dev",
  description: "Portfólio de Warlley."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
