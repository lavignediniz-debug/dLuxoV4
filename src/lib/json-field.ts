import type { Prisma } from "@prisma/client";

/**
 * Lê um campo jsonb do banco (Supabase) já como objeto.
 * Aceita também texto JSON antigo (da época do SQLite), por segurança.
 */
export function readJson<T>(value: Prisma.JsonValue | null | undefined, fallback: T): T {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }
  return value as unknown as T;
}
