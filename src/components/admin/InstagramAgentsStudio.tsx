"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { InstagramProfileBlueprint } from "@/lib/ai/instagram-agents";
import type { DirectGovernanceResult } from "@/lib/ai/direct-guardrails";
import {
  Instagram,
  Sparkles,
  Send,
  CheckCircle2,
  MessageSquare,
  Users,
  AlertTriangle,
  Copy,
  ExternalLink,
  Download,
  ShieldAlert,
  Lock,
  RotateCcw,
} from "lucide-react";

interface PostRow {
  id: string;
  daySlot: string;
  pillar: string;
  format: string;
  title: string;
  hook: string;
  caption: string;
  visualBriefing: string;
  isThirdPartyTagged: boolean;
  collabArchitect: string | null;
  architectApproved: boolean;
  approvedByLeo: boolean;
  leoFeedbackNotes: string | null;
  status: string;
}

export function InstagramAgentsStudio({
  blueprint,
  initialPosts,
}: {
  blueprint: InstagramProfileBlueprint;
  initialPosts: PostRow[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<
    "SEMANA1" | "COLLABS" | "REELS_FIRST" | "DIRECT_GUARD"
  >("SEMANA1");
  const [copiedLabel, setCopiedLabel] = useState("");
  const [govAlert, setGovAlert] = useState("");

  // Gerador Reels-First
  const [daySlot, setDaySlot] = useState<
    "SEGUNDA_REEL_COLLAB" | "QUARTA_CARROSSEL_TECNICO" | "SEXTA_REEL_BASTIDOR"
  >("SEGUNDA_REEL_COLLAB");
  const [topicFocus, setTopicFocus] = useState(
    "Espaço Gourmet Integrado ao Jardim com Ilha e Gavetões"
  );
  const [collabArchitect, setCollabArchitect] = useState("@laisgalvaoarq");
  const [generating, setGenerating] = useState(false);

  // Simulador de resposta WhatsApp do Léo
  const [leoReplyByPost, setLeoReplyByPost] = useState<Record<string, string>>({});

  // Simulador Direct com Fronteira Rígida IA x Humano
  const [senderHandle, setSenderHandle] = useState("@cliente_horto");
  const [dmInput, setDmInput] = useState(
    "Vocês trabalham com chapa resistente a água para cozinha perto da praia e qual o prazo médio?"
  );
  const [dmLoading, setDmLoading] = useState(false);
  const [dmReply, setDmReply] = useState<DirectGovernanceResult | null>(null);

  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedLabel(label);
    setTimeout(() => setCopiedLabel(""), 2500);
  };

  const handleGenerateIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setGovAlert("");
    try {
      await fetch("/api/admin/instagram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "GENERATE_POST",
          daySlot,
          topicFocus,
          collabArchitect:
            daySlot === "SEGUNDA_REEL_COLLAB" ? collabArchitect : undefined,
        }),
      });
      router.refresh();
    } finally {
      setGenerating(false);
    }
  };

  const handleMarkArchitectApproved = async (postId: string) => {
    setGovAlert("");
    await fetch("/api/admin/instagram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "MARK_ARCHITECT_APPROVED", postId }),
    });
    router.refresh();
  };

  const handleSimulateLeoWhatsapp = async (postId: string, msg: string) => {
    setGovAlert("");
    const res = await fetch("/api/admin/instagram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "SIMULATE_LEO_WHATSAPP_REPLY",
        postId,
        leoMessage: msg,
      }),
    });
    const data = await res.json();
    if (data.result?.summaryMessageToLeo) {
      setGovAlert(data.result.summaryMessageToLeo);
    }
    router.refresh();
  };

  const handleTrySchedule = async (postId: string) => {
    setGovAlert("");
    const res = await fetch("/api/admin/instagram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "SCHEDULE_POST", postId }),
    });
    const data = await res.json();
    if (!data.ok) {
      setGovAlert(data.error);
    } else {
      setGovAlert("Publicação validada pelas travas e agendada!");
      router.refresh();
    }
  };

  const handleTestDirect = async (e: React.FormEvent) => {
    e.preventDefault();
    setDmLoading(true);
    try {
      const res = await fetch("/api/admin/instagram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "TEST_CONCIERGE",
          senderHandle,
          followerMessage: dmInput,
        }),
      });
      const data = await res.json();
      if (data.ok) setDmReply(data.response);
    } finally {
      setDmLoading(false);
    }
  };

  const handleResetThread = async () => {
    await fetch("/api/admin/instagram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "RESET_DIRECT_THREAD", senderHandle }),
    });
    setDmReply(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-wider text-dluxo-bronze font-bold inline-flex items-center gap-2">
            <Instagram className="w-4 h-4" />
            Editorial DLUXO Signature · Governança &amp; Crescimento de Marca
          </span>
          <h2 className="font-serif text-3xl text-dluxo-sand mt-1">
            Administração Supervisionada do @dluxomoveisplanejados
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("SEMANA1")}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider ${
              tab === "SEMANA1"
                ? "bg-dluxo-bronze text-dluxo-obsidian"
                : "bg-dluxo-charcoal text-dluxo-sand border border-white/10"
            }`}
          >
            1. Entregas 1–4 (Bio, Capas &amp; Fixados)
          </button>
          <button
            type="button"
            onClick={() => setTab("COLLABS")}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider ${
              tab === "COLLABS"
                ? "bg-dluxo-bronze text-dluxo-obsidian"
                : "bg-dluxo-charcoal text-dluxo-sand border border-white/10"
            }`}
          >
            2. Governança /tagged/ &amp; Collabs
          </button>
          <button
            type="button"
            onClick={() => setTab("REELS_FIRST")}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider ${
              tab === "REELS_FIRST"
                ? "bg-dluxo-bronze text-dluxo-obsidian"
                : "bg-dluxo-charcoal text-dluxo-sand border border-white/10"
            }`}
          >
            3. Grade Reels-First &amp; WhatsApp Léo ({initialPosts.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("DIRECT_GUARD")}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider ${
              tab === "DIRECT_GUARD"
                ? "bg-dluxo-bronze text-dluxo-obsidian"
                : "bg-dluxo-charcoal text-dluxo-sand border border-white/10"
            }`}
          >
            4. Direct (Fronteira IA × Humano)
          </button>
        </div>
      </div>

      {govAlert && (
        <div className="p-4 rounded-2xl bg-dluxo-graphite border border-dluxo-bronze text-xs text-dluxo-sand flex items-center justify-between gap-4">
          <span>{govAlert}</span>
          <button
            type="button"
            onClick={() => setGovAlert("")}
            className="text-dluxo-bronzeLight underline shrink-0"
          >
            Fechar
          </button>
        </div>
      )}

      {/* ABA 1: ENTREGAS 1 A 4 IMEDIATAS (BIO, NOME SEO, 6 CAPAS PNG E 3 FIXADOS) */}
      {tab === "SEMANA1" && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 rounded-3xl border border-dluxo-bronze/35 bg-dluxo-charcoal p-7 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider text-dluxo-bronze font-bold">
                  Entrega 1, 3 &amp; 4 · Prontos para Aplicar Hoje
                </span>
                {copiedLabel && (
                  <span className="text-xs text-emerald-300 font-semibold">
                    {copiedLabel} copiado!
                  </span>
                )}
              </div>

              <div className="p-4 rounded-2xl bg-dluxo-obsidian border border-white/10 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-dluxo-stone">
                  <span>Nome SEO Recomendado:</span>
                  <button
                    type="button"
                    onClick={() => copyText(blueprint.newDisplayNameSeo, "Nome SEO")}
                    className="inline-flex items-center gap-1 text-dluxo-bronzeLight hover:underline"
                  >
                    <Copy className="w-3 h-3" /> Copiar
                  </button>
                </div>
                <div className="text-sm font-bold text-dluxo-sand">
                  {blueprint.newDisplayNameSeo}
                </div>
                <div className="text-[11px] text-dluxo-stone">
                  Alternativa 30 chars: {blueprint.fallbackShortDisplayName}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-dluxo-obsidian border border-white/10 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-dluxo-stone">
                  <span>Nova Bio (4 linhas contínuas sem truncar):</span>
                  <button
                    type="button"
                    onClick={() => copyText(blueprint.bioLines.join("\n"), "Bio")}
                    className="inline-flex items-center gap-1 text-dluxo-bronzeLight hover:underline"
                  >
                    <Copy className="w-3 h-3" /> Copiar Bio
                  </button>
                </div>
                <div className="space-y-0.5 text-sm text-dluxo-sand">
                  {blueprint.bioLines.map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-dluxo-obsidian border border-dluxo-bronze/30 flex items-center justify-between">
                <div>
                  <div className="text-[11px] text-dluxo-stone">
                    Entrega 4 · Link Oficial da Bio:
                  </div>
                  <div className="text-xs font-bold text-dluxo-bronzeLight">
                    {blueprint.linkInBioLabel}
                  </div>
                </div>
                <Link
                  href="/concierge"
                  className="px-3 py-1.5 rounded-lg bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold"
                >
                  Abrir /concierge ↗
                </Link>
              </div>

              <div className="space-y-2 pt-2">
                <div className="text-xs uppercase tracking-wider text-dluxo-bronze font-bold">
                  Entrega 3 · Os 3 Posts para Fixar no Topo:
                </div>
                {blueprint.pinnedPostsStrategy.map((p, i) => (
                  <p key={i} className="text-xs text-dluxo-sand/85 leading-relaxed">
                    📌 {p}
                  </p>
                ))}
              </div>
            </div>

            {/* ENTREGA 2: AS 6 CAPAS GERADAS 1080x1920 COM DOWNLOAD DIRETO */}
            <div className="lg:col-span-7 rounded-3xl border border-white/10 bg-dluxo-charcoal p-7 space-y-5">
              <div>
                <span className="text-xs uppercase tracking-wider text-dluxo-bronze font-bold">
                  Entrega 2 · As 6 Capas Padronizadas (1080×1920px Prontas p/ Download)
                </span>
                <p className="text-xs text-dluxo-stone mt-1">
                  Arquive <em>stories</em> e <em>Venda</em>, e suba na ordem abaixo (com{" "}
                  <strong>DIAGNÓSTICO</strong> substituindo &ldquo;Teste Projeto&rdquo;):
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {blueprint.highlightsArchitecture.map((h) => (
                  <div
                    key={h.order}
                    className="p-4 rounded-2xl bg-dluxo-obsidian border border-white/10 flex flex-col items-center text-center space-y-3"
                  >
                    <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-dluxo-bronze bg-dluxo-charcoal">
                      <img
                        src={h.coverPngUrl}
                        alt={h.title}
                        className="w-full h-full object-cover object-center scale-[1.75]"
                      />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-dluxo-sand">
                        {h.order}. {h.title}
                      </div>
                      <div className="text-[10px] text-dluxo-stone mt-0.5">
                        {h.coverConcept}
                      </div>
                    </div>
                    <a
                      href={h.coverPngUrl}
                      download
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-white/5 hover:bg-dluxo-bronze hover:text-dluxo-obsidian text-[11px] font-semibold text-dluxo-bronzeLight transition"
                    >
                      <Download className="w-3 h-3" /> Baixar PNG
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ABA 2: GOVERNANÇA ÉTICA DA ABA /TAGGED/ & COLLABS */}
      {tab === "COLLABS" && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-dluxo-bronze/35 bg-dluxo-charcoal p-7 space-y-2">
            <div className="flex items-center gap-2 text-dluxo-bronze text-xs font-bold uppercase tracking-wider">
              <Users className="w-4 h-4" />
              Protocolo B2B Seguro · Identificar → Convite Collab → Autorização do Arquiteto → Publicar
            </div>
            <h3 className="font-serif text-2xl text-dluxo-sand">
              Proteção de Relacionamento com Arquitetos Parceiros
            </h3>
            <p className="text-xs sm:text-sm text-dluxo-stone leading-relaxed">
              Nenhuma foto ou Reel da aba <em>Marcados</em> é agendado automaticamente sem
              autorização prévia explícita do escritório autor. Envie o convite abaixo e
              marque <code>ARCHITECT_APPROVED</code> apenas após o aceite:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {blueprint.taggedOpportunities.map((op, idx) => (
              <div
                key={idx}
                className="rounded-3xl border border-white/10 bg-dluxo-charcoal p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-dluxo-bronzeLight">
                      {op.architectHandle}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-[10px] font-bold text-amber-300">
                      {op.statusType.replace(/_/g, " ")}
                    </span>
                  </div>
                  <h4 className="font-serif text-xl text-dluxo-sand">
                    {op.projectTitle}
                  </h4>
                  <div className="p-3.5 rounded-2xl bg-dluxo-obsidian border border-white/10 text-xs text-dluxo-sand/85 leading-relaxed">
                    {op.readyWhatsappMessage}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <a
                    href={op.postUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-dluxo-stone hover:text-dluxo-bronzeLight"
                  >
                    Abrir original <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(op.readyWhatsappMessage, `Convite ${op.architectHandle}`)
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold uppercase tracking-wider"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copiar Convite
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ABA 3: GRADE SEMANAL REELS-FIRST + DUPLA APROVAÇÃO (ARQUITETO + WHATSAPP LÉO) */}
      {tab === "REELS_FIRST" && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {blueprint.weeklyScheduleRule.map((slot) => (
              <div
                key={slot.daySlot}
                className="rounded-2xl border border-white/10 bg-dluxo-charcoal p-5 space-y-1.5"
              >
                <div className="text-xs font-bold uppercase tracking-wider text-dluxo-bronze">
                  {slot.label}
                </div>
                <p className="text-xs text-dluxo-stone leading-relaxed">
                  {slot.objective}
                </p>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleGenerateIdea}
            className="rounded-3xl border border-dluxo-bronze/35 bg-dluxo-charcoal p-6 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
          >
            <div className="md:col-span-3">
              <label className="block text-[11px] uppercase tracking-wider text-dluxo-bronze font-bold mb-1.5">
                Dia da Grade Semanal
              </label>
              <select
                value={daySlot}
                onChange={(e) =>
                  setDaySlot(
                    e.target.value as
                      | "SEGUNDA_REEL_COLLAB"
                      | "QUARTA_CARROSSEL_TECNICO"
                      | "SEXTA_REEL_BASTIDOR"
                  )
                }
                className="w-full px-3.5 py-3 rounded-xl bg-dluxo-obsidian border border-white/15 text-xs text-dluxo-sand"
              >
                <option value="SEGUNDA_REEL_COLLAB">Segunda · Reel + Collab</option>
                <option value="QUARTA_CARROSSEL_TECNICO">Quarta · Carrossel Técnico</option>
                <option value="SEXTA_REEL_BASTIDOR">Sexta · Reel Bastidor</option>
              </select>
            </div>

            <div className="md:col-span-4">
              <label className="block text-[11px] uppercase tracking-wider text-dluxo-stone mb-1.5">
                Obra ou Tema Técnico
              </label>
              <input
                required
                value={topicFocus}
                onChange={(e) => setTopicFocus(e.target.value)}
                className="w-full px-3.5 py-3 rounded-xl bg-dluxo-obsidian border border-white/15 text-xs text-dluxo-sand"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] uppercase tracking-wider text-dluxo-stone mb-1.5">
                Arq. Collab (Se aplicável)
              </label>
              <input
                value={collabArchitect}
                disabled={daySlot !== "SEGUNDA_REEL_COLLAB"}
                onChange={(e) => setCollabArchitect(e.target.value)}
                placeholder="@arquiteto"
                className="w-full px-3.5 py-3 rounded-xl bg-dluxo-obsidian border border-white/15 text-xs text-dluxo-sand disabled:opacity-40"
              />
            </div>

            <div className="md:col-span-3">
              <button
                type="submit"
                disabled={generating}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold uppercase tracking-wider disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                {generating ? "Gerando..." : "Criar Pauta p/ Aprovação"}
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {initialPosts.map((p) => {
              const replyVal = leoReplyByPost[p.id] ?? "";
              return (
                <div
                  key={p.id}
                  className="rounded-3xl border border-white/10 bg-dluxo-charcoal p-6 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="px-2.5 py-0.5 rounded-full bg-dluxo-bronze/15 text-dluxo-bronzeLight font-semibold">
                        {p.daySlot.replace(/_/g, " ")} ({p.format})
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-dluxo-sand text-[10px] font-bold">
                        {p.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 text-[11px]">
                      {p.isThirdPartyTagged && (
                        <span
                          className={`px-2.5 py-0.5 rounded-full border ${
                            p.architectApproved
                              ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-300"
                              : "bg-amber-950/40 border-amber-500/40 text-amber-300"
                          }`}
                        >
                          {p.architectApproved
                            ? `✓ ARCHITECT_APPROVED (${p.collabArchitect})`
                            : `⏳ Aguardando ${p.collabArchitect}`}
                        </span>
                      )}
                      <span
                        className={`px-2.5 py-0.5 rounded-full border ${
                          p.approvedByLeo
                            ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-300"
                            : "bg-white/5 border-white/15 text-dluxo-stone"
                        }`}
                      >
                        {p.approvedByLeo
                          ? "✓ APPROVED_BY_LEO"
                          : "🔒 Pendente Aprovação Léo"}
                      </span>
                    </div>

                    <h3 className="font-serif text-2xl text-dluxo-sand">{p.title}</h3>
                    <div className="p-3 rounded-xl bg-dluxo-obsidian/70 border border-dluxo-bronze/20 text-xs text-dluxo-bronzeLight font-semibold">
                      Gancho (0–2s): “{p.hook}”
                    </div>
                    <p className="text-xs text-dluxo-sand/85 whitespace-pre-line leading-relaxed">
                      {p.caption}
                    </p>
                    <div className="p-3 rounded-xl bg-dluxo-obsidian/50 text-[11px] text-dluxo-stone leading-relaxed">
                      <strong className="text-dluxo-sand">Roteiro / Cortes:</strong>{" "}
                      {p.visualBriefing}
                    </div>
                  </div>

                  {/* FLUXO DE DUPLA APROVAÇÃO + WHATSAPP DO LÉO */}
                  <div className="pt-4 border-t border-white/10 space-y-3">
                    {p.isThirdPartyTagged && !p.architectApproved && (
                      <button
                        type="button"
                        onClick={() => handleMarkArchitectApproved(p.id)}
                        className="w-full py-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-200 text-xs font-bold"
                      >
                        1º Passo: Confirmar Autorização de {p.collabArchitect}
                      </button>
                    )}

                    <div className="flex gap-2">
                      <input
                        value={replyVal}
                        onChange={(e) =>
                          setLeoReplyByPost({
                            ...leoReplyByPost,
                            [p.id]: e.target.value,
                          })
                        }
                        placeholder="Simular resposta WhatsApp Léo (ex: 'Aprovado' ou 'Destaca Blum')"
                        className="flex-1 px-3 py-2 rounded-xl bg-dluxo-obsidian border border-white/15 text-xs text-dluxo-sand"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          handleSimulateLeoWhatsapp(
                            p.id,
                            replyVal || "Aprovado, pode agendar!"
                          )
                        }
                        className="px-3.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold shrink-0"
                      >
                        Enviar WhatsApp Léo
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => copyText(p.caption, "Legenda")}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-white/15 text-xs text-dluxo-sand"
                      >
                        <Copy className="w-3.5 h-3.5" /> Copiar Legenda
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTrySchedule(p.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold uppercase tracking-wider"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Agendar Publicação
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ABA 4: DIRECT COM FRONTEIRA RÍGIDA IA x HUMANO */}
      {tab === "DIRECT_GUARD" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleTestDirect}
            className="lg:col-span-6 rounded-3xl border border-white/10 bg-dluxo-charcoal p-7 space-y-4"
          >
            <div className="flex items-center gap-2 text-dluxo-bronze text-xs font-bold uppercase tracking-wider">
              <MessageSquare className="w-4 h-4" />
              Fronteira Rígida IA × Humano no Direct Premium
            </div>
            <p className="text-xs text-dluxo-stone leading-relaxed">
              <strong>IA responde:</strong> dúvidas simples de materiais, prazo médio e
              localização.<br />
              <strong>Humano assume (IA trava na hora):</strong> orçamento, negociação,
              reclamação e mudança contratual.
            </p>

            <div>
              <label className="block text-[11px] uppercase text-dluxo-stone mb-1">
                @ do Seguidor no Direct
              </label>
              <div className="flex gap-2">
                <input
                  value={senderHandle}
                  onChange={(e) => setSenderHandle(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-xs text-dluxo-sand"
                />
                <button
                  type="button"
                  onClick={handleResetThread}
                  className="px-3 py-2.5 rounded-xl border border-white/15 text-xs text-dluxo-stone hover:text-dluxo-sand inline-flex items-center gap-1"
                  title="Destravar conversa para novo teste"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Resetar Thread
                </button>
              </div>
            </div>

            <textarea
              rows={3}
              value={dmInput}
              onChange={(e) => setDmInput(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand"
            />

            <div className="flex flex-wrap gap-2 text-[11px]">
              <button
                type="button"
                onClick={() =>
                  setDmInput(
                    "Qual a diferença entre a placa WFP e o MDF comum e onde vocês ficam em Salvador?"
                  )
                }
                className="px-2.5 py-1 rounded-lg bg-white/5 text-emerald-300 border border-emerald-500/30"
              >
                Testar Dúvida Simples (IA Permitida)
              </button>
              <button
                type="button"
                onClick={() =>
                  setDmInput(
                    "Tenho um orçamento de R$ 65 mil de outra loja, vocês cobrem oferta se eu fechar hoje?"
                  )
                }
                className="px-2.5 py-1 rounded-lg bg-white/5 text-amber-300 border border-amber-500/30"
              >
                Testar Negociação/Orçamento (Trava Humana)
              </button>
              <button
                type="button"
                onClick={() =>
                  setDmInput(
                    "Preciso alterar o prazo contratual da entrega do meu closet."
                  )
                }
                className="px-2.5 py-1 rounded-lg bg-white/5 text-rose-300 border border-rose-500/30"
              >
                Testar Contrato/Pós-Obra (Trava Humana)
              </button>
            </div>

            <button
              type="submit"
              disabled={dmLoading}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold uppercase tracking-wider"
            >
              <Send className="w-4 h-4" />
              {dmLoading ? "Avaliando Governança..." : "Simular Direct"}
            </button>
          </form>

          <div className="lg:col-span-6 rounded-3xl border border-dluxo-bronze/35 bg-dluxo-charcoal p-7 space-y-4">
            <span className="text-xs uppercase tracking-wider text-dluxo-bronze font-bold">
              Resultado da Governança de Direct
            </span>
            {!dmReply ? (
              <p className="text-xs text-dluxo-stone">
                Teste ao lado os cenários permitidos à IA vs. os cenários que acionam
                transferência humana imediata.
              </p>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2 text-xs">
                  {dmReply.humanTakeoverLocked ? (
                    <span className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-200 border border-rose-500/40 font-bold inline-flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5" /> HUMANO ASSUME (IA SILENCIADA)
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                      ✓ RESPOSTA IA PERMITIDA
                    </span>
                  )}
                  <span className="px-3 py-1 rounded-full bg-white/10 text-dluxo-sand">
                    Tópico: {dmReply.classification}
                  </span>
                </div>

                {dmReply.internalAlertForHuman && (
                  <div className="p-3.5 rounded-2xl bg-amber-950/40 border border-amber-500/40 text-xs text-amber-200 flex items-start gap-2">
                    <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>{dmReply.internalAlertForHuman}</span>
                  </div>
                )}

                {dmReply.replyToSend && (
                  <div className="p-4 rounded-2xl bg-dluxo-obsidian border border-white/10 text-sm text-dluxo-sand leading-relaxed">
                    <div className="text-[10px] uppercase tracking-wider text-dluxo-stone mb-1">
                      Mensagem enviada ao cliente:
                    </div>
                    {dmReply.replyToSend}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
