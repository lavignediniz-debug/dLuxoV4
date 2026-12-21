import { verifyPostPublishGovernance } from "@/lib/ai/whatsapp-approval-orchestrator";
import { urlPublicaFoto } from "@/lib/midia-storage";

/**
 * Publica um post da fila no Instagram e repete no Facebook (Página da dLuxo).
 *
 * Por padrão tudo roda em SIMULAÇÃO: monta exatamente as chamadas que seriam feitas
 * à Meta e devolve a lista, sem enviar nada. Só publica de verdade quando
 * ENABLE_META_LIVE_API=true e o post passou pela trava de aprovação do Léo.
 */

const GRAPH = "https://graph.facebook.com/v21.0";

export type Plataforma = "INSTAGRAM" | "FACEBOOK";

export interface PostParaPublicar {
  id: string;
  format: string;
  caption: string;
  mediaPaths: string[];
  isThirdPartyTagged: boolean;
  collabArchitect?: string | null;
  architectApproved: boolean;
  approvedByLeo: boolean;
}

/** Uma chamada à Meta, sem o token (seguro para mostrar no painel). */
export interface PassoMeta {
  plataforma: Plataforma;
  descricao: string;
  metodo: "GET" | "POST";
  caminho: string;
  campos: Record<string, string>;
}

export interface ResultadoPlataforma {
  ok: boolean;
  id?: string;
  erro?: string;
}

export interface ResultadoPublicacao {
  modo: "SIMULACAO" | "AO_VIVO";
  passos: PassoMeta[];
  instagram: ResultadoPlataforma;
  facebook: ResultadoPlataforma;
}

export function ehVideo(caminho: string) {
  return /\.mp4$/i.test(caminho);
}

export function tipoDoPost(post: Pick<PostParaPublicar, "mediaPaths">): "FOTO" | "CARROSSEL" | "REEL" {
  if (post.mediaPaths.some(ehVideo)) return "REEL";
  return post.mediaPaths.length > 1 ? "CARROSSEL" : "FOTO";
}

/** Lista as chamadas que serão feitas, na ordem. */
export function planejarPublicacao(post: PostParaPublicar, ids: { ig: string; pagina: string }): PassoMeta[] {
  const tipo = tipoDoPost(post);
  const urls = post.mediaPaths.map(urlPublicaFoto);
  const passos: PassoMeta[] = [];

  // Instagram
  if (tipo === "REEL") {
    passos.push({
      plataforma: "INSTAGRAM",
      descricao: "Cria o Reel (a Meta baixa o vídeo do site)",
      metodo: "POST",
      caminho: `/${ids.ig}/media`,
      campos: { media_type: "REELS", video_url: urls[0], caption: post.caption, share_to_feed: "true" },
    });
  } else if (tipo === "CARROSSEL") {
    urls.forEach((url, i) =>
      passos.push({
        plataforma: "INSTAGRAM",
        descricao: `Envia a foto ${i + 1} do carrossel`,
        metodo: "POST",
        caminho: `/${ids.ig}/media`,
        campos: { image_url: url, is_carousel_item: "true" },
      })
    );
    passos.push({
      plataforma: "INSTAGRAM",
      descricao: "Monta o carrossel com a legenda",
      metodo: "POST",
      caminho: `/${ids.ig}/media`,
      campos: { media_type: "CAROUSEL", children: "(ids das fotos)", caption: post.caption },
    });
  } else {
    passos.push({
      plataforma: "INSTAGRAM",
      descricao: "Envia a foto com a legenda",
      metodo: "POST",
      caminho: `/${ids.ig}/media`,
      campos: { image_url: urls[0], caption: post.caption },
    });
  }
  passos.push({
    plataforma: "INSTAGRAM",
    descricao: "Espera a Meta processar e publica no perfil",
    metodo: "POST",
    caminho: `/${ids.ig}/media_publish`,
    campos: { creation_id: "(id criado acima)" },
  });

  // Facebook (mesma mídia e legenda)
  passos.push({
    plataforma: "FACEBOOK",
    descricao: "Pega a chave da Página (gerada pela própria Meta)",
    metodo: "GET",
    caminho: `/${ids.pagina}`,
    campos: { fields: "access_token" },
  });
  if (tipo === "REEL") {
    passos.push(
      {
        plataforma: "FACEBOOK",
        descricao: "Abre o envio do Reel na Página",
        metodo: "POST",
        caminho: `/${ids.pagina}/video_reels`,
        campos: { upload_phase: "start" },
      },
      {
        plataforma: "FACEBOOK",
        descricao: "A Meta baixa o vídeo do site",
        metodo: "POST",
        caminho: "rupload.facebook.com/video-upload/v21.0/(id do vídeo)",
        campos: { file_url: urls[0] },
      },
      {
        plataforma: "FACEBOOK",
        descricao: "Publica o Reel na Página com a legenda",
        metodo: "POST",
        caminho: `/${ids.pagina}/video_reels`,
        campos: { upload_phase: "finish", video_state: "PUBLISHED", description: post.caption },
      }
    );
  } else if (tipo === "CARROSSEL") {
    urls.forEach((url, i) =>
      passos.push({
        plataforma: "FACEBOOK",
        descricao: `Envia a foto ${i + 1} sem publicar ainda`,
        metodo: "POST",
        caminho: `/${ids.pagina}/photos`,
        campos: { url, published: "false" },
      })
    );
    passos.push({
      plataforma: "FACEBOOK",
      descricao: "Publica um post com todas as fotos e a legenda",
      metodo: "POST",
      caminho: `/${ids.pagina}/feed`,
      campos: { message: post.caption, attached_media: "(ids das fotos)" },
    });
  } else {
    passos.push({
      plataforma: "FACEBOOK",
      descricao: "Publica a foto com a legenda na Página",
      metodo: "POST",
      caminho: `/${ids.pagina}/photos`,
      campos: { url: urls[0], message: post.caption },
    });
  }
  return passos;
}

