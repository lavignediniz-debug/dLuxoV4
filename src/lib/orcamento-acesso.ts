import { createHmac, timingSafeEqual } from "crypto";

/**
 * Identidade no orçamento grátis. Quem informa os dados recebe um cookie
 * assinado; é ele, e não o que o navegador envia, que diz de quem é o pedido.
 */
export const COOKIE_PEDIDO = "dluxo_orcamento";
export const COOKIE_RESULTADO = "dluxo_orcamento_feito";

const HORA = 60 * 60;
export const VALIDADE_PEDIDO = 24 * HORA;
export const VALIDADE_RESULTADO = 180 * 24 * HORA;

function segredo(): string {
  const valor = process.env.ADMIN_SESSION_SECRET?.trim();
  if (valor) return valor;
  if (process.env.NODE_ENV === "production" && process.env.FIREBASE_CONFIG) {
    throw new Error("ADMIN_SESSION_SECRET não configurado.");
  }
  return "somente-desenvolvimento";
}

const hmac = (uso: string, texto: string) =>
  createHmac("sha256", segredo()).update(`${uso}:${texto}`).digest("base64url");

/** Código curto, em letras e números, que só o site sabe gerar para aquele id. */
export const codigoAssinado = (uso: string, id: string) =>
  createHmac("sha256", segredo()).update(`${uso}:${id}`).digest("hex").slice(0, 8).toUpperCase();

/** Valor de cookie assinado, com prazo: `id.vencimento.assinatura`. */
export function assinar(uso: string, id: string, validadeSegundos: number, agora = Date.now()): string {
  const corpo = `${id}.${Math.floor(agora / 1000) + validadeSegundos}`;
  return `${corpo}.${hmac(uso, corpo)}`;
}

export function conferir(uso: string, valor: string | undefined, agora = Date.now()): string | null {
  const partes = valor?.split(".") ?? [];
  if (partes.length !== 3) return null;
  const [id, vence, assinatura] = partes;
  const esperada = Buffer.from(hmac(uso, `${id}.${vence}`));
  const recebida = Buffer.from(assinatura);
  if (esperada.length !== recebida.length || !timingSafeEqual(esperada, recebida)) return null;
  return Number(vence) * 1000 > agora ? id : null;
}

export function lerCookie(req: Request, nome: string): string | undefined {
  for (const parte of (req.headers.get("cookie") ?? "").split(";")) {
    const [chave, ...valor] = parte.trim().split("=");
    if (chave === nome) return decodeURIComponent(valor.join("="));
  }
  return undefined;
}

export const opcoesCookie = (maxAge: number) => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge,
});

/** DDD + número, sem o 55 e já com o nono dígito, para a mesma pessoa ter um só registro. */
export function normalizarTelefone(texto: string): string | null {
  let n = texto.replace(/\D/g, "").replace(/^0+/, "");
  if (n.length >= 12 && n.startsWith("55")) n = n.slice(2);
  if (n.length === 10 && /[6-9]/.test(n[2])) n = `${n.slice(0, 2)}9${n.slice(2)}`;
  return /^[1-9]{2}(9\d{8}|[2-5]\d{7})$/.test(n) ? n : null;
}

/** Formas em que o mesmo número pode ter sido salvo antes da normalização. */
export function variacoesTelefone(n: string): string[] {
  const semNono = n.length === 11 ? [`${n.slice(0, 2)}${n.slice(3)}`] : [];
  return [n, ...semNono].flatMap((t) => [t, `55${t}`]);
}

/**
 * Identificador anônimo da internet do visitante. O cabeçalho só é confiável no
 * Firebase App Hosting, que o escreve; fora dele não há limite por internet.
 */
export function chaveInternet(req: Request): string | null {
  const ip = process.env.FIREBASE_CONFIG ? req.headers.get("x-fah-client-ip")?.trim() : null;
  if (!ip) return null;
  // No IPv6 cada casa recebe um bloco inteiro; o começo do endereço identifica a casa.
  const rede = ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip;
  return hmac("internet", rede).slice(0, 24);
}
