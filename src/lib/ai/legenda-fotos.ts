import { Type } from "@google/genai";
import { GEMINI_MODEL, getGeminiClient } from "@/lib/ai/gemini-client";

export interface LegendaGerada {
  titulo: string;
  legenda: string;
  pilar: string;
  origem: "IA" | "MODELO";
}

const DIRETRIZ = `Você escreve as legendas do Instagram da dLuxo (@dluxomoveisplanejados), marcenaria sob medida em Salvador-BA.
Tom: sóbrio, próximo e elegante, como um ateliê. Português do Brasil. Nada de clichês ("unindo beleza e funcionalidade", "sonho realizado", "transformando ambientes").
Estrutura:
1) Primeira linha curta que prende (até 90 caracteres), sobre algo concreto que aparece na foto.
2) 2 a 4 frases sobre detalhes reais visíveis (material, acabamento, ferragem, iluminação, organização). Não invente marcas, medidas ou clientes que não foram informados.
3) Fecho sutil e encantador lembrando que dá para descobrir quanto custa o próprio planejado, grátis e sem falar com vendedor, pelo link da bio. Varie a frase.
4) Linha final com 3 a 5 hashtags locais e de nicho (ex.: #marcenariasalvador #moveisplanejadossalvador).
Sem emojis em excesso (no máximo 1).`;

export async function gerarLegendaDeFotos(
  fotos: Buffer[],
  contexto: string
): Promise<LegendaGerada> {
  const ai = getGeminiClient();
  if (ai) {
    try {
      const res = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: [
          {
            role: "user",
            parts: [
              { text: `${DIRETRIZ}\n\nContexto dado pelo Léo (pode estar vazio): "${contexto || ""}"\n${fotos.length ? `São ${fotos.length} foto(s) do mesmo post.` : "É um Reel em vídeo e você não vê as imagens: baseie a legenda só no contexto, sem inventar detalhes visuais."}` },
              ...fotos.slice(0, 6).map((f) => ({
                inlineData: { mimeType: "image/jpeg", data: f.toString("base64") },
              })),
            ],
          },
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              titulo: { type: Type.STRING, description: "Título interno curto do post (até 60 caracteres)" },
              legenda: { type: Type.STRING },
              pilar: {
                type: Type.STRING,
                enum: ["OBRAS_ENTREGUES", "DETALHE_TECNICO", "BASTIDORES", "INSPIRACAO"],
              },
            },
            required: ["titulo", "legenda", "pilar"],
          },
        },
      });
      if (res.text) {
        const p = JSON.parse(res.text) as { titulo: string; legenda: string; pilar: string };
        if (p.legenda?.trim()) {
          return { titulo: p.titulo.trim(), legenda: p.legenda.trim(), pilar: p.pilar, origem: "IA" };
        }
      }
    } catch (err) {
      console.error("[legenda-fotos] IA indisponível, usando modelo:", err);
    }
  }

  const assunto = contexto.trim() || "Mais um projeto entregue pela dLuxo";
  return {
    titulo: assunto.slice(0, 60),
    pilar: "OBRAS_ENTREGUES",
    origem: "MODELO",
    legenda: `${assunto}.\n\nCada peça foi desenhada e fabricada sob medida, com montagem feita pela nossa equipe.\n\nQuer saber quanto custaria o seu? Dá para descobrir em minutos, grátis e sem falar com vendedor, pelo link da bio.\n\n#marcenariasalvador #moveisplanejadossalvador #marcenariasobmedida`,
  };
}
