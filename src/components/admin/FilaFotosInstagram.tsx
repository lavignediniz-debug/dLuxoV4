"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { enviarVideoParaFila } from "@/components/admin/enviar-video";

interface PassoSimulado {
  plataforma: "INSTAGRAM" | "FACEBOOK";
  descricao: string;
  campos: Record<string, string>;
}

export interface PostFila {
  id: string;
  title: string;
  caption: string;
  format: string;
  status: string;
  scheduledFor: string | null;
  mediaPaths: string[];
  nota?: string | null;
}

const ROTULO_STATUS: Record<string, { texto: string; cor: string }> = {
  AWAITING_LEO_WHATSAPP: { texto: "Esperando sua revisão", cor: "text-amber-300 border-amber-400/40" },
  SCHEDULED: { texto: "Aprovado e agendado", cor: "text-emerald-300 border-emerald-400/40" },
  PUBLISHED: { texto: "Publicado", cor: "text-sky-300 border-sky-400/40" },
};

/** Converte uma data UTC para o valor do campo datetime-local no horário da Bahia (UTC-3). */
function paraCampoBahia(iso: string | null) {
  if (!iso) return "";
  const d = new Date(new Date(iso).getTime() - 3 * 3600_000);
  return d.toISOString().slice(0, 16);
}

function doCampoBahia(valor: string) {
  return new Date(`${valor}:00-03:00`).toISOString();
}

function dataLegivel(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Bahia",
  });
}

