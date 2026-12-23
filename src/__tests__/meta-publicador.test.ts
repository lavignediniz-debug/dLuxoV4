import { afterEach, describe, expect, it, vi } from "vitest";
import { planejarPublicacao, publicarPost, tipoDoPost, type PostParaPublicar } from "@/lib/meta-publicador";

const base: PostParaPublicar = {
  id: "p1",
  format: "FOTO",
  caption: "Cozinha em laca.",
  mediaPaths: ["instagram/2026-12/00000000-0000-0000-0000-000000000001.jpg"],
  isThirdPartyTagged: false,
  architectApproved: true,
  approvedByLeo: true,
};
const ids = { ig: "IG", pagina: "PAG" };

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("publicador Meta (Instagram + Facebook)", () => {
  it("identifica foto, carrossel e reel", () => {
    expect(tipoDoPost(base)).toBe("FOTO");
    expect(tipoDoPost({ mediaPaths: [base.mediaPaths[0], base.mediaPaths[0]] })).toBe("CARROSSEL");
    expect(tipoDoPost({ mediaPaths: ["instagram/2026-12/x.mp4"] })).toBe("REEL");
  });

  it("foto única: publica no Instagram e repete na Página", () => {
    const passos = planejarPublicacao(base, ids);
    expect(passos.map((p) => `${p.plataforma} ${p.caminho}`)).toEqual([
      "INSTAGRAM /IG/media",
      "INSTAGRAM /IG/media_publish",
      "FACEBOOK /PAG",
      "FACEBOOK /PAG/photos",
    ]);
    expect(passos[0].campos.image_url).toContain("/api/midia/instagram/2026-12/");
    expect(passos[3].campos.message).toBe(base.caption);
  });

  it("carrossel: uma chamada por foto nas duas redes", () => {
    const passos = planejarPublicacao({ ...base, mediaPaths: [base.mediaPaths[0], base.mediaPaths[0], base.mediaPaths[0]] }, ids);
    expect(passos.filter((p) => p.campos.is_carousel_item === "true")).toHaveLength(3);
    expect(passos.filter((p) => p.campos.published === "false")).toHaveLength(3);
    expect(passos.some((p) => p.caminho === "/PAG/feed")).toBe(true);
  });

  it("reel: usa REELS no Instagram e video_reels no Facebook", () => {
    const passos = planejarPublicacao({ ...base, mediaPaths: ["instagram/2026-12/x.mp4"] }, ids);
    expect(passos[0].campos.media_type).toBe("REELS");
    expect(passos.filter((p) => p.caminho === "/PAG/video_reels")).toHaveLength(2);
  });

  it("sem a chave ligada, só simula e não chama a Meta", async () => {
    vi.stubEnv("ENABLE_META_LIVE_API", "false");
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const r = await publicarPost(base);
    expect(r.modo).toBe("SIMULACAO");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("mesmo ligado, bloqueia post sem aprovação do Léo", async () => {
    vi.stubEnv("ENABLE_META_LIVE_API", "true");
    await expect(publicarPost({ ...base, approvedByLeo: false })).rejects.toThrow(/aprovação explícita do Léo/);
  });

  it("nunca coloca o token nos passos mostrados no painel", async () => {
    vi.stubEnv("META_INSTAGRAM_ACCESS_TOKEN", "TOKEN-SECRETO");
    const r = await publicarPost(base, { simular: true });
    expect(JSON.stringify(r)).not.toContain("TOKEN-SECRETO");
  });
});

import { lerRoteiroSalvo, roteiroModelo, salvarRoteiro } from "@/lib/ai/roteiro-reels";

describe("roteirista de Reels", () => {
  it("cenas cabem no limite de 8 s do Flow e fecham com o orçamento grátis", () => {
    const r = roteiroModelo("", "AVATAR_VANESSA");
    expect(r.cenas.every((c) => c.duracaoSegundos <= 8)).toBe(true);
    expect(r.cenas.at(-1)?.fala).toMatch(/grátis/);
    expect(r.cenas[0].promptFlow).toMatch(/9:16/);
    expect(r.legenda).toMatch(/criado com IA/);
  });

  it("salva e lê o roteiro do banco sem perder nada", () => {
    const r = roteiroModelo("Closet em lâmina natural", "OBRA_SEM_PESSOA");
    expect(lerRoteiroSalvo(salvarRoteiro(r))).toEqual(r);
    expect(lerRoteiroSalvo("briefing comum")).toBeNull();
  });
});

import { jaSimulado, notaSimulacao } from "@/lib/agendador";

describe("agendador simulado", () => {
  it("marca a simulação por horário para não repetir na próxima rodada", () => {
    const quando = new Date("2026-12-23T22:00:00.000Z");
    const nota = notaSimulacao(quando, 4);
    expect(nota).toMatch(/19:00/);
    expect(jaSimulado(nota, quando)).toBe(true);
    expect(jaSimulado(nota, new Date("2026-12-25T22:00:00.000Z"))).toBe(false);
    expect(jaSimulado(null, quando)).toBe(false);
  });
});
