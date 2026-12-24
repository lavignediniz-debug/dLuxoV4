import Link from "next/link";
import { linkWhatsApp } from "./contato";

/** Atalhos sempre à mão no celular. */
export function BarraFixa() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-10 grid h-14 grid-cols-[1.4fr_1fr] md:hidden">
      <Link href="/orcamento" className="grid place-items-center border-t border-white/25 bg-[#0e0e0f] text-white">
        Orçamento grátis
      </Link>
      <a
        href={linkWhatsApp()}
        target="_blank"
        rel="noopener noreferrer"
        className="grid place-items-center border-t border-[#0e0e0f] bg-white"
      >
        WhatsApp
      </a>
    </div>
  );
}
