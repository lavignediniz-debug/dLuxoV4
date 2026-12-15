import { verifyPostPublishGovernance } from "@/lib/ai/whatsapp-approval-orchestrator";

export interface MetaPublishPayload {
  id: string;
  format: string;
  caption: string;
  mediaUrl: string;
  isThirdPartyTagged: boolean;
  collabArchitect?: string | null;
  architectApproved: boolean;
  approvedByLeo: boolean;
}

/**
 * Conector Oficial Meta Graph API (Isolado e Protegido pela Dupla Trava de Governança)
 */
export async function publishToInstagramMetaApi(
  post: MetaPublishPayload
): Promise<{ published: boolean; mode: "DRY_RUN_SAFE" | "META_LIVE"; detail: string }> {
  const governance = verifyPostPublishGovernance(post);
  if (!governance.allowed) {
    throw new Error(governance.reason);
  }

  const liveEnabled = process.env.ENABLE_META_LIVE_API === "true";
  const token = process.env.META_INSTAGRAM_ACCESS_TOKEN?.trim();
  const igAccountId = process.env.META_INSTAGRAM_ACCOUNT_ID?.trim();

  if (!liveEnabled || !token || !igAccountId) {
    return {
      published: false,
      mode: "DRY_RUN_SAFE",
      detail:
        "Aprovado e pronto na fila segura (Meta Live API desligada até ativação das credenciais de produção).",
    };
  }

  const isReel = post.format.toUpperCase().includes("REEL");
  const createUrl = `https://graph.facebook.com/v21.0/${igAccountId}/media`;
  const params = new URLSearchParams({
    caption: post.caption,
    access_token: token,
  });

  if (isReel) {
    params.set("media_type", "REELS");
    params.set("video_url", post.mediaUrl);
  } else {
    params.set("image_url", post.mediaUrl);
  }

  const containerRes = await fetch(`${createUrl}?${params.toString()}`, {
    method: "POST",
  });
  const containerData = await containerRes.json();
  if (!containerData.id) {
    throw new Error(
      `Erro Meta API ao criar container: ${JSON.stringify(containerData)}`
    );
  }

  const pubRes = await fetch(
    `https://graph.facebook.com/v21.0/${igAccountId}/media_publish?creation_id=${containerData.id}&access_token=${token}`,
    { method: "POST" }
  );
  const pubData = await pubRes.json();

  return {
    published: Boolean(pubData.id),
    mode: "META_LIVE",
    detail: `Publicado via Meta Graph API (Media ID: ${pubData.id})`,
  };
}
