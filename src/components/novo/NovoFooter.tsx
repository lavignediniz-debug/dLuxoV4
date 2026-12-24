import { CNPJ } from "./contato";
import { CREDITO_FOTOS } from "./fotos";
import { Logo } from "./Logo";

export function NovoFooter() {
  return (
    <footer className="bg-[#0e0e0f] px-[var(--margem)] pb-24 pt-[clamp(56px,7vw,110px)] text-white md:pb-9">
      <Logo traco={7} className="w-full" />
      <p className="mt-[clamp(40px,6vw,80px)] flex flex-wrap justify-between gap-x-8 gap-y-1 text-base text-[#c9c8ca]">
        <span>dLuxo Móveis Planejados, Salvador</span>
        <span>CNPJ {CNPJ}</span>
        <span>{CREDITO_FOTOS}</span>
      </p>
    </footer>
  );
}
