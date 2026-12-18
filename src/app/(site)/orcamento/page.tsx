"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { avisoErro, botaoPrincipal, campo, rotulo, serif } from "@/components/novo/estilo";

type CepResult = { allowed: boolean; message: string; city?: string; normalizedCep?: string };

export default function OrcamentoInicio() {
  const router = useRouter();
  const [cep, setCep] = useState("");
  const [cepResult, setCepResult] = useState<CepResult | null>(null);
  const [checandoCep, setChecandoCep] = useState(false);

  const [name, setName] = useState("");
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sessaoExistente, setSessaoExistente] = useState<{ sessionId: string; nextDate?: string } | null>(
    null
  );

  // Origem do lead: links do Instagram/Facebook chegam com ?src=...&post=...&arq=...
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const src = q.get("src");
    if (!src || sessionStorage.getItem("dluxo_lead_channel")) return;
    sessionStorage.setItem("dluxo_lead_channel", src);
    const arq = q.get("arq");
    if (arq) sessionStorage.setItem("dluxo_ref_architect", arq);
    fetch("/api/track-origin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        channel: src,
        campaignOrPost: q.get("post") || undefined,
        referringArchitect: arq || undefined,
        destination: "INSIGHT",
      }),
    }).catch(() => {});
  }, []);

  const verificarCep = async () => {
    if (cep.replace(/\D/g, "").length < 8) return;
    setChecandoCep(true);
    setError("");
    try {
      const res = await fetch("/api/insight/check-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "CHECK_CEP", cep }),
      });
      const data = await res.json();
      setCepResult(data.cepResult);
    } catch {
      setError("Não conseguimos consultar o CEP agora. Tente de novo em instantes.");
    } finally {
      setChecandoCep(false);
    }
  };

  const continuar = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSessaoExistente(null);
    try {
      const res = await fetch("/api/insight/check-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "REGISTER_ACCESS", cep, name, email, whatsappPhone }),
      });
      const data = await res.json();
      if (!data.ok) {
        setError(data.error || "Não foi possível continuar.");
        return;
      }
      if (!data.quota.allowed && data.lastSessionId) {
        setSessaoExistente({ sessionId: data.lastSessionId, nextDate: data.quota.nextAvailableDate });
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
      router.push("/orcamento/enviar");
    } catch {
      setError("Erro de conexão. Tente de novo em instantes.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto grid max-w-6xl grid-cols-1 gap-16 px-5 pt-16 pb-28 sm:px-8 sm:pt-24 md:grid-cols-[1fr_1.1fr]">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-[#8A877F]">Orçamento grátis · passo 1 de 2</p>
        <h1 className="mt-6 text-5xl leading-[1.04] tracking-tight sm:text-6xl" style={serif}>
          Vamos começar pela <em className="text-[#A0714F]">sua obra</em>.
        </h1>
        <p className="mt-8 max-w-md text-lg leading-relaxed text-[#1E1E1C]/75">
          Só precisamos saber onde é e como te devolver o resultado. No próximo passo você envia a
          planta ou o 3D.
        </p>
        <ul className="mt-12 space-y-3 border-t border-[#1E1E1C]/10 pt-6 text-sm text-[#8A877F]">
          <li>Grátis e sem CPF.</li>
          <li>O resultado aparece na tela, sem ligação de vendedor.</li>
          <li>Um orçamento por mês para cada telefone.</li>
        </ul>
      </div>

      <form onSubmit={continuar} className="space-y-10 md:pt-4">
        <div>
          <label htmlFor="cep" className={rotulo}>
            CEP da obra
          </label>
          <input
            id="cep"
            required
            inputMode="numeric"
            value={cep}
            onChange={(e) => {
              setCep(e.target.value);
              setCepResult(null);
            }}
            onBlur={verificarCep}
            placeholder="00000-000"
            className={campo}
          />
          {checandoCep && <p className="mt-2 text-sm text-[#8A877F]">Consultando…</p>}
          {cepResult && (
            <p className={`mt-2 text-sm ${cepResult.allowed ? "text-[#4F6B4A]" : "text-[#9B6A2E]"}`}>
              {cepResult.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2">
          <div>
            <label htmlFor="nome" className={rotulo}>
              Seu nome
            </label>
            <input
              id="nome"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Como prefere ser chamado"
              className={campo}
            />
          </div>
          <div>
            <label htmlFor="whats" className={rotulo}>
              WhatsApp com DDD
            </label>
            <input
              id="whats"
              required
              inputMode="tel"
              value={whatsappPhone}
              onChange={(e) => setWhatsappPhone(e.target.value)}
              placeholder="(71) 90000-0000"
              className={campo}
            />
          </div>
        </div>

        <div>
          <label htmlFor="email" className={rotulo}>
            E-mail
          </label>
          <input
            id="email"
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@email.com"
            className={campo}
          />
          <p className="mt-2 text-xs text-[#8A877F]">Para você voltar ao seu orçamento quando quiser.</p>
        </div>

        {error && <div className={avisoErro}>{error}</div>}

        {sessaoExistente && (
          <div className="space-y-4 bg-[#EFE9DF] p-6">
            <p className="text-sm leading-relaxed">
              Este telefone já fez o orçamento deste mês
              {sessaoExistente.nextDate ? ` (o próximo libera em ${sessaoExistente.nextDate})` : ""}. O
              seu resultado continua salvo:
            </p>
            <button
              type="button"
              onClick={() => router.push(`/orcamento/${sessaoExistente.sessionId}`)}
              className={botaoPrincipal}
            >
              Abrir meu orçamento <span aria-hidden>→</span>
            </button>
          </div>
        )}

        <button type="submit" disabled={loading} className={`${botaoPrincipal} w-full sm:w-auto`}>
          {loading ? "Um instante…" : "Continuar para enviar o projeto"}
          <span aria-hidden>→</span>
        </button>
      </form>
    </main>
  );
}