// ---------- chamadas reais ----------

async function graph<T = Record<string, unknown>>(
  token: string,
  metodo: "GET" | "POST",
  caminho: string,
  campos: Record<string, string> = {}
): Promise<T> {
  const url = new URL(`${GRAPH}${caminho}`);
  const init: RequestInit = { method: metodo, headers: { Authorization: `Bearer ${token}` }, cache: "no-store" };
  if (metodo === "GET") {
    for (const [k, v] of Object.entries(campos)) url.searchParams.set(k, v);
  } else {
    init.body = new URLSearchParams(campos);
  }
  const res = await fetch(url, init);
  const dados = (await res.json().catch(() => ({}))) as T & { error?: { message?: string } };
  if (!res.ok || (dados as { error?: unknown }).error) {
    const msg = (dados as { error?: { message?: string } }).error?.message || `HTTP ${res.status}`;
    throw new Error(`Meta (${caminho}): ${msg}`);
  }
  return dados;
}

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Espera o container do Instagram ficar pronto (vídeos levam até alguns minutos). */
async function esperarContainer(token: string, id: string, limiteMs: number) {
  const inicio = Date.now();
  while (Date.now() - inicio < limiteMs) {
    const { status_code } = await graph<{ status_code?: string }>(token, "GET", `/${id}`, { fields: "status_code" });
    if (status_code === "FINISHED") return;
    if (status_code === "ERROR" || status_code === "EXPIRED") throw new Error(`Instagram recusou a mídia (${status_code}).`);
    await esperar(4000);
  }
  throw new Error("O Instagram ainda está processando o vídeo. Tente de novo em alguns minutos.");
}

async function publicarInstagram(token: string, igId: string, post: PostParaPublicar): Promise<string> {
  const tipo = tipoDoPost(post);
  const urls = post.mediaPaths.map(urlPublicaFoto);
  let containerId: string;

  if (tipo === "REEL") {
    ({ id: containerId } = await graph<{ id: string }>(token, "POST", `/${igId}/media`, {
      media_type: "REELS",
      video_url: urls[0],
      caption: post.caption,
      share_to_feed: "true",
    }));
    await esperarContainer(token, containerId, 90_000);
  } else if (tipo === "CARROSSEL") {
    const filhos: string[] = [];
    for (const url of urls) {
      const { id } = await graph<{ id: string }>(token, "POST", `/${igId}/media`, { image_url: url, is_carousel_item: "true" });
      filhos.push(id);
    }
    ({ id: containerId } = await graph<{ id: string }>(token, "POST", `/${igId}/media`, {
      media_type: "CAROUSEL",
      children: filhos.join(","),
      caption: post.caption,
    }));
    await esperarContainer(token, containerId, 30_000);
  } else {
    ({ id: containerId } = await graph<{ id: string }>(token, "POST", `/${igId}/media`, {
      image_url: urls[0],
      caption: post.caption,
    }));
    await esperarContainer(token, containerId, 30_000);
  }

  const { id } = await graph<{ id: string }>(token, "POST", `/${igId}/media_publish`, { creation_id: containerId });
  return id;
}

