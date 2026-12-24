import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { plantaAceita } from "./planta-exemplo";

const generateContent = vi.hoisted(() => vi.fn());
vi.mock("@/lib/ai/gemini-client", () => ({
  GEMINI_MODEL_ORCAMENTO: "modelo-teste",
  getGeminiClient: () => ({ models: { generateContent } }),
}));

import { POST as checkAccess } from "@/app/api/insight/check-access/route";
import { POST as analyze } from "@/app/api/insight/analyze/route";
import { GET as situacaoWhatsApp } from "@/app/api/insight/whatsapp/route";
import { POST as avisoDoJunior } from "@/app/api/webhooks/whatsapp-confirmacao/route";
import { assinar, conferir, normalizarTelefone, variacoesTelefone } from "@/lib/orcamento-acesso";
import { lerModelo } from "@/lib/orcamento-modelo";
import { reservarUso } from "@/lib/orcamento-uso";

const novoTelefone = () => `719${String(Math.floor(Math.random() * 1e8)).padStart(8, "0")}`;
const novoEmail = () => `trava.${crypto.randomUUID()}@exemplo.com`;

const chamar = (rota: (req: Request) => Promise<Response>, corpo: unknown, cookie = "") =>
  rota(
    new Request("http://localhost/api", { method: "POST", headers: { cookie }, body: JSON.stringify(corpo) })
  );

const entrar = (whatsappPhone: string, email: string, cookie = "") =>
  chamar(
    checkAccess,
    { action: "REGISTER_ACCESS", cep: "41820-420", name: "Cliente Teste", email, whatsappPhone },
    cookie
  );

const cookieDe = (res: Response) =>
  res.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");

const projeto = { tipo: "COZINHA_GOURMET", acabamento: "MADEIRADO" };
const pedido = {
  obraCep: "41820420",
  constructionStage: "PRE_PINTURA",
  projeto,
  files: [{ fileName: "planta.jpg", mimeType: "image/jpeg", base64Data: "AAAA" }],
};

const responder = (planta: unknown) => generateContent.mockResolvedValue({ text: JSON.stringify(planta) });

beforeEach(() => {
  generateContent.mockReset();
  responder(plantaAceita);
});
afterEach(() => vi.unstubAllEnvs());

