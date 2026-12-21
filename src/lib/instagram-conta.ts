/**
 * Leitura (somente leitura) da conta real do Instagram pela Graph API da Meta.
 * Usa o token do usuário do sistema guardado no Secret Manager
 * (META_INSTAGRAM_ACCESS_TOKEN) e o ID da conta profissional
 * (META_INSTAGRAM_ACCOUNT_ID). Não publica nada.
 */

const GRAPH = "https://graph.facebook.com/v21.0";

export interface InstagramMidia {
  id: string;
  legenda: string;
  tipo: string;
  imagem: string | null;
  link: string;
  data: string;
  curtidas: number | null;
  comentarios: number | null;
}

export interface InstagramConta {
  usuario: string;
  nome: string;
  bio: string;
  site: string | null;
  foto: string | null;
  seguidores: number;
  seguindo: number;
  posts: number;
  ultimas: InstagramMidia[];
}

export type InstagramContaResultado =
  | { ok: true; conta: InstagramConta; lidoEm: string }
  | { ok: false; motivo: string };

async function graph<T>(path: string, token: string): Promise<T> {
  const res = await fetch(`${GRAPH}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    next: { revalidate: 300 },
  });
  const data = (await res.json()) as T & { error?: { message?: string } };
  if (!res.ok || data.error) {
    throw new Error(data.error?.message || `Meta respondeu ${res.status}`);
  }
  return data;
}

export async function lerContaInstagram(): Promise<InstagramContaResultado> {
  const token = process.env.META_INSTAGRAM_ACCESS_TOKEN?.trim();
  const igId = process.env.META_INSTAGRAM_ACCOUNT_ID?.trim();
  if (!token || !igId) {
    return {
      ok: false,
      motivo:
        "Conexão com a Meta não configurada neste ambiente (token ou ID da conta ausente).",
    };
  }

  try {
    const perfil = await graph<{
      username: string;
      name?: string;
      biography?: string;
      website?: string;
      profile_picture_url?: string;
      followers_count?: number;
      follows_count?: number;
      media_count?: number;
    }>(
      `/${igId}?fields=username,name,biography,website,profile_picture_url,followers_count,follows_count,media_count`,
      token
    );

    const midias = await graph<{
      data: Array<{
        id: string;
        caption?: string;
        media_type: string;
        media_url?: string;
        thumbnail_url?: string;
        permalink: string;
        timestamp: string;
        like_count?: number;
        comments_count?: number;
      }>;
    }>(
      `/${igId}/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count&limit=12`,
      token
    );

    return {
      ok: true,
      lidoEm: new Date().toISOString(),
      conta: {
        usuario: perfil.username,
        nome: perfil.name || perfil.username,
        bio: perfil.biography || "",
        site: perfil.website || null,
        foto: perfil.profile_picture_url || null,
        seguidores: perfil.followers_count ?? 0,
        seguindo: perfil.follows_count ?? 0,
        posts: perfil.media_count ?? 0,
        ultimas: midias.data.map((m) => ({
          id: m.id,
          legenda: m.caption || "",
          tipo: m.media_type,
          imagem:
            m.media_type === "VIDEO" ? m.thumbnail_url || null : m.media_url || null,
          link: m.permalink,
          data: m.timestamp,
          curtidas: m.like_count ?? null,
          comentarios: m.comments_count ?? null,
        })),
      },
    };
  } catch (err) {
    return {
      ok: false,
      motivo: `A Meta recusou a leitura: ${err instanceof Error ? err.message : "erro desconhecido"}`,
    };
  }
}
