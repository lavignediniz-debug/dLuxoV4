"use client";

import { useState } from "react";
import { Video, Calendar, CheckCircle2, ExternalLink } from "lucide-react";

export default function AgendarReuniaoPage() {
  const [form, setForm] = useState({
    clientName: "",
    clientWhatsapp: "",
    clientEmail: "",
    obraNeighborhood: "Caminho das Árvores",
    constructionStage: "PRE_PINTURA",
    preferredDate: "",
    preferredSlot: "10:00 — Manhã",
    topic: "Revisão de Projeto & Proposta Executiva DLUXO",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState<{
    id: string;
    meetRoomUrl: string;
    preferredDate: string;
    preferredSlot: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/meetings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!data.ok) {
        throw new Error(data.error || "Não foi possível confirmar o horário.");
      }
      setConfirmed(data.booking);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao agendar.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="space-y-3">
        <span className="text-xs uppercase tracking-[0.22em] text-dluxo-bronze font-semibold">
          Atendimento Executivo Online
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl text-dluxo-sand flex items-center gap-3">
          <Video className="w-9 h-9 text-dluxo-bronze shrink-0" />
          Agendar Reunião via Google Meet
        </h1>
        <p className="text-sm sm:text-base text-dluxo-stone leading-relaxed">
          Converse diretamente com a engenharia da DLUXO (você sozinho ou acompanhado
          do seu arquiteto) para alinhar acabamentos, prazos de obra e proposta exata.
        </p>
      </div>

      {confirmed ? (
        <div className="rounded-3xl border border-emerald-500/40 bg-emerald-950/20 p-8 space-y-5">
          <div className="flex items-center gap-3 text-emerald-300">
            <CheckCircle2 className="w-7 h-7" />
            <h2 className="font-serif text-3xl">Reunião Registrada com Sucesso!</h2>
          </div>
          <p className="text-sm text-dluxo-sand/85">
            Horário reservado para <strong>{confirmed.preferredDate}</strong> no turno{" "}
            <strong>{confirmed.preferredSlot}</strong>. Nossa equipe também enviará o
            lembrete pelo WhatsApp informado.
          </p>
          <div className="p-4 rounded-xl bg-dluxo-obsidian border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs text-dluxo-stone">
              Link da Sala Google Meet:{" "}
              <strong className="text-dluxo-bronzeLight">{confirmed.meetRoomUrl}</strong>
            </div>
            <a
              href={confirmed.meetRoomUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold uppercase tracking-wider"
            >
              Abrir Google Meet <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-white/10 bg-dluxo-charcoal p-7 sm:p-9 space-y-6"
        >
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-950/50 border border-rose-500/40 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs uppercase tracking-wider text-dluxo-stone mb-2">
                Seu Nome Completo
              </label>
              <input
                required
                value={form.clientName}
                onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                placeholder="Ex.: Mariana Costa"
                className="w-full px-4 py-3 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand focus:border-dluxo-bronze outline-none"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-dluxo-stone mb-2">
                WhatsApp com DDD
              </label>
              <input
                required
                value={form.clientWhatsapp}
                onChange={(e) => setForm({ ...form, clientWhatsapp: e.target.value })}
                placeholder="(71) 99999-0000"
                className="w-full px-4 py-3 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand focus:border-dluxo-bronze outline-none"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-dluxo-stone mb-2">
                E-mail para Convite da Agenda
              </label>
              <input
                required
                type="email"
                value={form.clientEmail}
                onChange={(e) => setForm({ ...form, clientEmail: e.target.value })}
                placeholder="voce@email.com"
                className="w-full px-4 py-3 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand focus:border-dluxo-bronze outline-none"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-dluxo-stone mb-2">
                Bairro / Condomínio em Salvador ou RMS
              </label>
              <input
                value={form.obraNeighborhood}
                onChange={(e) => setForm({ ...form, obraNeighborhood: e.target.value })}
                placeholder="Ex.: Caminho das Árvores, Horto, Vitória, Alphaville..."
                className="w-full px-4 py-3 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand focus:border-dluxo-bronze outline-none"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-dluxo-stone mb-2">
                Data Preferida
              </label>
              <input
                required
                type="date"
                value={form.preferredDate}
                onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand focus:border-dluxo-bronze outline-none"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-dluxo-stone mb-2">
                Horário Preferido
              </label>
              <select
                value={form.preferredSlot}
                onChange={(e) => setForm({ ...form, preferredSlot: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand focus:border-dluxo-bronze outline-none"
              >
                <option>09:30 — Manhã</option>
                <option>11:00 — Manhã</option>
                <option>14:30 — Tarde</option>
                <option>16:30 — Tarde</option>
                <option>19:00 — Noite Executiva</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs uppercase tracking-wider text-dluxo-stone mb-2">
                Estágio Atual da Obra
              </label>
              <select
                value={form.constructionStage}
                onChange={(e) => setForm({ ...form, constructionStage: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand focus:border-dluxo-bronze outline-none"
              >
                <option value="PRE_PINTURA">Fase de Pré-Pintura / Pedras Prontas (Ideal)</option>
                <option value="PRONTA">Imóvel Pronto / Chaves em Mãos</option>
                <option value="OBRA_BRUTA">Obra Civil / Gesso em Andamento</option>
                <option value="PLANTA">Ainda em Fase de Projeto c/ Arquiteto</option>
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-dluxo-stone mb-2">
                Pauta Principal
              </label>
              <input
                required
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand focus:border-dluxo-bronze outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-4 rounded-xl bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold uppercase tracking-wider hover:bg-dluxo-bronzeLight transition disabled:opacity-50"
          >
            <Calendar className="w-4 h-4" />
            {loading ? "Gerando Sala Google Meet..." : "Confirmar Reunião Online via Google Meet"}
          </button>
        </form>
      )}
    </div>
  );
}
