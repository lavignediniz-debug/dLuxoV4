import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-serif",
});

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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
