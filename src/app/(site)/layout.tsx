import type { CSSProperties } from "react";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { NovoHeader } from "@/components/novo/NovoHeader";
import { NovoFooter } from "@/components/novo/NovoFooter";

// Site público com a identidade da logo: cinza, preto e branco, letra geométrica fina.
// Jost (licença SIL OFL) fica no projeto para a publicação não depender do Google Fonts.
const jost = localFont({ src: "../../components/novo/jost-latin.woff2", weight: "300 500" });

export const metadata: Metadata = {
  title: "dLuxo · Móveis planejados em Salvador, com orçamento grátis",
  description:
    "Móveis sob medida para o projeto do seu arquiteto. Envie a planta ou o 3D e veja na hora as faixas de preço em Salvador e Litoral Norte. Grátis e sem vendedor.",
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${jost.className} min-h-screen overflow-x-clip bg-white text-[17px] leading-[1.55] text-[#0e0e0f] antialiased [&_:focus-visible]:outline [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-current`}
      style={{ "--margem": "clamp(18px, 3.4vw, 56px)" } as CSSProperties}
    >
      <NovoHeader />
      {children}
      <NovoFooter />
    </div>
  );
}
