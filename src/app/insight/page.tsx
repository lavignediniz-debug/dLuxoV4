"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Compass,
  MapPin,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Lock,
} from "lucide-react";

export default function InsightEntryPage() {
  const router = useRouter();
  const [cep, setCep] = useState("41820-420");
  const [cepChecked, setCepChecked] = useState<{
    allowed: boolean;
    message: string;
    city?: string;
  } | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [existingSession, setExistingSession] = useState<{
    sessionId: string;
    nextDate?: string;
  } | null>(null);

  const handleVerifyCep = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/insight/check-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "CHECK_CEP", cep }),
      });
      const data = await res.json();
      setCepChecked(data.cepResult);
    } catch {
      setError("Falha ao consultar cobertura regional.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickGoogleMock = () => {
    if (!email) setEmail("cliente.salvador@gmail.com");
    if (!name) setName("Cliente Salvador DLUXO");
  };

  const handleAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setExistingSession(null);

    try {
      const res = await fetch("/api/insight/check-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REGISTER_ACCESS",
          cep,
          name,
          email,
          whatsappPhone,
        }),
      });
      const data = await res.json();
      if (!data.ok) {
        setError(data.error || "Não foi possível liberar o acesso.");
        return;
      }

      if (!data.quota.allowed && data.lastSessionId) {
        setExistingSession({
          sessionId: data.lastSessionId,
          nextDate: data.quota.nextAvailableDate,
        });
        return;
      }

      sessionStorage.setItem(
        "dluxo_insight_user",
        JSON.stringify({
          userId: data.user.id,
          name: data.user.name,
          cep: data.cepResult.normalizedCep,
          city: data.cepResult.city,
        })
      );
      router.push("/insight/novo");
    } catch {
      setError("Erro de conexão ao validar cadastro.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-dluxo-bronze/40 bg-dluxo-charcoal text-xs text-dluxo-bronzeLight uppercase tracking-wider font-semibold">
          <Compass className="w-4 h-4 text-dluxo-bronze" />
          DLUXO Insight · Diagnóstico Técnico &amp; Marcenaria Clara
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl text-dluxo-sand">
          Entenda seu projeto a fundo antes de fechar com qualquer empresa
        </h1>
        <p className="text-sm sm:text-base text-dluxo-stone leading-relaxed">
          Envie até <strong>4 ambientes</strong> (planta baixa com referência de medida +
          imagens 3D) e visualize <strong>diretamente aqui no site</strong> as 5 faixas
          reais do mercado de Salvador, o que exige marcenaria pura vs. modulado e dicas
          para economizar ou elevar o nível do seu sonho.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* PASSO 1: GATE DE CEP REGIONAL */}
        <div className="lg:col-span-5 rounded-3xl border border-white/10 bg-dluxo-charcoal p-7 space-y-5">
          <div className="flex items-center gap-2.5 text-dluxo-bronze text-xs font-bold uppercase tracking-wider">
            <MapPin className="w-4 h-4" />
            Passo 1 · Localização da Obra
          </div>
          <h2 className="font-serif text-2xl text-dluxo-sand">
            Verificar Cobertura Regional
          </h2>
          <p className="text-xs text-dluxo-stone leading-relaxed">
            Para garantir faixas financeiras fiéis à realidade local, o diagnóstico
            atende exclusivamente obras em <strong>Salvador, Lauro de Freitas e Litoral Norte (BA)</strong>.
          </p>

          <div className="flex gap-2">
            <input
              value={cep}
              onChange={(e) => setCep(e.target.value)}
              placeholder="Ex.: 41820-420"
              className="flex-1 px-4 py-3 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand focus:border-dluxo-bronze outline-none"
            />
            <button
              type="button"
              onClick={handleVerifyCep}
              disabled={loading}
              className="px-4 py-3 rounded-xl bg-dluxo-graphite border border-dluxo-bronze/40 text-xs font-bold uppercase tracking-wider text-dluxo-bronzeLight hover:border-dluxo-bronze transition"
            >
              Validar CEP
            </button>
          </div>

          {cepChecked && (
            <div
              className={`p-4 rounded-2xl border text-xs leading-relaxed flex items-start gap-2.5 ${
                cepChecked.allowed
                  ? "bg-emerald-950/30 border-emerald-500/40 text-emerald-200"
                  : "bg-amber-950/30 border-amber-500/40 text-amber-200"
              }`}
            >
              {cepChecked.allowed ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              )}
              <span>{cepChecked.message}</span>
            </div>
          )}
        </div>

        {/* PASSO 2: LOGIN RÁPIDO GOOGLE + WHATSAPP (SEM CPF) */}
        <form
          onSubmit={handleAccess}
          className="lg:col-span-7 rounded-3xl border border-dluxo-bronze/30 bg-dluxo-charcoal p-7 sm:p-8 space-y-5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-dluxo-bronze">
              Passo 2 · Identificação Rápida (Sem CPF)
            </span>
            <span className="text-[11px] text-dluxo-stone inline-flex items-center gap-1">
              <Lock className="w-3 h-3 text-dluxo-bronze" />1 análise / mês por telefone
            </span>
          </div>

          <button
            type="button"
            onClick={handleQuickGoogleMock}
            className="w-full py-3 px-4 rounded-xl bg-white text-dluxo-obsidian text-xs font-bold flex items-center justify-center gap-2 hover:bg-dluxo-sand transition"
          >
            <span>G</span> Preencher Rápido com Conta Google
          </button>

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/40 text-xs text-rose-200">
              {error}
            </div>
          )}

          {existingSession && (
            <div className="p-4 rounded-2xl bg-dluxo-graphite border border-dluxo-bronze/50 space-y-3">
              <p className="text-xs text-dluxo-sand leading-relaxed">
                Este telefone já realizou o diagnóstico mensal (próxima cota disponível em{" "}
                <strong>{existingSession.nextDate}</strong>). Seu painel interativo
                continua 100% disponível abaixo:
              </p>
              <button
                type="button"
                onClick={() =>
                  router.push(`/insight/painel/${existingSession.sessionId}`)
                }
                className="px-4 py-2.5 rounded-xl bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold uppercase tracking-wider"
              >
                Abrir Meu Diagnóstico Salvo no Site →
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-dluxo-stone mb-1.5">
                Nome Completo
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Como prefere ser chamado"
                className="w-full px-4 py-3 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand focus:border-dluxo-bronze outline-none"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-dluxo-stone mb-1.5">
                WhatsApp com DDD
              </label>
              <input
                required
                value={whatsappPhone}
                onChange={(e) => setWhatsappPhone(e.target.value)}
                placeholder="(71) 99999-0000"
                className="w-full px-4 py-3 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand focus:border-dluxo-bronze outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-dluxo-stone mb-1.5">
              E-mail Google
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu.email@gmail.com"
              className="w-full px-4 py-3 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand focus:border-dluxo-bronze outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-4 rounded-xl bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold uppercase tracking-wider hover:bg-dluxo-bronzeLight transition disabled:opacity-50"
          >
            {loading ? "Validando Acesso..." : "Avançar para Envio dos Ambientes (Até 4)"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
