"use client";

import { useState } from "react";
import Image from "next/image";
import { Credito } from "./Credito";
import { PORTAS } from "./fotos";
import s from "./casa.module.css";

/** Abertura do site: uma parede de portas, com uma aberta por vez. */
export function Armario() {
  const [aberta, setAberta] = useState(2);
  return (
    <div className={s.portas}>
      {PORTAS.map((p, i) => (
        <button
          key={p.titulo}
          type="button"
          className={s.porta}
          aria-expanded={aberta === i}
          onClick={() => setAberta(i)}
          onPointerEnter={(e) => e.pointerType === "mouse" && setAberta(i)}
        >
          <Image src={p.foto} alt="" fill priority={i === 2} sizes="(min-width: 821px) 55vw, 100vw" />
          {aberta === i && <Credito nome={p.credito} noTopo />}
          <span className={s.puxador} />
          <span className={s.nome}>
            {p.titulo}
            <span className={s.detalhe}>{p.detalhe}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
