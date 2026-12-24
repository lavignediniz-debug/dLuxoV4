"use client";

import { useEffect } from "react";
import { WHATSAPP_EXIBICAO, linkWhatsApp } from "./contato";
import { botaoPrincipal, titulo } from "./estilo";

const INTERVALO_MS = 4000;

interface Props {
  codigo: string;
  finalDoNumero: string;
  verificar: () => void;
}

/** O cliente manda o código pelo WhatsApp e a tela segue sozinha quando ele chega. */
export function ConfirmarWhatsApp({ codigo, finalDoNumero, verificar }: Props) {
  useEffect(() => {
    // Com a aba escondida não há por que perguntar; ao voltar do WhatsApp, confere na hora.
    const conferir = () => {
      if (document.visibilityState === "visible") verificar();
    };
    const t = setInterval(conferir, INTERVALO_MS);
    document.addEventListener("visibilitychange", conferir);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", conferir);
    };
  }, [verificar]);

  return (
    <main className="mx-auto max-w-3xl px-5 pt-16 pb-28 sm:px-8 sm:pt-24">
      <p className="text-base text-[#5b5a5c]">Orçamento grátis · confirmar WhatsApp</p>
      <h1 className="mt-6 text-5xl leading-[1.04] sm:text-6xl" style={titulo}>
        Confirme que é você.
      </h1>
      <p className="mt-8 max-w-xl text-lg leading-relaxed text-[#0e0e0f]/75">
        Toque no botão e envie a mensagem que já vem pronta, usando o WhatsApp com final {finalDoNumero}. Sem
        senha e sem cadastro.
      </p>
      <a
        href={linkWhatsApp(`Olá! Quero confirmar meu WhatsApp para o orçamento grátis. Código: ${codigo}`)}
        target="_blank"
        rel="noopener noreferrer"
        className={`${botaoPrincipal} mt-10 w-full sm:w-auto`}
      >
        Confirmar pelo WhatsApp
      </a>
      <p role="status" className="mt-8 text-base text-[#5b5a5c]">
        Depois de enviar, volte para esta tela. Ela continua sozinha em alguns segundos.
      </p>
      <p className="mt-10 max-w-xl border-t border-[#0e0e0f]/10 pt-6 text-base leading-relaxed text-[#5b5a5c]">
        Está no computador? Envie <span className="whitespace-nowrap text-[#0e0e0f]">{codigo}</span> do seu celular
        para <span className="whitespace-nowrap">{WHATSAPP_EXIBICAO}</span>.
      </p>
    </main>
  );
}
