import type { InstagramContaResultado } from "@/lib/instagram-conta";

const numero = (n: number) => n.toLocaleString("pt-BR");
const dataCurta = (iso: string) =>
  new Date(iso).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    timeZone: "America/Bahia",
  });

export function InstagramContaReal({ resultado }: { resultado: InstagramContaResultado }) {
  if (!resultado.ok) {
    return (
      <section className="mb-10 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-6">
        <p className="text-[10px] uppercase tracking-[0.24em] text-amber-400 font-bold">
          Conta real do Instagram
        </p>
        <p className="mt-2 text-sm text-dluxo-sand/80">{resultado.motivo}</p>
      </section>
    );
  }

  const { conta, lidoEm } = resultado;
  return (
    <section className="mb-10 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {conta.foto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={conta.foto}
              alt=""
              className="h-14 w-14 rounded-full object-cover border border-white/10"
            />
          ) : null}
          <div>
            <p className="text-[10px] uppercase tracking-[0.24em] text-emerald-400 font-bold">
              Conectado à conta real · somente leitura
            </p>
            <a
              href={`https://www.instagram.com/${conta.usuario}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-serif text-2xl text-dluxo-sand hover:underline"
            >
              @{conta.usuario}
            </a>
          </div>
        </div>
        <dl className="flex gap-8 text-center">
          <div>
            <dt className="text-[10px] uppercase tracking-widest text-dluxo-sand/50">Seguidores</dt>
            <dd className="text-xl text-dluxo-sand">{numero(conta.seguidores)}</dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase tracking-widest text-dluxo-sand/50">Posts</dt>
            <dd className="text-xl text-dluxo-sand">{numero(conta.posts)}</dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase tracking-widest text-dluxo-sand/50">Seguindo</dt>
            <dd className="text-xl text-dluxo-sand">{numero(conta.seguindo)}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2 text-sm">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-dluxo-sand/50">Bio atual</p>
          <p className="mt-1 whitespace-pre-line text-dluxo-sand/80">{conta.bio || "(vazia)"}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-widest text-dluxo-sand/50">Link da bio</p>
          <p className="mt-1 text-dluxo-sand/80 break-all">{conta.site || "(nenhum)"}</p>
        </div>
      </div>

      <p className="mt-6 text-[10px] uppercase tracking-widest text-dluxo-sand/50">
        Últimos 12 posts
      </p>
      <div className="mt-2 grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2">
        {conta.ultimas.map((m) => (
          <a
            key={m.id}
            href={m.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group block"
            title={m.legenda.slice(0, 140)}
          >
            <div className="aspect-square overflow-hidden rounded-lg bg-white/5">
              {m.imagem ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={m.imagem}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition group-hover:opacity-80"
                />
              ) : null}
            </div>
            <p className="mt-1 text-[11px] text-dluxo-sand/60">
              {dataCurta(m.data)} · {m.tipo === "VIDEO" ? "Reel" : m.tipo === "CAROUSEL_ALBUM" ? "Carrossel" : "Foto"}
              {m.curtidas !== null ? ` · ♥ ${numero(m.curtidas)}` : ""}
            </p>
          </a>
        ))}
      </div>

      <p className="mt-4 text-[11px] text-dluxo-sand/40">
        Lido em {new Date(lidoEm).toLocaleString("pt-BR", { timeZone: "America/Bahia" })}. Atualiza a cada 5 minutos. Nada é publicado daqui.
      </p>
    </section>
  );
}
