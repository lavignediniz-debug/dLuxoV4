import Image from "next/image";
import { Credito } from "./Credito";
import type { Obra } from "./fotos";

/** Fotos em colunas, cada uma na sua proporção, com legenda e crédito. */
export function GradeDeObras({ obras }: { obras: Obra[] }) {
  // Com poucas fotos, menos colunas: três deixariam um lado vazio.
  const colunas = ["", "max-w-2xl", "sm:columns-2"][obras.length] ?? "sm:columns-2 lg:columns-3";
  return (
    <div className="px-[var(--margem)] pt-[clamp(12px,1.6vw,26px)]">
      <div className={`columns-1 gap-[clamp(12px,1.6vw,26px)] ${colunas}`}>
        {obras.map(({ foto, titulo, detalhe, credito }, i) => (
          <figure key={titulo} className="mb-9 break-inside-avoid">
            <div className="relative">
              <Image
                src={foto}
                alt={`${titulo}. ${detalhe}`}
                priority={i === 0}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="h-auto w-full"
              />
              <Credito nome={credito} />
            </div>
            <figcaption className="pt-3 leading-snug">
              {titulo}
              <span className="block text-[#5b5a5c]">{detalhe}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
