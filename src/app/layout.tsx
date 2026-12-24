import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Fontes (licença SIL OFL) no projeto: buscar no Google Fonts já derrubou uma publicação.
const serif = localFont({
  src: "../fontes/cormorant-garamond-latin.woff2",
  weight: "300 700",
  variable: "--font-serif",
});

const sans = localFont({
  src: "../fontes/plus-jakarta-sans-latin.woff2",
  weight: "200 800",
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "dLuxo · Marcenaria sob medida em Salvador",
  description:
    "Descubra quanto custa o seu móvel planejado com o orçamento grátis da dLuxo: envie a planta e veja as faixas de preço de Salvador na hora, sem vendedor.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${serif.variable} ${sans.variable}`}>
      <body className="font-sans min-h-screen flex flex-col bg-dluxo-obsidian text-dluxo-sand">
        {children}
      </body>
    </html>
  );
}
