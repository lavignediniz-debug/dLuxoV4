"use client";

import { useEffect, useState } from "react";
import type { InteractiveEnvironmentReport } from "@/lib/ai/dluxo-insight-agent";
import { botaoPrincipal, titulo } from "./estilo";
import { WHATSAPP_NUMERO } from "./contato";

interface AmbienteResultado {
  id: string;
  roomName: string;
  equivalentAreaM2: number;
  report: InteractiveEnvironmentReport;
}

interface Props {
  sessionId: string;
  clientName: string;
  obraCity: string;
  obraNeighborhood: string;
  architectName?: string | null;
  initialWhatsappOptIn: boolean;
  rooms: AmbienteResultado[];
}

type Faixa = InteractiveEnvironmentReport["engineering"]["marketBandsSalvador"][number];

const brl = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

function ListaFaixas({ faixas }: { faixas: Faixa[] }) {
  return (
    <ul className="divide-y divide-[#0e0e0f]/10 border-y border-[#0e0e0f]/10">
      {faixas.map((f) => (
        <li
          key={f.key}
          className={`grid grid-cols-1 gap-2 py-6 md:grid-cols-[1fr_auto] md:gap-10 ${
            f.highlightDluxo ? "-mx-4 bg-[#dddcdd] px-4" : ""
          }`}
        >
          <div>
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-2xl" style={titulo}>
                {f.label}
              </span>
              {f.highlightDluxo && (
                <span className="text-base text-[#0e0e0f]">
                  melhor custo-benefício
                </span>
              )}
            </div>
            {f.summaryIncluded && (
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-[#0e0e0f]/70">{f.summaryIncluded}</p>
            )}
            {f.hiddenRiskOrAdvantage && (
              <p className="mt-1 max-w-2xl text-base leading-relaxed text-[#5b5a5c]">{f.hiddenRiskOrAdvantage}</p>
            )}
          </div>
          <div className="text-xl tabular-nums md:text-right" style={titulo}>
            {brl(f.minBrl)} a {brl(f.maxBrl)}
          </div>
        </li>
      ))}
    </ul>
  );
}

function Lista({ nome, itens }: { nome: string; itens?: string[] }) {
  if (!itens?.length) return null;
  return (
    <div className="border-t border-[#0e0e0f]/20 pt-5">
      <h4 className="text-xl" style={titulo}>
        {nome}
      </h4>
      <ul className="mt-4 space-y-3 text-base leading-relaxed text-[#0e0e0f]/75">
        {itens.map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </ul>
    </div>
  );
}

/** Itens do projeto que o preço não cobre, com o motivo. */
function ForaDoPreco({ nome, explicacao, itens }: { nome: string; explicacao: string; itens: string[] }) {
  if (!itens.length) return null;
  return (
    <div className="mt-8 border-t border-[#0e0e0f]/20 pt-5">
      <h4 className="text-xl" style={titulo}>
        {nome}
      </h4>
      <p className="mt-2 text-base text-[#5b5a5c]">{explicacao}</p>
      <ul className="mt-3 space-y-1 text-base">
        {itens.map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </ul>
    </div>
  );
}

export function OrcamentoResultado({
  sessionId,
  clientName,
  obraCity,
  obraNeighborhood,
  architectName,
  initialWhatsappOptIn,
  rooms,
}: Props) {
  const [aba, setAba] = useState(0); // 0 = resumo, 1..N = ambiente
  const [marcados, setMarcados] = useState<Record<string, boolean>>({});
  const [optIn, setOptIn] = useState(initialWhatsappOptIn);
  const [salvando, setSalvando] = useState(false);
  const [avisos, setAvisos] = useState<string[]>([]);

  // Arquivos que ficaram de fora do envio, guardados pela tela anterior.
  useEffect(() => {
    try {
      setAvisos(JSON.parse(sessionStorage.getItem(`dluxo_avisos_${sessionId}`) || "[]"));
    } catch {
      setAvisos([]);
    }
  }, [sessionId]);

  const alternarOptIn = async (v: boolean) => {
    setOptIn(v);
    setSalvando(true);
    try {
      await fetch("/api/insight/optin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, optIn: v }),
      });
    } finally {
      setSalvando(false);
    }
  };

  const faixasBase = rooms[0]?.report.engineering?.marketBandsSalvador ?? [];
  const faixasTotais: Faixa[] = faixasBase.map((b, i) => ({
    ...b,
    minBrl: rooms.reduce((s, r) => s + (r.report.engineering?.marketBandsSalvador?.[i]?.minBrl ?? 0), 0),
    maxBrl: rooms.reduce((s, r) => s + (r.report.engineering?.marketBandsSalvador?.[i]?.maxBrl ?? 0), 0),
  }));
  const destaque = faixasTotais.find((f) => f.highlightDluxo);
  const areaTotal = rooms.reduce((s, r) => s + (r.equivalentAreaM2 || 0), 0);
  const ativo = aba > 0 ? rooms[aba - 1] : null;
  const foraDoPreco = rooms.reduce((s, { report: { scopeIdentified: e } }) => {
    return s + (e?.withoutDimensions?.length ?? 0) + (e?.unmatchedNotes?.length ?? 0);
  }, 0);
  const primeiroNome = clientName.split(" ")[0];

  const whatsUrl = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(
    `Olá! Fiz o orçamento grátis no site da dLuxo (${rooms.length} ambiente${
      rooms.length > 1 ? "s" : ""
    } em ${obraNeighborhood || obraCity}) e quero uma proposta exata.`
  )}`;

  return (
    <main className="mx-auto max-w-6xl px-5 pt-16 pb-28 sm:px-8 sm:pt-24">
      {/* ABERTURA */}
      <p className="text-base text-[#5b5a5c]">
        Seu orçamento · {[obraNeighborhood, obraCity].filter(Boolean).join(", ")}
        {architectName ? ` · projeto ${architectName}` : ""}
      </p>
      <h1 className="mt-6 max-w-4xl text-5xl leading-[1.04] sm:text-6xl" style={titulo}>
        {primeiroNome}, aqui está o seu projeto em números.
      </h1>

      {destaque && (
        <div className="mt-14 grid grid-cols-1 gap-8 border-y border-[#0e0e0f]/15 py-10 md:grid-cols-[1.4fr_1fr] md:items-end">
          <div>
            <div className="text-base text-[#5b5a5c]">
              Faixa estimada · {destaque.label}
            </div>
            <div className="mt-3 text-4xl tabular-nums sm:text-6xl" style={titulo}>
              {brl(destaque.minBrl)} <span className="text-[#5b5a5c]">a</span> {brl(destaque.maxBrl)}
            </div>
          </div>
          <div className="text-base leading-relaxed text-[#0e0e0f]/70">
            {rooms.length} ambiente{rooms.length > 1 ? "s" : ""} · cerca de {areaTotal.toFixed(1)} m²
            equivalentes de marcenaria. Abaixo, as outras faixas do mercado de Salvador para comparar.
          </div>
        </div>
      )}

      {foraDoPreco > 0 && (
        <p className="mt-8 max-w-3xl text-lg">
          {foraDoPreco === 1 ? "1 item do projeto ficou" : `${foraDoPreco} itens do projeto ficaram`} fora deste
          preço, então o valor final deve ser maior. A lista está em {rooms[0].roomName}.
        </p>
      )}

      {avisos.length > 0 && (
        <ul className="mt-8 max-w-3xl space-y-2 text-base text-[#5b5a5c]">
          {avisos.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      )}

      {/* ABAS */}
      <nav className="mt-14 flex flex-wrap gap-x-8 gap-y-3 border-b border-[#0e0e0f]/10 text-base">
        {["Resumo", ...rooms.map((r) => r.roomName)].map((nome, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setAba(i)}
            className={`-mb-px border-b-2 pb-3 transition ${
              aba === i ? "border-[#0e0e0f] text-[#0e0e0f]" : "border-transparent text-[#5b5a5c] hover:text-[#0e0e0f]"
            }`}
          >
            {nome}
          </button>
        ))}
      </nav>

      {/* RESUMO */}
      {aba === 0 && (
        <div className="mt-14 space-y-20">
          <section>
            <h2 className="text-3xl sm:text-4xl" style={titulo}>
              As 5 faixas do mercado de Salvador
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#5b5a5c]">
              {rooms.length > 1
                ? "Soma de todos os ambientes. Clique em cada ambiente acima para ver os detalhes."
                : `Clique em ${rooms[0]?.roomName ?? "ambiente"} acima para ver os detalhes.`}
            </p>
            <div className="mt-8">
              <ListaFaixas faixas={faixasTotais} />
            </div>
          </section>

          {rooms[0]?.report.constructionStageAdvice && (
            <section className="grid grid-cols-1 gap-8 bg-[#dddcdd] p-8 sm:p-12 md:grid-cols-2">
              <h2 className="text-3xl" style={titulo}>
                Qual a hora certa de fechar e medir?
              </h2>
              <div className="space-y-4 text-base leading-relaxed text-[#0e0e0f]/80">
                <p>{rooms[0].report.constructionStageAdvice.currentStageAssessment}</p>
                <p className="text-[#5b5a5c]">{rooms[0].report.constructionStageAdvice.idealMomentRule}</p>
              </div>
            </section>
          )}
        </div>
      )}

      {/* AMBIENTE */}
      {ativo && (
        <div className="mt-14 space-y-20">
          <section className="grid grid-cols-1 gap-10 md:grid-cols-[1.5fr_1fr]">
            <div>
              <h2 className="text-4xl sm:text-5xl" style={titulo}>
                {ativo.roomName}
              </h2>
              <p className="mt-5 max-w-2xl leading-relaxed text-[#0e0e0f]/75">{ativo.report.executiveSummary}</p>
            </div>
            <dl className="grid grid-cols-2 gap-6 self-end border-t border-[#0e0e0f]/15 pt-5 text-base">
              <div>
                <dt className="text-[#5b5a5c]">Complexidade</dt>
                <dd className="mt-1 text-2xl" style={titulo}>
                  {ativo.report.engineering?.complexityScore1to5 ?? "–"} de 5
                </dd>
              </div>
              <div>
                <dt className="text-[#5b5a5c]">Área equivalente</dt>
                <dd className="mt-1 text-2xl" style={titulo}>
                  {ativo.equivalentAreaM2.toFixed(1)} m²
                </dd>
              </div>
            </dl>
          </section>

          {ativo.report.scopeIdentified?.includedItems?.length ? (
            <section>
              <h3 className="text-3xl" style={titulo}>
                O que consideramos
              </h3>
              <ul className="mt-8 divide-y divide-[#0e0e0f]/10 border-y border-[#0e0e0f]/10">
                {ativo.report.scopeIdentified.includedItems.map((it, i) => (
                  <li key={i} className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-[1fr_auto] sm:gap-8">
                    <div>
                      <div>{it.title}</div>
                      <div className="text-base text-[#5b5a5c]">{[it.dimensionsLabel, it.notes].filter(Boolean).join(" · ")}</div>
                    </div>
                  </li>
                ))}
              </ul>
              <ForaDoPreco
                nome="Móveis que faltam neste preço"
                explicacao="São marcenaria e a dLuxo faz, mas a leitura do projeto não achou todas as medidas. Eles entram na proposta exata."
                itens={[
                  ...(ativo.report.scopeIdentified.withoutDimensions ?? []),
                  ...(ativo.report.scopeIdentified.unmatchedNotes ?? []),
                ]}
              />
              <ForaDoPreco
                nome="Fora do nosso escopo"
                explicacao="Estes itens não foram orçados porque a dLuxo não vende e eles não fazem parte da marcenaria. Não é por falta de medida."
                itens={ativo.report.scopeIdentified.excludedItems ?? []}
              />
            </section>
          ) : null}

          <section>
            <h3 className="text-3xl" style={titulo}>
              Faixas para {ativo.roomName.toLowerCase()}
            </h3>
            <div className="mt-8">
              <ListaFaixas faixas={ativo.report.engineering?.marketBandsSalvador ?? []} />
            </div>
          </section>

          <section className="grid grid-cols-1 gap-10 md:grid-cols-3">
            <Lista nome="Pede marcenaria sob medida" itens={ativo.report.marcenariaVsModulado?.requiresCustomMarcenaria} />
            <Lista nome="Onde o modulado resolve" itens={ativo.report.marcenariaVsModulado?.whereModuladoWorks} />
            <Lista nome="Onde costuma dar problema" itens={ativo.report.marcenariaVsModulado?.smallCarpentryPitfalls} />
          </section>

          {ativo.report.moistureAndCoastProtection && (
            <section className="bg-[#0e0e0f] p-8 text-white sm:p-12">
              <div className="text-base text-[#a9a7a9]">Umidade e maresia</div>
              <h3 className="mt-3 text-3xl" style={titulo}>
                {ativo.report.moistureAndCoastProtection.recommendedTier}
              </h3>
              {ativo.report.moistureAndCoastProtection.worksiteAlerts?.length ? (
                <ul className="mt-10 space-y-2 border-t border-white/15 pt-6 text-base text-white/70">
                  {ativo.report.moistureAndCoastProtection.worksiteAlerts.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          )}

          <section className="grid grid-cols-1 gap-12 md:grid-cols-2">
            {[
              ["Como economizar sem mudar o visual", ativo.report.dualAdvisory?.smartSavingsOptions],
              ["Para deixar o ambiente especial", ativo.report.dualAdvisory?.dreamUpgradesOptions],
            ].map(([nome, opcoes]) =>
              Array.isArray(opcoes) && opcoes.length ? (
                <div key={nome as string}>
                  <h3 className="text-3xl" style={titulo}>
                    {nome as string}
                  </h3>
                  <ul className="mt-6 divide-y divide-[#0e0e0f]/10 border-y border-[#0e0e0f]/10">
                    {opcoes.map((o, i) => (
                      <li key={i} className="py-5">
                        <div>{o.title}</div>
                        <p className="mt-1 text-base leading-relaxed text-[#0e0e0f]/70">{o.explanation}</p>
                        {o.supplierReference && (
                          <div className="mt-2 text-base text-[#0e0e0f]">{o.supplierReference}</div>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null
            )}
          </section>

          {ativo.report.architectChecklist?.length ? (
            <section>
              <h3 className="text-3xl" style={titulo}>
                Para comparar propostas
              </h3>
              <p className="mt-3 max-w-2xl text-base text-[#5b5a5c]">
                Confira com o seu arquiteto. Assim todas as empresas orçam exatamente a mesma coisa.
              </p>
              <ul className="mt-8 grid grid-cols-1 gap-x-10 md:grid-cols-2">
                {ativo.report.architectChecklist.map((item, i) => {
                  const k = `${ativo.id}-${i}`;
                  return (
                    <li key={k} className="border-b border-[#0e0e0f]/10">
                      <label className="flex cursor-pointer items-start gap-3 py-4 text-base leading-relaxed">
                        <input
                          type="checkbox"
                          checked={Boolean(marcados[k])}
                          onChange={() => setMarcados({ ...marcados, [k]: !marcados[k] })}
                          className="mt-1 h-4 w-4 accent-[#0e0e0f]"
                        />
                        <span className={marcados[k] ? "text-[#5b5a5c] line-through" : ""}>{item}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}
        </div>
      )}

      {/* FECHAMENTO */}
      <section className="mt-28 border-t border-[#0e0e0f]/15 pt-14">
        <h2 className="max-w-3xl text-4xl sm:text-5xl" style={titulo}>
          Este orçamento é seu. Use para decidir com calma.
        </h2>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#0e0e0f]/75">
          Compare com quem quiser. Se quiser uma proposta exata da dLuxo, é só chamar: a gente mede, detalha e
          fecha o valor.
        </p>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed">
          Este preço é de marcenaria especializada: móvel personalizado, acabamento fino e a dLuxo à frente de cada
          etapa, do projeto à montagem.
        </p>
        <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-center">
          <a href={whatsUrl} target="_blank" rel="noopener noreferrer" className={botaoPrincipal}>
            Quero uma proposta exata
          </a>
          <label className="flex cursor-pointer items-center gap-3 text-base text-[#0e0e0f]/75">
            <input
              type="checkbox"
              checked={optIn}
              disabled={salvando}
              onChange={(e) => alternarOptIn(e.target.checked)}
              className="h-4 w-4 accent-[#0e0e0f]"
            />
            Pode me chamar no WhatsApp{salvando ? " (salvando…)" : ""}
          </label>
        </div>
        <p className="mt-16 max-w-3xl text-base leading-relaxed text-[#5b5a5c]">
          Estimativa educativa baseada em médias de Salvador e região e numa leitura preliminar do projeto. Não é
          proposta comercial: o valor final depende da medição na obra e da definição de ferragens. O preço
          considera o acabamento escrito no projeto. Metalon, pedra e iluminação ficam à parte.
        </p>
      </section>
    </main>
  );
}
