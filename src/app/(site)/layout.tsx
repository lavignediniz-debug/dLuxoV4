import type { Metadata } from "next";
import { Geist, Instrument_Serif } from "next/font/google";
import { NovoHeader } from "@/components/novo/NovoHeader";
import { NovoFooter } from "@/components/novo/NovoFooter";

// Site público no visual "ateliê": linho, grafite e freijó.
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
  title: "dLuxo · Orçamento grátis de móveis planejados em Salvador",
  description:
    "Envie a planta ou o 3D e veja na hora as faixas de preço do seu planejado em Salvador e Litoral Norte. Grátis e sem vendedor.",
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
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
