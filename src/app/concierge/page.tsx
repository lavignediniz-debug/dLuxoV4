"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Compass, Ruler, Layers, MessageCircle, ArrowUpRight, Award } from "lucide-react";

function ConciergeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const srcParam = searchParams.get("src") || "INSTAGRAM_BIO";
  const postParam = searchParams.get("post") || undefined;
  const arqParam = searchParams.get("arq") || undefined;

  const trackAndNavigate = async (
    destination: "INSIGHT" | "GOOGLE_MEET" | "PORTFOLIO" | "WHATSAPP",
    targetUrl: string,
    external = false
  ) => {
    try {
      sessionStorage.setItem("dluxo_lead_channel", srcParam);
      if (arqParam) sessionStorage.setItem("dluxo_ref_architect", arqParam);

      await fetch("/api/track-origin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: srcParam,
          campaignOrPost: postParam,
          referringArchitect: arqParam,
          destination,
        }),
      });
    } catch {
      // Prossegue navegação sem travar UX do cliente
    }

    if (external) {
      window.open(targetUrl, "_blank", "noopener,noreferrer");
    } else {
      router.push(targetUrl);
    }
  };

  const whatsappDirectUrl = `https://wa.me/5571992329578?text=${encodeURIComponent(
    "Olá equipe DLUXO! Vim pelo Instagram (@dluxomoveisplanejados) e gostaria de atendimento."
  )}`;

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top,#B89158_0%,transparent_55%)] pointer-events-none" />

      <div className="max-w-md w-full glass-panel rounded-3xl p-7 sm:p-9 space-y-7 relative shadow-2xl">
        {/* IDENTIDADE EDITORIAL DLUXO SIGNATURE */}
        <div className="text-center space-y-3">
          <img
            src="/portfolio/logo-dluxo.jpg"
            alt="DLUXO Marcenaria Arquitetônica"
            className="w-16 h-16 rounded-2xl mx-auto object-cover border border-dluxo-bronze/50 shadow-lg"
          />
          <div>
            <h1 className="font-serif text-3xl tracking-[0.18em] text-dluxo-sand font-semibold">
              DLUXO
            </h1>
            <p className="text-[11px] uppercase tracking-[0.22em] text-dluxo-bronze mt-1">
              Marcenaria Arquitetônica · Salvador
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-dluxo-obsidian/80 border border-white/10 text-[11px] text-dluxo-stone">
            <Award className="w-3.5 h-3.5 text-dluxo-bronze" />
            <span>Mostra Casas Conceito · Projetos Assinados</span>
          </div>
        </div>

        {/* MICROTEXTO ACOLHEDOR PARA REDUZIR HESITAÇÃO */}
        <div className="pt-2 border-t border-white/10 text-center">
          <p className="text-xs sm:text-sm text-dluxo-sand/90 font-medium">
            Como podemos conduzir o seu projeto hoje?
          </p>
        </div>

        {/* OS 4 CAMINHOS ENXUTOS E DIRETOS */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={() =>
              trackAndNavigate("INSIGHT", `/insight?src=${encodeURIComponent(srcParam)}`)
            }
            className="w-full p-4 rounded-2xl bg-dluxo-bronze text-dluxo-obsidian font-bold text-sm flex items-center justify-between hover:bg-dluxo-bronzeLight transition shadow-lg shadow-dluxo-bronze/15"
          >
            <span className="inline-flex items-center gap-3">
              <Compass className="w-5 h-5 shrink-0" />
              Tenho Projeto Arquitetônico
            </span>
            <ArrowUpRight className="w-4 h-4 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() =>
              trackAndNavigate(
                "GOOGLE_MEET",
                `/agendar-reuniao?src=ARQUITETO_PARCEIRO`
              )
            }
            className="w-full p-4 rounded-2xl bg-dluxo-obsidian/90 border border-dluxo-bronze/40 text-dluxo-sand font-semibold text-sm flex items-center justify-between hover:border-dluxo-bronze transition"
          >
            <span className="inline-flex items-center gap-3">
              <Ruler className="w-5 h-5 text-dluxo-bronze shrink-0" />
              Sou Arquiteto(a) ou Designer
            </span>
            <ArrowUpRight className="w-4 h-4 text-dluxo-bronze shrink-0" />
          </button>

          <button
            type="button"
            onClick={() =>
              trackAndNavigate("PORTFOLIO", `/projetos?src=${encodeURIComponent(srcParam)}`)
            }
            className="w-full p-4 rounded-2xl bg-dluxo-obsidian/90 border border-white/15 text-dluxo-sand font-semibold text-sm flex items-center justify-between hover:border-dluxo-bronze/50 transition"
          >
            <span className="inline-flex items-center gap-3">
              <Layers className="w-5 h-5 text-dluxo-bronze shrink-0" />
              Ver Obras e Portfólio
            </span>
            <ArrowUpRight className="w-4 h-4 text-dluxo-stone shrink-0" />
          </button>

          <button
            type="button"
            onClick={() =>
              trackAndNavigate("WHATSAPP", whatsappDirectUrl, true)
            }
            className="w-full p-4 rounded-2xl bg-dluxo-obsidian/90 border border-white/15 text-dluxo-sand font-semibold text-sm flex items-center justify-between hover:border-emerald-500/50 transition"
          >
            <span className="inline-flex items-center gap-3">
              <MessageCircle className="w-5 h-5 text-emerald-400 shrink-0" />
              Falar com a DLUXO
            </span>
            <ArrowUpRight className="w-4 h-4 text-dluxo-stone shrink-0" />
          </button>
        </div>

        <p className="text-center text-[11px] text-dluxo-stone">
          Caminho das Árvores · Salvador — BA
        </p>
      </div>
    </div>
  );
}

export default function ConciergePage() {
  return (
    <Suspense fallback={<div className="min-h-[70vh]" />}>
      <ConciergeContent />
    </Suspense>
  );
}
