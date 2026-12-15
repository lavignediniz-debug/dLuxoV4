"use client";

import { useState } from "react";
import Link from "next/link";
import type { InteractiveEnvironmentReport } from "@/lib/ai/dluxo-insight-agent";
import {
  Compass,
  Layers,
  Droplets,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  TrendingDown,
  Video,
  MessageCircle,
  Ruler,
  CheckSquare,
  Square,
} from "lucide-react";

interface RoomViewData {
  id: string;
  roomOrder: number;
  roomName: string;
  roomType: string;
  equivalentAreaM2: number;
  report: InteractiveEnvironmentReport;
}

interface InteractiveSessionDashboardProps {
  sessionId: string;
  clientName: string;
  obraCity: string;
  obraNeighborhood: string;
  obraCep: string;
  constructionStage: string;
  architectName?: string | null;
  initialWhatsappOptIn: boolean;
  whatsappOfficialNumber: string;
  rooms: RoomViewData[];
}

function formatBrl(val: number): string {
  return val.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });
}

export function InteractiveSessionDashboard({
  sessionId,
  clientName,
  obraCity,
  obraNeighborhood,
  obraCep,
  architectName,
  initialWhatsappOptIn,
  whatsappOfficialNumber,
  rooms,
}: InteractiveSessionDashboardProps) {
  const [activeTab, setActiveTab] = useState<number>(0); // 0 = Visão Geral, 1..N = Ambiente
  const [checkedChecklist, setCheckedChecklist] = useState<Record<string, boolean>>({});
  const [optIn, setOptIn] = useState(initialWhatsappOptIn);
  const [savingOptIn, setSavingOptIn] = useState(false);

  const toggleOptIn = async (next: boolean) => {
    setOptIn(next);
    setSavingOptIn(true);
    try {
      await fetch("/api/insight/optin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, optIn: next }),
      });
    } finally {
      setSavingOptIn(false);
    }
  };

  // Totais consolidados para a Aba 0
  const consolidatedBands = rooms[0]?.report.engineering.marketBandsSalvador.map(
    (band, bIdx) => {
      const minSum = rooms.reduce(
        (acc, r) =>
          acc + (r.report.engineering.marketBandsSalvador[bIdx]?.minBrl ?? 0),
        0
      );
      const maxSum = rooms.reduce(
        (acc, r) =>
          acc + (r.report.engineering.marketBandsSalvador[bIdx]?.maxBrl ?? 0),
        0
      );
      return {
        ...band,
        minBrl: minSum,
        maxBrl: maxSum,
      };
    }
  ) ?? [];

  const totalEqArea = rooms.reduce((acc, r) => acc + r.equivalentAreaM2, 0);
  const activeRoom = activeTab > 0 ? rooms[activeTab - 1] : null;

  const whatsappUrl = `https://wa.me/${whatsappOfficialNumber.replace(
    /\D/g,
    ""
  )}?text=${encodeURIComponent(
    `Olá equipe DLUXO! Acabei de analisar meu projeto no painel DLUXO Insight (${rooms.length} ambiente(s) em ${obraNeighborhood}, ${obraCity}) e gostaria de conversar sobre uma proposta exata.`
  )}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* CABEÇALHO DO PAINEL WEB EXCLUSIVO (100% NO SITE) */}
      <div className="rounded-3xl border border-dluxo-bronze/35 bg-gradient-to-r from-dluxo-charcoal via-dluxo-graphite to-dluxo-charcoal p-7 sm:p-9 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-dluxo-bronze font-bold">
              <Compass className="w-4 h-4" />
              Painel Interativo Exclusivo no Site · DLUXO Insight
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-dluxo-sand">
              Diagnóstico de {clientName}
            </h1>
            <p className="text-xs sm:text-sm text-dluxo-stone">
              Obra: {obraNeighborhood} ({obraCity}) · CEP {obraCep}
              {architectName ? ` · Projeto: ${architectName}` : ""} ·{" "}
              <strong>{totalEqArea.toFixed(1)} m² equivalentes mapeados</strong>
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/agendar-reuniao"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-dluxo-bronze/40 bg-dluxo-obsidian text-xs font-bold uppercase tracking-wider text-dluxo-sand hover:border-dluxo-bronze transition"
            >
              <Video className="w-4 h-4 text-dluxo-bronze" />
              Agendar Google Meet
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold uppercase tracking-wider hover:bg-dluxo-bronzeLight transition"
            >
              <MessageCircle className="w-4 h-4" />
              Pedir Proposta Exata DLUXO
            </a>
          </div>
        </div>

        {/* BARRA DE ABAS POR AMBIENTE */}
        <div className="flex flex-wrap gap-2 pt-3 border-t border-white/10">
          <button
            type="button"
            onClick={() => setActiveTab(0)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
              activeTab === 0
                ? "bg-dluxo-bronze text-dluxo-obsidian"
                : "bg-dluxo-obsidian/70 text-dluxo-sand/80 hover:text-dluxo-bronzeLight border border-white/10"
            }`}
          >
            Visão Geral ({rooms.length} {rooms.length === 1 ? "Ambiente" : "Ambientes"})
          </button>
          {rooms.map((r, idx) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setActiveTab(idx + 1)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
                activeTab === idx + 1
                  ? "bg-dluxo-bronze text-dluxo-obsidian"
                  : "bg-dluxo-obsidian/70 text-dluxo-sand/80 hover:text-dluxo-bronzeLight border border-white/10"
              }`}
            >
              {idx + 1}. {r.roomName}
            </button>
          ))}
        </div>
      </div>

      {/* ABA 0: VISÃO GERAL CONSOLIDADA + BÚSSOLA DE ESTÁGIO DE OBRA */}
      {activeTab === 0 && (
        <div className="space-y-8">
          {/* BÚSSOLA DE ESTÁGIO DE OBRA (PRÉ-PINTURA) */}
          <div className="rounded-3xl border border-dluxo-bronze/30 bg-dluxo-charcoal p-7 space-y-3">
            <div className="flex items-center gap-2.5 text-dluxo-bronze text-xs font-bold uppercase tracking-wider">
              <Ruler className="w-4 h-4" />
              Orientação de Cronograma de Obra (Evite Dor de Cabeça)
            </div>
            <h2 className="font-serif text-2xl text-dluxo-sand">
              Qual o momento certo para fechar e medir sua marcenaria?
            </h2>
            <p className="text-sm text-dluxo-sand/90 leading-relaxed">
              {rooms[0]?.report.constructionStageAdvice.currentStageAssessment}
            </p>
            <p className="text-xs text-dluxo-bronzeLight bg-dluxo-obsidian/70 p-4 rounded-xl border border-white/5">
              {rooms[0]?.report.constructionStageAdvice.idealMomentRule}
            </p>
          </div>

          {/* CONSOLIDADO DAS 5 FAIXAS EM SALVADOR */}
          <div className="rounded-3xl border border-white/10 bg-dluxo-charcoal p-7 sm:p-8 space-y-6">
            <div>
              <span className="text-xs uppercase tracking-[0.2em] text-dluxo-bronze font-semibold">
                Soma Estimada dos {rooms.length} Ambientes em Salvador &amp; RMS
              </span>
              <h2 className="font-serif text-3xl text-dluxo-sand mt-1">
                Comparativo Global das 5 Categorias de Fornecedores
              </h2>
              <p className="text-xs text-dluxo-stone mt-1">
                Referência de Alto Padrão calculada na base estrutural de 18mm integral +
                fundo 6mm e vedação nos 4 topos. Clique nas abas acima para inspecionar os
                detalhes de cada ambiente separadamente.
              </p>
            </div>

            <div className="space-y-4">
              {consolidatedBands.map((b) => (
                <div
                  key={b.key}
                  className={`rounded-2xl p-5 border transition ${
                    b.highlightDluxo
                      ? "bg-dluxo-graphite border-2 border-dluxo-bronze shadow-lg shadow-dluxo-bronze/10"
                      : "bg-dluxo-obsidian/70 border-white/10"
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-serif text-xl text-dluxo-sand font-semibold">
                        {b.label}
                      </span>
                      {b.highlightDluxo && (
                        <span className="px-2.5 py-0.5 rounded-full bg-dluxo-bronze text-dluxo-obsidian text-[10px] font-bold uppercase">
                          Melhor Custo-Benefício Real
                        </span>
                      )}
                    </div>
                    <div className="font-serif text-2xl text-dluxo-bronzeLight font-bold">
                      {formatBrl(b.minBrl)} a {formatBrl(b.maxBrl)}
                    </div>
                  </div>
                  <p className="text-xs text-dluxo-sand/80 mt-2">{b.summaryIncluded}</p>
                  <p className="text-xs text-dluxo-stone mt-1">
                    <strong>Ponto de Atenção:</strong> {b.hiddenRiskOrAdvantage}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ABAS 1..4: OS 6 BLOCOS INTERATIVOS DO AMBIENTE SELECIONADO */}
      {activeRoom && (
        <div className="space-y-8">
          {/* BLOCO 1: ESCOPO MAPEADO, MACRO 18MM & EXCLUSÕES */}
          <section className="rounded-3xl border border-white/10 bg-dluxo-charcoal p-7 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <span className="text-xs uppercase tracking-wider text-dluxo-bronze font-bold">
                  Bloco 1 · Escopo &amp; Porte Construtivo
                </span>
                <h2 className="font-serif text-3xl text-dluxo-sand mt-1">
                  {activeRoom.roomName}
                </h2>
                <p className="text-sm text-dluxo-sand/80 mt-2 max-w-3xl">
                  {activeRoom.report.executiveSummary}
                </p>
              </div>
              <div className="shrink-0 rounded-2xl bg-dluxo-obsidian border border-dluxo-bronze/30 px-5 py-4 text-center">
                <div className="text-[11px] uppercase tracking-wider text-dluxo-stone">
                  Complexidade
                </div>
                <div className="font-serif text-3xl text-dluxo-bronzeLight font-bold">
                  Nível {activeRoom.report.engineering.complexityScore1to5}/5
                </div>
                <div className="text-xs text-dluxo-sand/80 mt-0.5">
                  ~{activeRoom.equivalentAreaM2.toFixed(1)} m² equiv.
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-dluxo-obsidian/70 border border-white/5">
                <div className="text-[11px] text-dluxo-stone">Volume Base 18mm</div>
                <div className="text-sm font-bold text-dluxo-sand mt-1">
                  {activeRoom.report.engineering.macroEstimate.sheets18mmRange}
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-dluxo-obsidian/70 border border-white/5">
                <div className="text-[11px] text-dluxo-stone">Cortes de Precisão</div>
                <div className="text-sm font-bold text-dluxo-sand mt-1">
                  {activeRoom.report.engineering.macroEstimate.linearCutMetersRange}
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-dluxo-obsidian/70 border border-white/5">
                <div className="text-[11px] text-dluxo-stone">Vedação 4 Topos + ABS 1mm</div>
                <div className="text-sm font-bold text-dluxo-bronzeLight mt-1">
                  {activeRoom.report.engineering.macroEstimate.edgeBanding4SidesMetersRange}
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-dluxo-obsidian/70 border border-white/5">
                <div className="text-[11px] text-dluxo-stone">Ferragens Principais</div>
                <div className="text-xs font-semibold text-dluxo-sand mt-1">
                  ~{activeRoom.report.engineering.macroEstimate.hingesWithDamperApprox} dobradiças ·{" "}
                  ~{activeRoom.report.engineering.macroEstimate.hiddenSlidesPairsApprox} pares ocultas
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-3">
                <h3 className="text-xs uppercase tracking-wider text-dluxo-bronze font-bold">
                  Móveis Considerados neste Ambiente
                </h3>
                {activeRoom.report.scopeIdentified.includedItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-dluxo-obsidian/60 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-sm font-semibold text-dluxo-sand">
                        {item.title}
                      </div>
                      <div className="text-xs text-dluxo-stone mt-0.5">
                        {item.dimensionsLabel} · {item.notes}
                      </div>
                    </div>
                    <span className="self-start sm:self-center px-2.5 py-0.5 rounded-full bg-white/5 text-[10px] text-dluxo-bronzeLight border border-white/10">
                      [{item.sourceBadge}]
                    </span>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="p-4 rounded-2xl bg-dluxo-obsidian/60 border border-white/10 space-y-2">
                  <div className="text-xs uppercase tracking-wider text-amber-300 font-bold">
                    Itens Fora do Escopo de Marcenaria
                  </div>
                  <ul className="space-y-1 text-xs text-dluxo-stone">
                    {activeRoom.report.scopeIdentified.excludedItems.map((ex, i) => (
                      <li key={i}>• {ex}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-4 rounded-2xl bg-dluxo-obsidian/60 border border-dluxo-bronze/25 text-xs text-dluxo-sand/85">
                  <strong className="text-dluxo-bronzeLight block mb-1">
                    Alerta Informativo de Iluminação LED:
                  </strong>
                  {activeRoom.report.scopeIdentified.ledLinearAlert}
                </div>
              </div>
            </div>
          </section>

          {/* BLOCO 2: AS 5 FAIXAS DE MERCADO EM SALVADOR PARA ESTE AMBIENTE */}
          <section className="rounded-3xl border border-white/10 bg-dluxo-charcoal p-7 space-y-5">
            <div>
              <span className="text-xs uppercase tracking-wider text-dluxo-bronze font-bold">
                Bloco 2 · Estimativa Financeira Regional (Salvador &amp; RMS)
              </span>
              <h3 className="font-serif text-3xl text-dluxo-sand mt-1">
                Faixas de Investimento para {activeRoom.roomName}
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-3.5">
              {activeRoom.report.engineering.marketBandsSalvador.map((b) => (
                <div
                  key={b.key}
                  className={`p-5 rounded-2xl border ${
                    b.highlightDluxo
                      ? "bg-dluxo-graphite border-2 border-dluxo-bronze"
                      : "bg-dluxo-obsidian/65 border-white/10"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="font-serif text-xl text-dluxo-sand font-semibold">
                      {b.label}
                    </span>
                    <span className="font-serif text-2xl text-dluxo-bronzeLight font-bold">
                      {formatBrl(b.minBrl)} — {formatBrl(b.maxBrl)}
                    </span>
                  </div>
                  <p className="text-xs text-dluxo-sand/85 mt-2">{b.summaryIncluded}</p>
                  <p className="text-xs text-dluxo-stone mt-1">{b.hiddenRiskOrAdvantage}</p>
                </div>
              ))}
            </div>
          </section>

          {/* BLOCO 3: RAIO-X MARCENARIA PURA VS MODULADO + ONDE MARCENARIAS MENORES PECAM */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-3xl border border-dluxo-bronze/35 bg-dluxo-charcoal p-6 space-y-3">
              <Layers className="w-6 h-6 text-dluxo-bronze" />
              <h3 className="font-serif text-2xl text-dluxo-sand">
                O Que Exige Marcenaria Pura Aqui
              </h3>
              <ul className="space-y-2 text-xs text-dluxo-sand/85 leading-relaxed">
                {activeRoom.report.marcenariaVsModulado.requiresCustomMarcenaria.map(
                  (item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-dluxo-bronze shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  )
                )}
              </ul>
            </div>

            <div className="rounded-3xl border border-white/10 bg-dluxo-charcoal p-6 space-y-3">
              <Compass className="w-6 h-6 text-sky-400" />
              <h3 className="font-serif text-2xl text-dluxo-sand">
                Onde o Modulado Atenderia
              </h3>
              <ul className="space-y-2 text-xs text-dluxo-stone leading-relaxed">
                {activeRoom.report.marcenariaVsModulado.whereModuladoWorks.map(
                  (item, i) => (
                    <li key={i}>• {item}</li>
                  )
                )}
              </ul>
            </div>

            <div className="rounded-3xl border border-rose-500/30 bg-dluxo-charcoal p-6 space-y-3">
              <AlertTriangle className="w-6 h-6 text-rose-400" />
              <h3 className="font-serif text-2xl text-dluxo-sand">
                Onde Marcenarias Menores Pecam
              </h3>
              <ul className="space-y-2 text-xs text-dluxo-sand/80 leading-relaxed">
                {activeRoom.report.marcenariaVsModulado.smallCarpentryPitfalls.map(
                  (item, i) => (
                    <li key={i}>• {item}</li>
                  )
                )}
              </ul>
            </div>
          </section>

          {/* BLOCO 4: PROTEÇÃO HÍDRICA (HIDRÓFUGO / NAVAL RESINADO / WFP) & ALERTAS DE OBRA */}
          <section className="rounded-3xl border border-white/10 bg-dluxo-charcoal p-7 space-y-6">
            <div className="flex items-center gap-3">
              <Droplets className="w-6 h-6 text-dluxo-bronze" />
              <div>
                <span className="text-xs uppercase tracking-wider text-dluxo-bronze font-bold">
                  Bloco 4 · Clima Litorâneo de Salvador &amp; Infraestrutura
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl text-dluxo-sand">
                  {activeRoom.report.moistureAndCoastProtection.recommendedTier}
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {activeRoom.report.moistureAndCoastProtection.technicalComparison.map(
                (sub, i) => (
                  <div
                    key={i}
                    className="p-5 rounded-2xl bg-dluxo-obsidian/70 border border-white/10 space-y-2"
                  >
                    <div className="font-serif text-xl text-dluxo-bronzeLight font-semibold">
                      {sub.substrate}
                    </div>
                    <div className="text-[11px] uppercase tracking-wider text-dluxo-stone">
                      {sub.indication}
                    </div>
                    <p className="text-xs text-dluxo-sand/85 leading-relaxed">
                      {sub.benefit}
                    </p>
                  </div>
                )
              )}
            </div>

            <div className="p-5 rounded-2xl bg-dluxo-obsidian/60 border border-white/5 space-y-2">
              <div className="text-xs uppercase tracking-wider text-dluxo-bronze font-bold">
                Verificações Obrigatórias na Obra antes da Montagem:
              </div>
              {activeRoom.report.moistureAndCoastProtection.worksiteAlerts.map(
                (w, i) => (
                  <div key={i} className="text-xs text-dluxo-sand/80">
                    • {w}
                  </div>
                )
              )}
            </div>
          </section>

          {/* BLOCO 5: CONSULTORIA DUPLA AUTÔNOMA (ECONOMIZAR vs UPGRADE DE SONHO) */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-3xl border border-sky-500/30 bg-dluxo-charcoal p-7 space-y-4">
              <div className="flex items-center gap-2.5 text-sky-300 text-xs font-bold uppercase tracking-wider">
                <TrendingDown className="w-4 h-4" />
                Como Economizar Mantendo o Mesmo Visual
              </div>
              <p className="text-xs text-dluxo-stone">
                Incluindo a otimização estrutural de usar caixaria interna não aparente
                em 15mm + fundo 6mm, preservando 18mm em todas as portas, prateleiras e
                tamponamentos:
              </p>
              <div className="space-y-3">
                {activeRoom.report.dualAdvisory.smartSavingsOptions.map((opt, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-2xl bg-dluxo-obsidian/70 border border-white/10 space-y-1"
                  >
                    <div className="text-xs font-bold text-sky-300">
                      {opt.supplierReference}
                    </div>
                    <div className="text-sm font-semibold text-dluxo-sand">
                      {opt.title}
                    </div>
                    <p className="text-xs text-dluxo-stone leading-relaxed">
                      {opt.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-dluxo-bronze/40 bg-dluxo-charcoal p-7 space-y-4">
              <div className="flex items-center gap-2.5 text-dluxo-bronzeLight text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-dluxo-bronze" />
                Upgrades Diferenciados para Elevar Seu Sonho
              </div>
              <p className="text-xs text-dluxo-stone">
                Seleção livre dentro do catálogo homologado DLUXO caso queira transformar
                este ambiente em peça protagonista:
              </p>
              <div className="space-y-3">
                {activeRoom.report.dualAdvisory.dreamUpgradesOptions.map((opt, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-2xl bg-dluxo-obsidian/70 border border-dluxo-bronze/25 space-y-1"
                  >
                    <div className="text-xs font-bold text-dluxo-bronze">
                      {opt.supplierReference}
                    </div>
                    <div className="text-sm font-semibold text-dluxo-sand">
                      {opt.title}
                    </div>
                    <p className="text-xs text-dluxo-sand/80 leading-relaxed">
                      {opt.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* BLOCO 6: CHECKLIST INTERATIVO "MAÇÃ COM MAÇÃ" PARA PEDIR AO ARQUITETO */}
          <section className="rounded-3xl border border-white/10 bg-dluxo-charcoal p-7 space-y-5">
            <div>
              <span className="text-xs uppercase tracking-wider text-dluxo-bronze font-bold">
                Bloco 6 · Equalização de Propostas
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl text-dluxo-sand mt-1">
                Checklist para Solicitar ao Seu Arquiteto (Orçar Maçã com Maçã)
              </h3>
              <p className="text-xs text-dluxo-stone mt-1">
                Marque os itens abaixo conforme conferir no memorial descritivo do seu
                projeto para garantir que todas as empresas orcem exatamente a mesma entrega:
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activeRoom.report.architectChecklist.map((item, idx) => {
                const key = `${activeRoom.id}-${idx}`;
                const done = Boolean(checkedChecklist[key]);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      setCheckedChecklist({ ...checkedChecklist, [key]: !done })
                    }
                    className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition ${
                      done
                        ? "bg-emerald-950/30 border-emerald-500/40 text-emerald-200"
                        : "bg-dluxo-obsidian/70 border-white/10 text-dluxo-sand/85 hover:border-dluxo-bronze/40"
                    }`}
                  >
                    {done ? (
                      <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-dluxo-bronze shrink-0 mt-0.5" />
                    )}
                    <span className="text-xs leading-relaxed">{item}</span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* FECHAMENTO CONSULTIVO GENTIL + OPT-IN + NOTA LEGAL */}
      <div className="rounded-3xl border border-dluxo-bronze/40 bg-dluxo-graphite p-7 sm:p-9 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h3 className="font-serif text-2xl sm:text-3xl text-dluxo-sand">
              Este diagnóstico é seu para decidir com segurança.
            </h3>
            <p className="text-xs sm:text-sm text-dluxo-sand/80 leading-relaxed">
              Use estas informações livremente para entrevistar qualquer empresa. Se
              desejar que a DLUXO apresente uma proposta comercial exata (seja no Alto
              Padrão integral ou racionalizando ambientes secundários), estamos prontos
              para atender você em Salvador.
            </p>
            <label className="inline-flex items-center gap-2.5 pt-2 cursor-pointer text-xs text-dluxo-bronzeLight font-medium">
              <input
                type="checkbox"
                checked={optIn}
                disabled={savingOptIn}
                onChange={(e) => toggleOptIn(e.target.checked)}
                className="accent-[#B89158] w-4 h-4"
              />
              <span>
                Desejo receber uma avaliação humana gratuita deste projeto no meu WhatsApp
                {savingOptIn ? " (salvando...)" : ""}
              </span>
            </label>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link
              href="/showroom-virtual"
              className="px-5 py-3.5 rounded-xl border border-white/20 text-xs font-bold uppercase tracking-wider text-dluxo-sand text-center hover:border-dluxo-bronze transition"
            >
              Visitar Showroom Virtual
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="px-6 py-3.5 rounded-xl bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold uppercase tracking-wider text-center hover:bg-dluxo-bronzeLight transition"
            >
              Conversar com a DLUXO no WhatsApp
            </a>
          </div>
        </div>

        <p className="text-[11px] text-dluxo-stone border-t border-white/10 pt-4 leading-relaxed">
          Nota Técnica e Legal: As faixas financeiras exibidas neste painel constituem
          estimativa paramétrica educativa baseada em médias regionais de Salvador/RMS e
          leitura preliminar de projeto. Não configuram proposta comercial vinculante
          (Art. 30 do CDC), dependendo de medição fina a laser na fase de pré-pintura e
          definição executiva final de acabamentos internos e ferragens.
        </p>
      </div>
    </div>
  );
}