async function publicarFacebook(token: string, paginaId: string, post: PostParaPublicar): Promise<string> {
  const { access_token: tokenPagina } = await graph<{ access_token: string }>(token, "GET", `/${paginaId}`, {
    fields: "access_token",
  });
  const tipo = tipoDoPost(post);
  const urls = post.mediaPaths.map(urlPublicaFoto);

  if (tipo === "REEL") {
    const { video_id } = await graph<{ video_id: string }>(tokenPagina, "POST", `/${paginaId}/video_reels`, {
      upload_phase: "start",
    });
    const envio = await fetch(`https://rupload.facebook.com/video-upload/v21.0/${video_id}`, {
      method: "POST",
      headers: { Authorization: `OAuth ${tokenPagina}`, file_url: urls[0] },
    });
    if (!envio.ok) throw new Error(`Facebook não conseguiu baixar o vídeo (HTTP ${envio.status}).`);
    await graph(tokenPagina, "POST", `/${paginaId}/video_reels`, {
      upload_phase: "finish",
      video_id,
      video_state: "PUBLISHED",
      description: post.caption,
    });
    return video_id;
  }

  if (tipo === "CARROSSEL") {
    const fotos: string[] = [];
    for (const url of urls) {
      const { id } = await graph<{ id: string }>(tokenPagina, "POST", `/${paginaId}/photos`, { url, published: "false" });
      fotos.push(id);
    }
    const { id } = await graph<{ id: string }>(tokenPagina, "POST", `/${paginaId}/feed`, {
      message: post.caption,
      attached_media: JSON.stringify(fotos.map((media_fbid) => ({ media_fbid }))),
    });
    return id;
  }

  const { id, post_id } = await graph<{ id: string; post_id?: string }>(tokenPagina, "POST", `/${paginaId}/photos`, {
    url: urls[0],
    message: post.caption,
  });
  return post_id || id;
}

export function publicacaoAoVivoLigada() {
  return process.env.ENABLE_META_LIVE_API === "true";
}

/**
 * Publica no Instagram e no Facebook. Em simulação, só devolve os passos.
 * Se o Instagram falhar, o Facebook não é tentado (para não ficar post só num lugar).
 */
export async function publicarPost(
  post: PostParaPublicar,
  opcoes: { simular?: boolean } = {}
): Promise<ResultadoPublicacao> {
  const governanca = verifyPostPublishGovernance(post);
  if (!governanca.allowed) throw new Error(governanca.reason);
  if (post.mediaPaths.length === 0) throw new Error("Post sem foto ou vídeo.");

  const token = process.env.META_INSTAGRAM_ACCESS_TOKEN?.trim() || "";
  const ig = process.env.META_INSTAGRAM_ACCOUNT_ID?.trim() || "";
  const pagina = process.env.META_PAGE_ID?.trim() || "";
  const passos = planejarPublicacao(post, { ig: ig || "(IG)", pagina: pagina || "(Página)" });

  const aoVivo = !opcoes.simular && publicacaoAoVivoLigada() && Boolean(token && ig && pagina);
  if (!aoVivo) {
    return {
      modo: "SIMULACAO",
      passos,
      instagram: { ok: true, erro: undefined },
      facebook: { ok: true, erro: undefined },
    };
  }

  const resultado: ResultadoPublicacao = {
    modo: "AO_VIVO",
    passos,
    instagram: { ok: false },
    facebook: { ok: false },
  };
  try {
    resultado.instagram = { ok: true, id: await publicarInstagram(token, ig, post) };
  } catch (err) {
    resultado.instagram = { ok: false, erro: err instanceof Error ? err.message : String(err) };
    resultado.facebook = { ok: false, erro: "Não tentado porque o Instagram falhou." };
    return resultado;
  }
  try {
    resultado.facebook = { ok: true, id: await publicarFacebook(token, pagina, post) };
  } catch (err) {
    resultado.facebook = { ok: false, erro: err instanceof Error ? err.message : String(err) };
  }
  return resultado;
}
