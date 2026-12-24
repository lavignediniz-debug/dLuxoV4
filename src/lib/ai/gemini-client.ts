import { GoogleGenAI } from "@google/genai";

/**
 * Cliente Gemini único do site.
 *
 * - Produção (Firebase App Hosting): usa o Vertex AI do projeto Google Cloud da dLuxo,
 *   autenticando pela conta de serviço do próprio site. Não existe chave para guardar.
 *   Ligado por GOOGLE_GENAI_USE_VERTEXAI=true + GOOGLE_CLOUD_PROJECT (+ GOOGLE_CLOUD_LOCATION).
 * - Desenvolvimento local: usa GEMINI_API_KEY, se existir.
 * - Sem nenhum dos dois: devolve null e cada agente segue com a lógica local (fallback).
 */
export const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash";

/** Leitura das plantas no orçamento grátis: modelo econômico, porque o volume é alto. */
export const GEMINI_MODEL_ORCAMENTO =
  process.env.GEMINI_MODEL_ORCAMENTO?.trim() || "gemini-3.5-flash-lite";

export function getGeminiClient(): GoogleGenAI | null {
  const useVertex = process.env.GOOGLE_GENAI_USE_VERTEXAI?.trim().toLowerCase() === "true";
  const project = process.env.GOOGLE_CLOUD_PROJECT?.trim();
  if (useVertex && project) {
    const location = process.env.GOOGLE_CLOUD_LOCATION?.trim() || "global";
    return new GoogleGenAI({ vertexai: true, project, location });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (apiKey && apiKey !== "PENDENTE") {
    return new GoogleGenAI({ apiKey });
  }

  return null;
}