describe("Trava do orçamento grátis", () => {
  it("trata o mesmo WhatsApp escrito de várias formas como um só", () => {
    for (const t of ["(71) 99232-9578", "+55 71 99232-9578", "071992329578", "7192329578"]) {
      expect(normalizarTelefone(t)).toBe("71992329578");
    }
    expect(normalizarTelefone("7133334444")).toBe("7133334444");
    expect(normalizarTelefone("123")).toBeNull();
    expect(variacoesTelefone("71992329578")).toContain("7192329578");
  });

  it("recusa cookie alterado, vencido ou feito para outro uso", () => {
    const valor = assinar("pedido", "cliente1", 60);
    expect(conferir("pedido", valor)).toBe("cliente1");
    expect(conferir("resultado", valor)).toBeNull();
    expect(conferir("pedido", valor.replace("cliente1", "cliente2"))).toBeNull();
    expect(conferir("pedido", valor, Date.now() + 61_000)).toBeNull();
  });

  it("não orça sem passar pelo passo 1, mesmo mandando o id de alguém", async () => {
    const res = await chamar(analyze, { ...pedido, userId: "qualquer" });
    expect(res.status).toBe(401);
  });

  it("libera um orçamento por mês e só mostra o resultado a quem o fez", async () => {
    const [telefone, email] = [novoTelefone(), novoEmail()];
    const entrada = await entrar(telefone, email);
    expect((await entrada.json()).quota.allowed).toBe(true);

    const feito = await chamar(analyze, pedido, cookieDe(entrada));
    const { ok, sessionId } = await feito.json();
    expect(ok).toBe(true);

    // Mesmo pedido de novo, com o cookie antigo.
    expect((await chamar(analyze, pedido, cookieDe(entrada))).status).toBe(429);

    // Outra pessoa digita o telefone, ou o e-mail, do cliente.
    for (const [t, e] of [[`55${telefone}`, novoEmail()], [novoTelefone(), email]]) {
      const intruso = await entrar(t, e);
      const dados = await intruso.json();
      expect(dados.quota.allowed).toBe(false);
      expect(dados.lastSessionId).toBeNull();
      expect(JSON.stringify(dados)).not.toContain(sessionId);
      expect(intruso.headers.getSetCookie()).toEqual([]);
    }

    // O próprio cliente, no mesmo aparelho.
    const volta = await (await entrar(telefone, email, cookieDe(feito))).json();
    expect(volta.lastSessionId).toBe(sessionId);
  });

  it("planta recusada explica o motivo, não gasta o mês e para na terceira leitura", async () => {
    const cookie = cookieDe(await entrar(novoTelefone(), novoEmail()));
    responder({ ...plantaAceita, situacao: "SEM_COTAS", cotasLidas: [], moveis: [] });
    for (let i = 0; i < 2; i++) {
      const res = await chamar(analyze, pedido, cookie);
      expect(res.status).toBe(422);
      expect((await res.json()).error).toContain("sem as medidas escritas");
    }
    responder(plantaAceita);
    expect((await (await chamar(analyze, pedido, cookie)).json()).ok).toBe(true);
  });

  it("barra a quarta leitura sem chamar a IA", async () => {
    const cookie = cookieDe(await entrar(novoTelefone(), novoEmail()));
    responder({ ...plantaAceita, situacao: "NAO_E_PLANTA" });
    for (let i = 0; i < 3; i++) await chamar(analyze, pedido, cookie);
    expect((await chamar(analyze, pedido, cookie)).status).toBe(429);
    expect(generateContent).toHaveBeenCalledTimes(3);
  });

  it("IA fora do ar não inventa preço nem gasta leitura", async () => {
    const cookie = cookieDe(await entrar(novoTelefone(), novoEmail()));
    generateContent.mockRejectedValue(new Error("fora do ar"));
    for (let i = 0; i < 4; i++) expect((await chamar(analyze, pedido, cookie)).status).toBe(503);
    responder(plantaAceita);
    expect((await chamar(analyze, pedido, cookie)).status).toBe(200);
  });

  it("com a confirmação ligada, só orça depois do código vir do WhatsApp do cadastro", async () => {
    vi.stubEnv("CONFIRMAR_WHATSAPP", "true");
    vi.stubEnv("WHATSAPP_WEBHOOK_SECRET", "segredo-do-junior");
    const telefone = novoTelefone();
    const cookie = cookieDe(await entrar(telefone, novoEmail()));
    const situacao = async () =>
      (await situacaoWhatsApp(new Request("http://localhost/api", { headers: { cookie } }))).json();
    const avisar = (numero: string, codigo: string, segredo = "segredo-do-junior") =>
      avisoDoJunior(
        new Request("http://localhost/api", {
          method: "POST",
          headers: { "x-webhook-secret": segredo },
          body: JSON.stringify({ telefone: numero, codigo }),
        })
      );

    const { confirmado, codigo } = await situacao();
    expect(confirmado).toBe(false);
    expect(codigo).toMatch(/^DLX-[0-9A-F]{8}$/);
    expect((await chamar(analyze, pedido, cookie)).status).toBe(403);
    expect(generateContent).not.toHaveBeenCalled();

    expect((await avisar(`55${telefone}`, codigo, "errado")).status).toBe(401);
    await avisar(`55${novoTelefone()}`, codigo);
    await avisar(`55${telefone}`, "DLX-00000000");
    expect((await situacao()).confirmado).toBe(false);

    // O WhatsApp às vezes entrega o número sem o nono dígito.
    await avisar(`55${telefone.slice(0, 2)}${telefone.slice(3)}`, codigo.toLowerCase());
    expect((await situacao()).confirmado).toBe(true);
    expect((await chamar(analyze, pedido, cookie)).status).toBe(200);
  });

  it("segura o limite mesmo com pedidos simultâneos", async () => {
    const chave = crypto.randomUUID();
    const r = await Promise.all(Array.from({ length: 8 }, () => reservarUso({ LEITURA_PESSOA: chave })));
    expect(r.filter((x) => x.ok).length).toBeLessThanOrEqual(3);
  });

  it("limita cadastros por internet só com o cabeçalho confiável", async () => {
    vi.stubEnv("FIREBASE_CONFIG", "{}");
    vi.stubEnv("ADMIN_SESSION_SECRET", "segredo-de-teste");
    const ip = `203.0.113.${Math.floor(Math.random() * 250)}-${crypto.randomUUID()}`;
    const tentar = () =>
      checkAccess(
        new Request("http://localhost/api", {
          method: "POST",
          headers: { "x-fah-client-ip": ip },
          body: JSON.stringify({
            action: "REGISTER_ACCESS",
            cep: "41820-420",
            name: "Cliente Teste",
            email: novoEmail(),
            whatsappPhone: novoTelefone(),
          }),
        })
      );
    for (let i = 0; i < 20; i++) expect((await tentar()).status).toBe(200);
    expect((await tentar()).status).toBe(429);
  });
});

describe("Formulário do orçamento", () => {
  it.each([
    ["acabamento", ""],
    ["tipo", ""],
    ["tipo", "constructor"],
  ])("recusa %s = %j", (chave, valor) => {
    expect(lerModelo(projeto).ok).toBe(true);
    expect(lerModelo({ ...projeto, [chave]: valor }).ok).toBe(false);
  });
});
