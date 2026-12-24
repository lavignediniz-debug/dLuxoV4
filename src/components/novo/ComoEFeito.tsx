"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Credito } from "./Credito";
import { AMBIENTES_MARCADOS, CREDITO_MARCACOES } from "./exemplos";
import s from "./casa.module.css";

/** Foto de um ambiente nosso: cada marcação abre ao lado a foto daquele móvel. */
export function ComoEFeito({ paginas }: { paginas: Array<{ slug: string; titulo: string }> }) {
  const [ambiente, setAmbiente] = useState(0);
  const [movel, setMovel] = useState(0);
  const [foto, setFoto] = useState(0);

  const a = AMBIENTES_MARCADOS[ambiente];
  const m = a.marcacoes[movel];
  const aberta = m.fotos[foto];
  const emPe = a.base.foto.height > a.base.foto.width;

  const abrir = (i: number) => {
    setMovel(i);
    setFoto(0);
  };

  return (
    <>
      <div className={s.abas} role="group" aria-label="Ambiente">
        {AMBIENTES_MARCADOS.map(({ nome }, i) => (
          <button
            key={nome}
            type="button"
            aria-pressed={ambiente === i}
            onClick={() => {
              setAmbiente(i);
              abrir(0);
            }}
          >
            {nome}
          </button>
        ))}
      </div>

      <div className={`${s.mesa} ${emPe ? s.emPe : ""}`}>
        <div className={s.marcada}>
          <Image
            src={a.base.foto}
            alt={`${a.base.titulo}. ${a.base.detalhe}`}
            sizes={emPe ? "(min-width: 821px) 46vw, 100vw" : "(min-width: 821px) 54vw, 100vw"}
          />
          <Credito nome={a.base.credito} />
          {a.marcacoes.map((p, i) => (
            <button
              key={p.nome}
              type="button"
              className={`${s.marca} ${p.rotuloAEsquerda ? s.aEsquerda : ""}`}
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              aria-pressed={movel === i}
              onClick={() => abrir(i)}
            >
              <i />
              <span>{p.nome}</span>
            </button>
          ))}
        </div>

        <div className={s.ficha}>
          <div className={s.aberta}>
            <Image src={aberta.foto} alt={aberta.texto} fill sizes="(min-width: 821px) 46vw, 100vw" />
            <Credito nome={CREDITO_MARCACOES} />
          </div>
          <div className={s.minis}>
            {m.fotos.map((f, i) => (
              <button
                key={f.texto}
                type="button"
                aria-label={f.texto}
                aria-pressed={foto === i}
                onClick={() => setFoto(i)}
              >
                <Image src={f.foto} alt="" fill sizes="130px" />
              </button>
            ))}
          </div>
          <div aria-live="polite">
            <h3>{m.nome}</h3>
            <p>{aberta.texto}</p>
          </div>
          <Link href={`/exemplos/${a.slug}`} className={s.botao}>
            Ver {paginas.find((p) => p.slug === a.slug)?.titulo.toLowerCase()}
          </Link>
        </div>
      </div>

      <nav className={s.tipos} aria-label="Exemplos por categoria">
        {paginas.map((p) => (
          <Link key={p.slug} href={`/exemplos/${p.slug}`}>
            {p.titulo}
          </Link>
        ))}
      </nav>
    </>
  );
}
