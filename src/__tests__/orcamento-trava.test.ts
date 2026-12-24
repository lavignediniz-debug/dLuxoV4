import { afterEach, describe, expect, it, vi } from "vitest";
import { POST as checkAccess } from "@/app/api/insight/check-access/route";
import { POST as analyze } from "@/app/api/insight/analyze/route";
import { assinar, conferir, normalizarTelefone, variacoesTelefone } from "@/lib/orcamento-acesso";
import { lerModelo, modulosDoModelo } from "@/lib/orcamento-modelo";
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

const projeto = {
  tipo: "COZINHA_GOURMET",
  parede: "3,80",
  altura: "2,60",
  segundaParede: "",
  moveis: ["inferior", "aereo"],
  acabamento: "MADEIRADO",
};
const pedido = {
  obraCep: "41820420",
  constructionStage: "PRE_PINTURA",
  projeto,
  files: [{ fileName: "3d.jpg", mimeType: "image/jpeg", base64Data: "AAAA" }],
};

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

  it("segura o limite mesmo com pedidos simultâneos", async () => {
    const chave = crypto.randomUUID();
    const r = await Promise.all(Array.from({ length: 8 }, () => reservarUso({ LEITURA_PESSOA: chave })));
    expect(r.filter(Boolean).length).toBeLessThanOrEqual(2);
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

describe("Modelo padrão do projeto", () => {
  it("aceita vírgula e calcula os móveis pelas medidas informadas", () => {
    const r = lerModelo({ ...projeto, segundaParede: "2,20" });
    if (!r.ok) throw new Error(r.erro);
    const modulos = modulosDoModelo(r.modelo);
    expect(modulos.map((m) => m.name)).toEqual(["Armário de baixo, sob a bancada", "Armário de cima"]);
    expect(modulos[0].widthM).toBeCloseTo((3.8 + 2.2) * 0.85, 2);
  });

  it.each([
    ["parede", ""],
    ["parede", "380"],
    ["altura", "abc"],
    ["segundaParede", "abc"],
    ["moveis", []],
    ["moveis", ["guarda-roupa"]],
    ["acabamento", ""],
    ["tipo", "constructor"],
  ])("recusa %s = %j", (chave, valor) => {
    expect(lerModelo({ ...projeto, [chave]: valor }).ok).toBe(false);
  });
});
