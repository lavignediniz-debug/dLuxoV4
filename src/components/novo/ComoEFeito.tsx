"use client";

import { useState } from "react";
import Image from "next/image";
import { Credito } from "./Credito";
import { CATEGORIAS } from "./fotos";
import s from "./casa.module.css";

/** Desenho técnico de uma cozinha: cada ponto abre um jeito de fazer. */
export function ComoEFeito() {
  const [ativa, setAtiva] = useState(1);
  const c = CATEGORIAS[ativa];
  return (
    <div className={s.mesa}>
      <div>
        <div className={s.desenho}>
<svg viewBox="0 0 1000 560" role="img" aria-label="Vista frontal de uma cozinha: torre, bancada com pia, gaveteiros, armários aéreos, nichos e painel ripado">
        <path d="M30 500H970" strokeWidth="3" />
        <path d="M60 60H210V484H60ZM60 200H210M60 310H210M76 214H194V296H76ZM76 324H194V396H76ZM60 410H210M88 228H182M88 338H182" />
        <path d="M210 60H640V190H210M317 60V190M424 60V190M532 60V190" />
        <path d="M210 296H720V312H210Z" />
        <path d="M210 312V484H720V312M340 312V484M470 312V484M405 312V484M470 366H720M470 424H720M595 312V484" />
        <path d="M228 190V126A36 36 0 0 1 300 126V190M228 158H300" />
        <path d="M385 296V244Q385 222 407 222T429 244V252M352 296H458" />
        <path d="M640 60H720V296M640 60V190H720M640 125H720" strokeWidth="3" />
        <path d="M660 125V98H672V125M680 125V104H690V125M656 190V164H704V190" />
        <path d="M720 60H940V484H720M742 60V484M764 60V484M786 60V484M808 60V484M830 60V484M852 60V484M874 60V484M896 60V484M918 60V484" />
        <path d="M60 484V500M940 484V500" />
        <g strokeWidth="1"><path d="M60 530H940M60 522V538M210 522V538M720 522V538M940 522V538" /></g>
        <text x="135" y="552">70</text><text x="465" y="552">240</text><text x="830" y="552">104</text>
      </svg>
          {CATEGORIAS.map((p, i) => (
            <button
              key={p.titulo}
              type="button"
              className={s.ponto}
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              aria-label={p.titulo}
              aria-pressed={ativa === i}
              onClick={() => setAtiva(i)}
            />
          ))}
        </div>
        <div className={s.tipos}>
          {CATEGORIAS.map((p, i) => (
            <button key={p.titulo} type="button" aria-pressed={ativa === i} onClick={() => setAtiva(i)}>
              {p.titulo}
            </button>
          ))}
        </div>
      </div>
      <div className={s.ficha} aria-live="polite">
        <div className="relative">
          <Image src={c.foto} alt={c.titulo} sizes="(min-width: 821px) 33vw, 100vw" />
          <Credito nome={c.credito} />
        </div>
        <h3>{c.titulo}</h3>
        <p>{c.detalhe}</p>
      </div>
    </div>
  );
}