export function FilaFotosInstagram({ posts }: { posts: PostFila[] }) {
  const router = useRouter();
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [contexto, setContexto] = useState("");
  const [arquivos, setArquivos] = useState<FileList | null>(null);
  const [legendas, setLegendas] = useState<Record<string, string>>({});
  const [datas, setDatas] = useState<Record<string, string>>({});
  const [ocupado, setOcupado] = useState<string>("");
  const [video, setVideo] = useState<File | null>(null);
  const [contextoVideo, setContextoVideo] = useState("");
  const [progresso, setProgresso] = useState<number | null>(null);
  const [agendador, setAgendador] = useState<{ modo: string; itens: { titulo: string; resultado: string; detalhe: string }[] } | null>(null);
  const [simulacoes, setSimulacoes] = useState<Record<string, PassoSimulado[]>>({});

  async function enviarFotos(e: React.FormEvent) {
    e.preventDefault();
    if (!arquivos || arquivos.length === 0) {
      setErro("Escolha pelo menos 1 foto.");
      return;
    }
    setEnviando(true);
    setErro("");
    try {
      const form = new FormData();
      Array.from(arquivos).forEach((f) => form.append("fotos", f));
      form.append("contexto", contexto);
      const res = await fetch("/api/admin/instagram/fotos", { method: "POST", body: form });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error);
      setContexto("");
      setArquivos(null);
      (e.target as HTMLFormElement).reset();
      router.refresh();
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Falha ao enviar.");
    } finally {
      setEnviando(false);
    }
  }

  async function acao(postId: string, action: string, extra: Record<string, string> = {}) {
    setOcupado(postId + action);
    setErro("");
    try {
      const res = await fetch("/api/admin/instagram/fotos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, postId, ...extra }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error);
      router.refresh();
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Falha na ação.");
    } finally {
      setOcupado("");
    }
  }

  async function enviarVideo(e: React.FormEvent) {
    e.preventDefault();
    if (!video) {
      setErro("Escolha o vídeo MP4.");
      return;
    }
    setErro("");
    setProgresso(0);
    try {
      await enviarVideoParaFila(video, { contexto: contextoVideo }, setProgresso);
      setVideo(null);
      setContextoVideo("");
      router.refresh();
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Falha ao enviar o vídeo.");
    } finally {
      setProgresso(null);
    }
  }

  async function rodarAgendadorAgora() {
    setOcupado("AGENDADOR");
    setErro("");
    try {
      const res = await fetch("/api/admin/instagram/agendador", { method: "POST" });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error);
      setAgendador({ modo: data.modo, itens: data.itens });
      router.refresh();
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Falha no agendador.");
    } finally {
      setOcupado("");
    }
  }

  async function simular(postId: string) {
    if (simulacoes[postId]) {
      const { [postId]: _fechado, ...resto } = simulacoes;
      void _fechado;
      setSimulacoes(resto);
      return;
    }
    setOcupado(postId + "SIMULAR");
    setErro("");
    try {
      const res = await fetch("/api/admin/instagram/fotos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "SIMULAR_PUBLICACAO", postId }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error);
      setSimulacoes({ ...simulacoes, [postId]: data.simulacao.passos });
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Falha ao simular.");
    } finally {
      setOcupado("");
    }
  }

  return (
    <section className="mb-10 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
      <p className="text-[10px] uppercase tracking-[0.24em] text-dluxo-bronze font-bold">
        Fila de fotos · você sobe, o agente escreve, você aprova
      </p>
      <h2 className="font-serif text-2xl text-dluxo-sand mt-1">Novo post a partir das suas fotos</h2>

      <form onSubmit={enviarFotos} className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_auto] items-end">
        <label className="block text-sm text-dluxo-sand/80">
          Fotos do mesmo post (até 6; mais de 1 vira carrossel)
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
            multiple
            onChange={(e) => setArquivos(e.target.files)}
            className="mt-1 block w-full text-sm text-dluxo-sand/80 file:mr-3 file:rounded-full file:border-0 file:bg-dluxo-bronze file:px-4 file:py-2 file:text-dluxo-charcoal"
          />
        </label>
        <label className="block text-sm text-dluxo-sand/80">
          Contexto para o agente (opcional)
          <input
            value={contexto}
            onChange={(e) => setContexto(e.target.value)}
            maxLength={500}
            placeholder="Ex.: cozinha em laca azul no Horto, entregue semana passada"
            className="mt-1 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-dluxo-sand"
          />
        </label>
        <button
          type="submit"
          disabled={enviando}
          className="rounded-full bg-dluxo-bronze px-5 py-2.5 text-sm font-semibold text-dluxo-charcoal disabled:opacity-50"
        >
          {enviando ? "Escrevendo legenda..." : "Enviar e gerar legenda"}
        </button>
      </form>

      <form onSubmit={enviarVideo} className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_auto] items-end">
        <label className="block text-sm text-dluxo-sand/80">
          Ou um Reel pronto (MP4 vertical 9:16, até 300 MB)
          <input
            type="file"
            accept="video/mp4"
            onChange={(e) => setVideo(e.target.files?.[0] ?? null)}
            className="mt-1 block w-full text-sm text-dluxo-sand/80 file:mr-3 file:rounded-full file:border-0 file:bg-dluxo-bronze file:px-4 file:py-2 file:text-dluxo-charcoal"
          />
        </label>
        <label className="block text-sm text-dluxo-sand/80">
          Sobre o que é o vídeo (o agente não assiste, usa isto)
          <input
            value={contextoVideo}
            onChange={(e) => setContextoVideo(e.target.value)}
            maxLength={500}
            placeholder="Ex.: montagem do closet em lâmina natural no Caminho das Árvores"
            className="mt-1 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-dluxo-sand"
          />
        </label>
        <button
          type="submit"
          disabled={progresso !== null}
          className="rounded-full bg-dluxo-bronze px-5 py-2.5 text-sm font-semibold text-dluxo-charcoal disabled:opacity-50"
        >
          {progresso !== null ? `Enviando ${progresso}%...` : "Enviar Reel"}
        </button>
      </form>

      {erro ? <p className="mt-3 text-sm text-red-300">{erro}</p> : null}

      <p className="mt-3 text-xs text-dluxo-sand/50">
        Reels: no Instagram até 15 minutos; no Facebook o Reel aceita até 90 segundos. Grade: segunda, quarta e sexta às 19h. Cada post sai no Instagram e se repete na Página do Facebook. A
        publicação automática ainda está desligada: o agendamento só organiza a fila, nada vai ao ar sozinho. Use
        &quot;Simular publicação&quot; para ver exatamente o que seria enviado.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-white/10 bg-black/10 p-3">
        <span className="text-sm text-dluxo-sand/80">
          Agendador: roda sozinho a cada 5 minutos e publica o que já chegou na hora. Hoje está em modo simulado.
        </span>
        <button
          type="button"
          disabled={Boolean(ocupado)}
          onClick={rodarAgendadorAgora}
          className="ml-auto rounded-full border border-sky-400/40 px-4 py-2 text-sm text-sky-200 disabled:opacity-40"
        >
          {ocupado === "AGENDADOR" ? "Rodando..." : "Rodar o agendador agora"}
        </button>
        {agendador ? (
          <p className="w-full text-xs text-dluxo-sand/70">
            {agendador.itens.length === 0
              ? "Nenhum post aprovado com horário vencido. Agende um para daqui a 11 minutos e rode de novo depois."
              : agendador.itens.map((i) => `${i.titulo}: ${i.resultado === "SIMULADO" ? "simulado" : i.resultado === "PUBLICADO" ? "publicado" : "falhou"}`).join(" · ")}
          </p>
        ) : null}
      </div>

      {posts.length === 0 ? (
        <p className="mt-6 text-sm text-dluxo-sand/60">Nenhuma foto na fila ainda.</p>
      ) : (
        <div className="mt-6 grid gap-6">
          {posts.map((p) => {
            const status = ROTULO_STATUS[p.status] ?? { texto: p.status, cor: "text-dluxo-sand/70 border-white/20" };
            const legenda = legendas[p.id] ?? p.caption;
            const data = datas[p.id] ?? paraCampoBahia(p.scheduledFor);
            const alterada = legenda !== p.caption;
            return (
              <article key={p.id} className="grid gap-4 rounded-xl border border-white/10 p-4 md:grid-cols-[260px_1fr]">
                <div className="grid grid-cols-3 gap-1 content-start">
                  {p.mediaPaths.map((c, i) =>
                    c.endsWith(".mp4") ? (
                      <video
                        key={c}
                        src={`/api/midia/${c}`}
                        controls
                        preload="metadata"
                        className="col-span-3 w-full rounded-md aspect-[9/16] bg-black object-contain"
                      />
                    ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={c}
                      src={`/api/midia/${c}`}
                      alt={`Foto ${i + 1}`}
                      className={`${i === 0 ? "col-span-3" : ""} w-full rounded-md object-cover aspect-[4/5]`}
                    />
                    )
                  )}
                </div>
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full border px-3 py-0.5 text-xs ${status.cor}`}>{status.texto}</span>
                    <span className="text-xs text-dluxo-sand/50">
                      {p.format === "REEL"
                        ? "Reel (vídeo)"
                        : p.format === "CARROSSEL"
                          ? `Carrossel · ${p.mediaPaths.length} fotos`
                          : "Foto única"}
                    </span>
                    {p.status === "SCHEDULED" && p.scheduledFor ? (
                      <span className="text-xs text-emerald-300/80">{dataLegivel(p.scheduledFor)}</span>
                    ) : null}
                  </div>
                  {p.nota ? (
                    <p
                      className={`rounded-lg border px-3 py-2 text-xs ${
                        p.nota.startsWith("[SIMULADO ")
                          ? "border-sky-400/30 text-sky-200"
                          : "border-red-400/30 text-red-200"
                      }`}
                    >
                      {p.nota.replace(/^\[SIMULADO [^\]]+\]\s*/, "Simulação do agendador: ")}
                    </p>
                  ) : null}
                  <textarea
                    value={legenda}
                    onChange={(e) => setLegendas({ ...legendas, [p.id]: e.target.value })}
                    rows={9}
                    maxLength={2200}
                    className="w-full rounded-lg border border-white/10 bg-black/20 p-3 text-sm leading-relaxed text-dluxo-sand"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={!alterada || Boolean(ocupado)}
                      onClick={() => acao(p.id, "SALVAR_LEGENDA", { legenda })}
                      className="rounded-full border border-white/20 px-4 py-2 text-sm text-dluxo-sand disabled:opacity-40"
                    >
                      Salvar legenda
                    </button>
                    <input
                      type="datetime-local"
                      value={data}
                      onChange={(e) => setDatas({ ...datas, [p.id]: e.target.value })}
                      className="rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-dluxo-sand"
                    />
                    <button
                      type="button"
                      disabled={alterada || !data || Boolean(ocupado)}
                      title={alterada ? "Salve a legenda antes de aprovar" : undefined}
                      onClick={() => acao(p.id, "APROVAR_E_AGENDAR", { quando: doCampoBahia(data) })}
                      className="rounded-full bg-emerald-500/90 px-4 py-2 text-sm font-semibold text-black disabled:opacity-40"
                    >
                      {p.status === "SCHEDULED" ? "Remarcar" : "Aprovar e agendar"}
                    </button>
                    {p.status === "SCHEDULED" ? (
                      <button
                        type="button"
                        disabled={Boolean(ocupado)}
                        onClick={() => acao(p.id, "VOLTAR_PARA_REVISAO")}
                        className="rounded-full border border-white/20 px-4 py-2 text-sm text-dluxo-sand disabled:opacity-40"
                      >
                        Tirar da agenda
                      </button>
                    ) : null}
                    <button
                      type="button"
                      disabled={Boolean(ocupado)}
                      onClick={() => simular(p.id)}
                      className="rounded-full border border-sky-400/40 px-4 py-2 text-sm text-sky-200 disabled:opacity-40"
                    >
                      {simulacoes[p.id] ? "Fechar simulação" : "Simular publicação"}
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(ocupado)}
                      onClick={() => {
                        if (window.confirm("Excluir este post e as fotos dele? Não dá para desfazer.")) {
                          acao(p.id, "EXCLUIR");
                        }
                      }}
                      className="ml-auto rounded-full px-4 py-2 text-sm text-red-300/80 hover:text-red-300 disabled:opacity-40"
                    >
                      Excluir
                    </button>
                  </div>
                  {simulacoes[p.id] ? (
                    <div className="rounded-lg border border-sky-400/20 bg-sky-400/[0.04] p-3 text-xs text-dluxo-sand/80">
                      <p className="font-semibold text-sky-200">
                        Simulação: nada foi enviado. Na hora marcada, o sistema faria isto:
                      </p>
                      <ol className="mt-2 grid gap-1.5 list-decimal pl-5">
                        {simulacoes[p.id].map((passo, i) => (
                          <li key={i}>
                            <span className={passo.plataforma === "INSTAGRAM" ? "text-pink-300" : "text-blue-300"}>
                              {passo.plataforma === "INSTAGRAM" ? "Instagram" : "Facebook"}
                            </span>
                            {": "}
                            {passo.descricao}
                            {passo.campos.image_url || passo.campos.url || passo.campos.video_url || passo.campos.file_url ? (
                              <span className="block truncate text-dluxo-sand/40">
                                {passo.campos.image_url || passo.campos.url || passo.campos.video_url || passo.campos.file_url}
                              </span>
                            ) : null}
                          </li>
                        ))}
                      </ol>
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
