import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { AdminNav } from "@/components/admin/AdminNav";
import { UnlockQuotaButton } from "@/components/admin/UnlockQuotaButton";
import {
  FileSpreadsheet,
  ExternalLink,
  MessageCircle,
  Video,
  Users,
  Sparkles,
  BarChart3,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const sessions = await prisma.diagnosticSession.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: true,
      rooms: { orderBy: { roomOrder: "asc" } },
    },
  });

  const meetings = await prisma.meetingBooking.findMany({
    orderBy: { createdAt: "desc" },
    take: 8,
  });

  const attributionEvents = await prisma.leadAttributionEvent.findMany({
    orderBy: { createdAt: "desc" },
  });

  // Agrupamento do CRM de Origem por Canal e por Arquiteto
  const byChannel: Record<string, number> = {};
  const byArchitect: Record<string, number> = {};

  for (const ev of attributionEvents) {
    byChannel[ev.channel] = (byChannel[ev.channel] || 0) + 1;
    if (ev.referringArchitect) {
      byArchitect[ev.referringArchitect] =
        (byArchitect[ev.referringArchitect] || 0) + 1;
    }
  }
  for (const s of sessions) {
    const ch = s.leadSourceChannel || "DIRETO_SITE";
    byChannel[ch] = (byChannel[ch] || 0) + 1;
    if (s.architectName) {
      byArchitect[s.architectName] = (byArchitect[s.architectName] || 0) + 1;
    }
  }

  const hotLeadsCount = sessions.filter((s) => s.whatsappHumanEvalOptIn).length;

  return (
    <div>
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="rounded-2xl border border-white/10 bg-dluxo-charcoal p-6">
            <div className="text-xs uppercase tracking-wider text-dluxo-stone flex items-center gap-2">
              <Users className="w-4 h-4 text-dluxo-bronze" />
              Diagnósticos Gerados (Salvador/RMS)
            </div>
            <div className="font-serif text-4xl text-dluxo-sand font-bold mt-2">
              {sessions.length}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-500/30 bg-dluxo-charcoal p-6">
            <div className="text-xs uppercase tracking-wider text-emerald-300 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Pediram Avaliação Humana no WhatsApp
            </div>
            <div className="font-serif text-4xl text-emerald-300 font-bold mt-2">
              {hotLeadsCount}
            </div>
          </div>

          <div className="rounded-2xl border border-dluxo-bronze/30 bg-dluxo-charcoal p-6">
            <div className="text-xs uppercase tracking-wider text-dluxo-bronzeLight flex items-center gap-2">
              <Video className="w-4 h-4 text-dluxo-bronze" />
              Reuniões Google Meet Agendadas
            </div>
            <div className="font-serif text-4xl text-dluxo-bronzeLight font-bold mt-2">
              {meetings.length}
            </div>
          </div>
        </div>

        {/* CRM DE ORIGEM (ATRIBUIÇÃO DE CANAIS & ARQUITETOS) */}
        <section className="rounded-3xl border border-dluxo-bronze/30 bg-dluxo-charcoal p-7 space-y-5">
          <div className="flex items-center gap-2.5">
            <BarChart3 className="w-5 h-5 text-dluxo-bronze" />
            <div>
              <h2 className="font-serif text-2xl text-dluxo-sand">
                CRM de Origem — Inteligência de Aquisição
              </h2>
              <p className="text-xs text-dluxo-stone">
                Rastreamento acumulado de quais canais do Instagram e quais arquitetos
                parceiros geram mais oportunidades reais.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-2xl bg-dluxo-obsidian border border-white/10 space-y-2.5">
              <div className="text-xs uppercase tracking-wider text-dluxo-bronze font-bold">
                Conversões &amp; Cliques por Canal de Origem
              </div>
              {Object.entries(byChannel).length === 0 ? (
                <div className="text-xs text-dluxo-stone">
                  Aguardando primeiros acessos via /concierge e /insight.
                </div>
              ) : (
                Object.entries(byChannel).map(([channel, count]) => (
                  <div
                    key={channel}
                    className="flex items-center justify-between text-xs py-1 border-b border-white/5"
                  >
                    <span className="text-dluxo-sand font-medium">{channel}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-dluxo-bronze/20 text-dluxo-bronzeLight font-bold">
                      {count}
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="p-5 rounded-2xl bg-dluxo-obsidian border border-white/10 space-y-2.5">
              <div className="text-xs uppercase tracking-wider text-dluxo-bronze font-bold">
                Arquitetos Citados / Parceiros Geradores de Negócio
              </div>
              {Object.entries(byArchitect).length === 0 ? (
                <div className="text-xs text-dluxo-stone">
                  Nenhum arquiteto informado ainda nos diagnósticos.
                </div>
              ) : (
                Object.entries(byArchitect).map(([arq, count]) => (
                  <div
                    key={arq}
                    className="flex items-center justify-between text-xs py-1 border-b border-white/5"
                  >
                    <span className="text-dluxo-sand font-medium">{arq}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                      {count} projeto(s)
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* CRM DE DIAGNÓSTICOS + BOTÃO 1 CLIQUE CALCME .XLSX */}
        <section className="space-y-4">
          <h2 className="font-serif text-2xl text-dluxo-sand">
            Leads &amp; Projetos Analisados no DLUXO Insight
          </h2>

          {sessions.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-dluxo-charcoal p-8 text-sm text-dluxo-stone">
              Nenhum diagnóstico realizado ainda.
            </div>
          ) : (
            <div className="space-y-4">
              {sessions.map((s) => {
                const totalArea = s.rooms.reduce(
                  (acc, r) => acc + r.equivalentAreaM2,
                  0
                );
                return (
                  <div
                    key={s.id}
                    className="rounded-2xl border border-white/10 bg-dluxo-charcoal p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-serif text-xl text-dluxo-sand font-semibold">
                          {s.user.name}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-dluxo-bronze/15 text-dluxo-bronzeLight text-[10px] font-bold uppercase">
                          Origem: {s.leadSourceChannel}
                        </span>
                        {s.whatsappHumanEvalOptIn && (
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold uppercase">
                            Solicitou Contato no WhatsApp
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-dluxo-stone">
                        WhatsApp:{" "}
                        <strong className="text-dluxo-sand">
                          {s.user.whatsappPhone}
                        </strong>{" "}
                        · {s.obraNeighborhood} ({s.obraCity}, CEP {s.obraCep}) ·
                        Estágio: <strong>{s.constructionStage}</strong>
                        {s.architectName ? ` · Arq.: ${s.architectName}` : ""}
                      </div>
                      <div className="text-xs text-dluxo-bronzeLight">
                        {s.rooms.length} ambiente(s):{" "}
                        {s.rooms.map((r) => r.roomName).join(", ")} (~
                        {totalArea.toFixed(1)} m² equiv.)
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <UnlockQuotaButton userId={s.userId} />
                      <Link
                        href={`/insight/painel/${s.id}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-white/15 text-xs font-semibold text-dluxo-sand hover:border-dluxo-bronze transition"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-dluxo-bronze" />
                        Ver Painel do Cliente
                      </Link>
                      <a
                        href={`/api/admin/calcme/${s.id}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold uppercase tracking-wider hover:bg-dluxo-bronzeLight transition"
                      >
                        <FileSpreadsheet className="w-4 h-4" />
                        Baixar Planilha CALCME (.xlsx)
                      </a>
                      <a
                        href={`https://wa.me/55${s.user.whatsappPhone.replace(
                          /\D/g,
                          ""
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2.5 rounded-xl border border-emerald-500/40 text-emerald-300 hover:bg-emerald-950/30 transition"
                        title="Chamar cliente no WhatsApp"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
