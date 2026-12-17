/**
 * Autenticação simples do painel /admin.
 *
 * Funciona no Edge (middleware) e no Node (rotas), porque usa só Web Crypto.
 * O cookie guarda um hash derivado de ADMIN_PASSCODE + ADMIN_SESSION_SECRET,
 * nunca a senha em si. Trocar qualquer um dos dois invalida todas as sessões.
 */

export const ADMIN_COOKIE = "dluxo_admin";
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 12; // 12 horas

function getPasscode(): string | null {
  const value = process.env.ADMIN_PASSCODE?.trim();
  return value ? value : null;
}

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/** Token esperado no cookie, ou null se o admin não estiver configurado. */
export async function expectedAdminToken(): Promise<string | null> {
  const passcode = getPasscode();
  if (!passcode) return null;
  const secret = process.env.ADMIN_SESSION_SECRET?.trim() || passcode;
  return sha256Hex(`dluxo-admin:v1:${passcode}:${secret}`);
}

export async function isValidAdminToken(token: string | undefined | null): Promise<boolean> {
  if (!token) return false;
  const expected = await expectedAdminToken();
  if (!expected) return false;
  return safeEqual(token, expected);
}

export async function checkPasscode(candidate: string): Promise<boolean> {
  const passcode = getPasscode();
  if (!passcode) return false;
  const [a, b] = await Promise.all([sha256Hex(candidate), sha256Hex(passcode)]);
  return safeEqual(a, b);
}
