import type { ExtractedModuleInput, FinishCategory } from "@/lib/engineering-calculator";

/** Por que uma planta foi recusada, com a mensagem que o cliente lê. */
export const RECUSAS = {
  NAO_E_PLANTA: "O arquivo não é uma planta técnica. Imagem 3D, foto e rascunho à mão não servem para calcular.",
  SEM_COTAS: "A planta está sem as medidas escritas. Peça ao seu arquiteto a versão cotada.",
  SEM_DETALHAMENTO:
    "Faltou o detalhamento da marcenaria: as vistas dos móveis, com largura e altura escritas.",
  SEM_ACABAMENTO:
    "O projeto não diz o acabamento dos móveis. Peça ao seu arquiteto a versão com os materiais escritos, como “MDF branco” ou “MDF carvalho”.",
  LEITURA_INCOMPLETA:
    "O projeto tem móveis que não conseguimos medir, e o valor sairia menor que o real. Mande o projeto pelo WhatsApp que a gente calcula com você.",
  OUTRO_AMBIENTE: "Não encontramos na planta o ambiente que você escolheu. Confira o ambiente ou envie a página certa.",
  ILEGIVEL: "Não conseguimos ler as medidas. Envie o PDF original, sem ser foto da tela ou do papel.",
} as const;

export type MotivoRecusa = keyof typeof RECUSAS;

export type Unidade = "M" | "CM" | "MM";

/** Acabamento como o projeto escreve. Sem indicação, não se supõe nenhum. */
export const ACABAMENTOS_LIDOS = {
  MDF_BRANCO: "BASICO_TX",
  MDF_LISO: "UNICOLOR_PREMIUM",
  MDF_MADEIRADO: "MADEIRADO",
  LACA: "ESPECIAL_LAMINA_LACA",
  LAMINA_NATURAL: "LAMINA_NATURAL",
  NAO_INFORMADO: null,
} satisfies Record<string, FinishCategory | null>;

/** Móvel como a IA o encontrou: só o texto das cotas, nunca uma medida calculada por ela. */
export interface MovelLido
  extends Omit<ExtractedModuleInput, "widthM" | "heightM" | "depthM" | "sourceTag" | "acabamento"> {
  larguraCotas: string[];
  alturaCotas: string[];
  profundidadeCotas: string[];
  /** Pode mudar no mesmo projeto: planta em metros, detalhe em centímetros. */
  unidade: Unidade;
  acabamento: keyof typeof ACABAMENTOS_LIDOS;
  /** O material copiado do projeto, como "MDF Carvalho Hanover". Vazio se não houver. */
  material: string;
  /** Códigos das legendas do projeto que falam deste móvel. */
  legendas: string[];
}

/** Texto do projeto que aponta para um móvel sob medida. */
export interface Legenda {
  codigo: string;
  texto: string;
}

export type ModuloConferido = ExtractedModuleInput & { material: string };

export interface PlantaLida {
  situacao: "ACEITA" | MotivoRecusa;
  cotasLidas: string[];
  legendas: Legenda[];
  moveis: MovelLido[];
}

const EM_METROS: Record<Unidade, number> = { M: 1, CM: 0.01, MM: 0.001 };
const COTAS_MINIMAS = 3;
/** A prateleira de 15 mm é a peça mais fina que se mede. */
const MENOR_LADO = 0.015;
const ESCREVE_METALON = /metalon|serralheria|estrutura (met[aá]lica|(de|em) a[cç]o)/i;
/** Parte dos móveis que pode ficar fora da conta. Acima disso o preço enganaria. */
const MAXIMO_FORA = 0.25;

/** O número escrito numa cota, como "2.40" em "2,40 m". Null se não houver um só número. */
function numeroDaCota(texto: string): string | null {
  const numeros = texto.replace(/,/g, ".").match(/\d+(?:\.\d+)?|\.\d+/g);
  // Muito arquiteto escreve ".85" no lugar de "0.85".
  return numeros?.length === 1 ? numeros[0].replace(/^\./, "0.") : null;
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
  return soma >= MENOR_LADO && soma <= maximo ? Number(soma.toFixed(3)) : null;
}

/**
 * Confere a leitura da IA e calcula as medidas aqui, só com cotas escritas na
 * planta. Móvel sem largura ou altura cotada não entra na conta; se faltar na
 * maioria, a planta é recusada. O mesmo vale para o acabamento: sem ele escrito
 * em pelo menos metade dos móveis, não há orçamento. Se sobrar muito móvel fora
 * da conta, também não: um preço baixo demais é pior que nenhum.
 */
export function conferirPlanta(
  planta: PlantaLida
): { ok: true; modulos: ModuloConferido[]; semMedida: string[]; semMovel: string[] } | { ok: false; motivo: MotivoRecusa } {
  if (planta.situacao !== "ACEITA") return { ok: false, motivo: planta.situacao };

  const cotas = planta.cotasLidas.map(numeroDaCota).filter((n) => n !== null);
  if (cotas.length < COTAS_MINIMAS) return { ok: false, motivo: "SEM_COTAS" };
  const lidas = new Set(cotas);

  const modulos: ModuloConferido[] = [];
  const semMedida: string[] = [];
  const usadas = new Set<string>();
  for (const lido of planta.moveis) {
    const { larguraCotas, alturaCotas, profundidadeCotas, unidade, legendas, acabamento, ...movel } = lido;
    legendas.forEach((codigo) => usadas.add(codigo));
    const widthM = medir(larguraCotas, lidas, unidade, 14);
    const heightM = medir(alturaCotas, lidas, unidade, 6.5);
    if (widthM === null || heightM === null) {
      semMedida.push(movel.name);
      continue;
    }
    const depthM = medir(profundidadeCotas, lidas, unidade, 3);
    modulos.push({
      ...movel,
      // A IA já confundiu perfil de alumínio com metalon: só vale se estiver escrito.
      temMetalon:
        movel.temMetalon &&
        [movel.material, ...planta.legendas.filter((l) => legendas.includes(l.codigo)).map((l) => l.texto)].some(
          (texto) => ESCREVE_METALON.test(texto)
        ),
      acabamento: movel.material.trim() ? ACABAMENTOS_LIDOS[acabamento] : null,
      widthM,
      heightM,
      depthM,
      sourceTag: "PLANTA",
    });
  }
  if (modulos.length === 0 || semMedida.length > modulos.length) {
    return { ok: false, motivo: "SEM_DETALHAMENTO" };
  }
  if (modulos.filter((m) => m.acabamento).length * 2 < modulos.length) {
    return { ok: false, motivo: "SEM_ACABAMENTO" };
  }
  // Legenda que nenhum móvel usou: a IA leu o texto e esqueceu a peça.
  const semMovel = planta.legendas.filter((l) => !usadas.has(l.codigo)).map((l) => l.texto);
  const fora = semMedida.length + semMovel.length;
  if (fora > (modulos.length + fora) * MAXIMO_FORA) return { ok: false, motivo: "LEITURA_INCOMPLETA" };
  return { ok: true, modulos, semMedida, semMovel };
}
