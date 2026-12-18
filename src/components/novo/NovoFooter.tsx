import { INSTAGRAM, WHATSAPP_EXIBICAO, linkWhatsApp } from "./contato";

export function NovoFooter() {
  return (
    <footer className="border-t border-[#1E1E1C]/10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-12 text-sm text-[#8A877F] sm:px-8 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-3xl text-[#1E1E1C]" style={{ fontFamily: "var(--font-display)" }}>
            dLuxo
          </div>
          <p className="mt-2">Marcenaria sob medida · Salvador e Litoral Norte da Bahia</p>
        </div>
        <div className="flex flex-col gap-1 md:items-end">
          <a href={linkWhatsApp()} target="_blank" rel="noopener noreferrer" className="hover:text-[#1E1E1C]">
            WhatsApp {WHATSAPP_EXIBICAO}
          </a>
          <a
            href={`https://instagram.com/${INSTAGRAM}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#1E1E1C]"
          >
            @{INSTAGRAM}
          </a>
          <span>© {new Date().getFullYear()} dLuxo Móveis Planejados</span>
        </div>
      </div>
    </footer>
  );
}
