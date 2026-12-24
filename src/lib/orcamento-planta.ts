import type { ExtractedModuleInput } from "@/lib/engineering-calculator";

/** Por que uma planta foi recusada, com a mensagem que o cliente lê. */
export const RECUSAS = {
  NAO_E_PLANTA: "O arquivo não é uma planta técnica. Imagem 3D, foto e rascunho à mão não servem para calcular.",
  SEM_COTAS: "A planta está sem as medidas escritas. Peça ao seu arquiteto a versão cotada.",
  SEM_DETALHAMENTO:
    "Faltou o detalhamento da marcenaria: as vistas dos móveis, com largura e altura escritas.",
  OUTRO_AMBIENTE: "Não encontramos na planta o ambiente que você escolheu. Confira o ambiente ou envie a página certa.",
  ILEGIVEL: "Não conseguimos ler as medidas. Envie o PDF original, sem ser foto da tela ou do papel.",
} as const;

export type MotivoRecusa = keyof typeof RECUSAS;

export type Unidade = "M" | "CM" | "MM";

/** Móvel como a IA o encontrou: só o texto das cotas, nunca uma medida calculada por ela. */
export interface MovelLido
  extends Omit<ExtractedModuleInput, "widthM" | "heightM" | "depthM" | "sourceTag"> {
  larguraCotas: string[];
  alturaCotas: string[];
  profundidadeCotas: string[];
  /** Pode mudar no mesmo projeto: planta em metros, detalhe em centímetros. */
  unidade: Unidade;
}

export interface PlantaLida {
  situacao: "ACEITA" | MotivoRecusa;
  cotasLidas: string[];
  moveis: MovelLido[];
}

const EM_METROS: Record<Unidade, number> = { M: 1, CM: 0.01, MM: 0.001 };
const COTAS_MINIMAS = 3;

/** O número escrito numa cota, como "2.40" em "2,40 m". Null se não houver um só número. */
function numeroDaCota(texto: string): string | null {
  const numeros = texto.replace(/,/g, ".").match(/\d+(?:\.\d+)?/g);
  return numeros?.length === 1 ? numeros[0] : null;
}

function emMetros(numero: string, unidade: Unidade): number {
  // Em milímetros, "1.200" é mil e duzentos.
  const n = unidade === "MM" ? numero.replace(/\.(?=\d{3}$)/, "") : numero;
  return Number(n) * EM_METROS[unidade];
}

/** Soma as cotas de um lado do móvel. Devolve null se alguma não estiver escrita na planta. */
function medir(cotas: string[], lidas: Set<string>, unidade: Unidade, maximo: number): number | null {
  const numeros = cotas.map(numeroDaCota);
  if (numeros.length === 0 || !numeros.every((n) => n !== null && lidas.has(n))) return null;
  const soma = numeros.reduce((total, n) => total + emMetros(n as string, unidade), 0);
  return soma >= 0.1 && soma <= maximo ? Number(soma.toFixed(3)) : null;
}

/**
 * Confere a leitura da IA e calcula as medidas aqui, só com cotas escritas na
 * planta. Móvel sem largura ou altura cotada não entra na conta; se faltar na
 * maioria, a planta é recusada.
 */
export function conferirPlanta(
  planta: PlantaLida
): { ok: true; modulos: ExtractedModuleInput[]; semMedida: string[] } | { ok: false; motivo: MotivoRecusa } {
  if (planta.situacao !== "ACEITA") return { ok: false, motivo: planta.situacao };

  const cotas = planta.cotasLidas.map(numeroDaCota).filter((n) => n !== null);
  if (cotas.length < COTAS_MINIMAS) return { ok: false, motivo: "SEM_COTAS" };
  const lidas = new Set(cotas);

  const modulos: ExtractedModuleInput[] = [];
  const semMedida: string[] = [];
  for (const { larguraCotas, alturaCotas, profundidadeCotas, unidade, ...movel } of planta.moveis) {
    const widthM = medir(larguraCotas, lidas, unidade, 14);
    const heightM = medir(alturaCotas, lidas, unidade, 6.5);
    if (widthM === null || heightM === null) {
      semMedida.push(movel.name);
      continue;
    }
    const depthM = medir(profundidadeCotas, lidas, unidade, 3);
    modulos.push({ ...movel, widthM, heightM, depthM, sourceTag: "PLANTA" });
  }
  if (modulos.length === 0 || semMedida.length > modulos.length) {
    return { ok: false, motivo: "SEM_DETALHAMENTO" };
  }
  return { ok: true, modulos, semMedida };
}
