"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { RoteiroReel } from "@/lib/ai/roteiro-reels";
import { enviarVideoParaFila } from "@/components/admin/enviar-video";

export interface RoteiroFila {
  id: string;
  criadoEm: string;
  temVideo: boolean;
  roteiro: RoteiroReel;
}

const ESTILOS = [
  { valor: "AVATAR_VANESSA", texto: "Vanessa falando (avatar)" },
  { valor: "OBRA_SEM_PESSOA", texto: "Só o ambiente, narração em off" },
  { valor: "BASTIDORES", texto: "Bastidores da fábrica e montagem" },
];

function dataCurta(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", timeZone: "America/Bahia" });
}

export function RoteirosReels({ roteiros }: { roteiros: RoteiroFila[] }) {
  const router = useRouter();
  const [tema, setTema] = useState("");
  const [estilo, setEstilo] = useState("AVATAR_VANESSA");
  const [gerando, setGerando] = useState(false);
  const [erro, setErro] = useState("");
  const [aberto, setAberto] = useState<string>(roteiros[0]?.id ?? "");
  const [copiado, setCopiado] = useState("");
  const [enviando, setEnviando] = useState<{ id: string; pct: number } | null>(null);

  async function subirVideo(id: string, arquivo: File | undefined) {
    if (!arquivo) return;
    setErro("");
    setEnviando({ id, pct: 0 });
    try {
      await enviarVideoParaFila(arquivo, { roteiroId: id }, (pct) => setEnviando({ id, pct }));
      router.refresh();
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Falha ao enviar o vídeo.");
    } finally {
      setEnviando(null);
    }
  }

  async function chamar(corpo: Record<string, string>) {
    const res = await fetch("/api/admin/instagram/roteiros", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corpo),
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error);
    return data;
  }

  async function gerar(e: React.FormEvent) {
    e.preventDefault();
    setGerando(true);
    setErro("");
    try {
      const data = await chamar({ action: "GERAR", tema, estilo });
      setTema("");
      setAberto(data.id);
      router.refresh();
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Falha ao gerar roteiro.");
    } finally {
      setGerando(false);
    }
  }

  async function excluir(id: string) {
    if (!window.confirm("Excluir este roteiro?")) return;
    try {
      await chamar({ action: "EXCLUIR", postId: id });
      router.refresh();
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Falha ao excluir.");
    }
  }

  async function copiar(chave: string, texto: string) {
    await navigator.clipboard.writeText(texto);
    setCopiado(chave);
    setTimeout(() => setCopiado(""), 1500);
  }

  return (
    <section className="mb-10 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
      <p className="text-[10px] uppercase tracking-[0.24em] text-dluxo-bronze font-bold">
        Roteirista de Reels · o agente escreve, você gera no Google Flow
      </p>
      <h2 className="font-serif text-2xl text-dluxo-sand mt-1">Novo roteiro de Reel</h2>

      <form onSubmit={gerar} className="mt-4 grid gap-3 md:grid-cols-[1fr_260px_auto] items-end">
        <label className="block text-sm text-dluxo-sand/80">
          Tema ou ideia (opcional: em branco, o agente escolhe um tema novo)
          <input
            value={tema}
            onChange={(e) => setTema(e.target.value)}
            maxLength={400}
            placeholder="Ex.: por que a lâmina natural envelhece bonito"
            className="mt-1 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-dluxo-sand"
          />
        </label>
        <label className="block text-sm text-dluxo-sand/80">
          Estilo
          <select
            value={estilo}
            onChange={(e) => setEstilo(e.target.value)}
            className="mt-1 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-dluxo-sand"
          >
            {ESTILOS.map((e) => (
              <option key={e.valor} value={e.valor}>
                {e.texto}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          disabled={gerando}
          className="rounded-full bg-dluxo-bronze px-5 py-2.5 text-sm font-semibold text-dluxo-charcoal disabled:opacity-50"
        >
          {gerando ? "Escrevendo roteiro..." : "Gerar roteiro"}
        </button>
      </form>

      {erro ? <p className="mt-3 text-sm text-red-300">{erro}</p> : null}

      <p className="mt-3 text-xs text-dluxo-sand/50">
        Como usar: no Flow, crie um vídeo em 9:16 por cena colando o prompt da cena (no estilo Vanessa, adicione a
        foto dela como ingrediente). Junte as cenas na ordem, baixe o MP4 e clique em &quot;Subir o vídeo pronto&quot; no roteiro: ele vai para a fila com a legenda do roteiro. O agente lembra dos
        roteiros anteriores para não repetir tema nem gancho.
      </p>

      {roteiros.length === 0 ? (
        <p className="mt-6 text-sm text-dluxo-sand/60">Nenhum roteiro ainda.</p>
      ) : (
        <div className="mt-6 grid gap-3">
          {roteiros.map(({ id, criadoEm, temVideo, roteiro }) => {
            const estaAberto = aberto === id;
            const total = roteiro.cenas.reduce((s, c) => s + c.duracaoSegundos, 0);
            const todosPrompts = roteiro.cenas.map((c) => `CENA ${c.numero} (${c.duracaoSegundos}s)\n${c.promptFlow}`).join("\n\n");
            return (
              <article key={id} className="rounded-xl border border-white/10">
                <button
                  type="button"
                  onClick={() => setAberto(estaAberto ? "" : id)}
                  className="flex w-full flex-wrap items-center gap-3 p-4 text-left"
                >
                  <span className="font-serif text-lg text-dluxo-sand">{roteiro.titulo}</span>
                  <span className="text-xs text-dluxo-sand/50">
                    {roteiro.cenas.length} cenas · {total}s · {dataCurta(criadoEm)}
                  </span>
                  {temVideo ? (
                    <span className="rounded-full border border-emerald-400/40 px-2 py-0.5 text-xs text-emerald-300">
                      vídeo na fila
                    </span>
                  ) : null}
                  <span className="ml-auto text-xs text-dluxo-sand/50">{estaAberto ? "fechar" : "abrir"}</span>
                </button>

                {estaAberto ? (
                  <div className="grid gap-4 border-t border-white/10 p-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => copiar(id + "todos", todosPrompts)}
                        className="rounded-full bg-sky-500/80 px-4 py-2 text-sm font-semibold text-black"
                      >
                        {copiado === id + "todos" ? "Copiado!" : "Copiar todos os prompts"}
                      </button>
                      <button
                        type="button"
                        onClick={() => copiar(id + "legenda", roteiro.legenda)}
                        className="rounded-full border border-white/20 px-4 py-2 text-sm text-dluxo-sand"
                      >
                        {copiado === id + "legenda" ? "Copiado!" : "Copiar legenda"}
                      </button>
                      <label className="cursor-pointer rounded-full bg-dluxo-bronze px-4 py-2 text-sm font-semibold text-dluxo-charcoal">
                        {enviando?.id === id
                          ? `Enviando ${enviando.pct}%...`
                          : temVideo
                            ? "Trocar vídeo"
                            : "Subir o vídeo pronto (MP4)"}
                        <input
                          type="file"
                          accept="video/mp4"
                          className="hidden"
                          disabled={Boolean(enviando)}
                          onChange={(e) => subirVideo(id, e.target.files?.[0])}
                        />
                      </label>
                      {!temVideo ? (
                        <button
                          type="button"
                          onClick={() => excluir(id)}
                          className="ml-auto rounded-full px-4 py-2 text-sm text-red-300/80 hover:text-red-300"
                        >
                          Excluir
                        </button>
                      ) : null}
                    </div>

                    <ol className="grid gap-3">
                      {roteiro.cenas.map((c) => (
                        <li key={c.numero} className="rounded-lg border border-white/10 bg-black/20 p-3 text-sm">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-dluxo-sand/60">
                            <span className="font-semibold text-dluxo-bronze">Cena {c.numero}</span>
                            <span>{c.duracaoSegundos}s</span>
                            <span>· {c.enquadramento}</span>
                          </div>
                          {c.fala ? <p className="mt-2 text-dluxo-sand">&ldquo;{c.fala}&rdquo;</p> : null}
                          {c.textoNaTela ? (
                            <p className="mt-1 text-xs text-dluxo-sand/60">Texto na tela: {c.textoNaTela}</p>
                          ) : null}
                          <div className="mt-2 flex items-start gap-2">
                            <pre className="flex-1 whitespace-pre-wrap rounded bg-black/30 p-2 text-xs text-dluxo-sand/70">
                              {c.promptFlow}
                            </pre>
                            <button
                              type="button"
                              onClick={() => copiar(id + c.numero, c.promptFlow)}
                              className="shrink-0 rounded-full border border-sky-400/40 px-3 py-1 text-xs text-sky-200"
                            >
                              {copiado === id + c.numero ? "Copiado!" : "Copiar"}
                            </button>
                          </div>
                        </li>
                      ))}
                    </ol>

                    <div>
                      <p className="text-xs uppercase tracking-wide text-dluxo-sand/50">Legenda do post</p>
                      <p className="mt-1 whitespace-pre-wrap text-sm text-dluxo-sand/80">{roteiro.legenda}</p>
                    </div>
                    {roteiro.observacoes ? (
                      <p className="text-xs text-dluxo-sand/50">Dica: {roteiro.observacoes}</p>
                    ) : null}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
