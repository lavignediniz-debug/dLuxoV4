import type { Metadata } from "next";
import { Geist, Instrument_Serif } from "next/font/google";
import { NovoHeader } from "@/components/novo/NovoHeader";
import { NovoFooter } from "@/components/novo/NovoFooter";

// Prévia do visual novo ("ateliê"): linho, grafite e freijó.
// Fica fora do Google até ser aprovado e virar o site principal.
const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-display",
});

const body = Geist({
  subsets: ["latin"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: "dLuxo · Marcenaria sob medida em Salvador",
  description:
    "Marcenaria sob medida para projetos de arquitetura em Salvador e Litoral Norte. Lâmina natural, laca, ferragens Blum e montagem própria.",
  robots: { index: false, follow: false },
};

export default function NovoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${display.variable} ${body.variable} min-h-screen bg-[#F5F1EA] text-[#1E1E1C] antialiased`}
      style={{ fontFamily: "var(--font-body), system-ui, sans-serif" }}
    >
      <NovoHeader />
      {children}
      <NovoFooter />
    </div>
  );
}
