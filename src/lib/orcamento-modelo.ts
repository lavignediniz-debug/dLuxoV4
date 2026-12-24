import type { ExtractedModuleInput, FinishCategory, ModuleTypology } from "@/lib/engineering-calculator";

/**
 * Modelo padrão do orçamento grátis: um ambiente, com medidas, móveis e
 * acabamento. Com isso o cálculo já fecha sozinho; a IA só refina pela planta.
 */
export interface ModeloProjeto {
  tipo: TipoAmbiente;
  parede: number;
  segundaParede: number | null;
  altura: number;
  moveis: string[];
  acabamento: FinishCategory;
}

interface Movel {
  id: string;
  nome: string;
  modulo: (m: ModeloProjeto) => Partial<ExtractedModuleInput> &
    Pick<ExtractedModuleInput, "typology" | "widthM" | "heightM" | "depthM">;
}

const movel = (
  id: string,
  nome: string,
  typology: ModuleTypology,
  medidas: (m: ModeloProjeto) => [largura: number, altura: number, profundidade: number],
  extra: Partial<ExtractedModuleInput> = {}
): Movel => ({
  id,
  nome,
  modulo: (m) => {
    const [widthM, heightM, depthM] = medidas(m);
    return { typology, widthM, heightM, depthM, ...extra };
  },
});

/** Largura total de um móvel que acompanha as paredes informadas. */
const corrido = (m: ModeloProjeto) => m.parede + (m.segundaParede ?? 0);
const ateOTeto = (m: ModeloProjeto) => Math.min(m.altura, 2.7);

export const AMBIENTES = {
  COZINHA_GOURMET: {
    nome: "Cozinha",
    rotulo: "Cozinha ou espaço gourmet",
    moveis: [
      movel("inferior", "Armário de baixo, sob a bancada", "GAVETEIRO_DENSO", (m) => [corrido(m) * 0.85, 0.88, 0.62], { doorsCount: 3, drawersCount: 4, isWetZone: true }),
      movel("aereo", "Armário de cima", "AEREO", (m) => [corrido(m) * 0.85, 0.78, 0.36], { doorsCount: 4, isWetZone: true }),
      movel("torre", "Torre de forno e micro-ondas", "TORRE_QUENTE", (m) => [0.72, ateOTeto(m), 0.62], { doorsCount: 2, drawersCount: 2 }),
      movel("ilha", "Ilha ou península", "BALCAO_BAIXO", () => [2, 0.9, 0.9], { doorsCount: 4 }),
      movel("despensa", "Despensa ou armário alto", "GUARDA_ROUPA", (m) => [0.9, ateOTeto(m), 0.6], { doorsCount: 2 }),
    ],
  },
  LIVING_SALA_HALL: {
    nome: "Sala",
    rotulo: "Sala, home theater ou hall",
    moveis: [
      movel("painel", "Painel de TV ou de parede", "PAINEL_RIPADO_USINADO", (m) => [m.parede, m.altura, 0.06]),
      movel("rack", "Rack ou buffet", "BALCAO_BAIXO", (m) => [m.parede * 0.75, 0.52, 0.46], { doorsCount: 4, drawersCount: 2 }),
      movel("estante", "Estante ou nichos", "CLOSET_ABERTO", (m) => [1.6, ateOTeto(m), 0.35]),
      movel("cristaleira", "Bar, adega ou cristaleira", "CRISTALEIRA_VIDRO", (m) => [0.9, Math.min(m.altura, 2.2), 0.4], { doorsCount: 2 }),
      movel("porta", "Porta escondida no painel", "PORTA_MIMETIZADA", (m) => [0.88, ateOTeto(m), 0.04], { doorsCount: 1 }),
      movel("forro", "Forro de madeira", "FORRO_MADEIRA", (m) => [m.parede, m.segundaParede ?? 3, 0.06]),
    ],
  },
  SUITE_CLOSET: {
    nome: "Quarto",
    rotulo: "Quarto, suíte ou closet",
    moveis: [
      movel("guarda-roupa", "Guarda-roupa", "GUARDA_ROUPA", (m) => [m.parede, ateOTeto(m), 0.6], { doorsCount: 4, drawersCount: 6 }),
      movel("closet", "Closet aberto", "CLOSET_ABERTO", (m) => [m.segundaParede ?? m.parede, ateOTeto(m), 0.5], { drawersCount: 6 }),
      movel("cabeceira", "Cabeceira ou painel", "PAINEL_LISO", () => [2.8, 1.35, 0.05]),
      movel("bancada", "Escrivaninha ou penteadeira", "BALCAO_BAIXO", () => [1.65, 0.78, 0.45], { drawersCount: 2 }),
      movel("criados", "Criados ou cômoda", "GAVETEIRO_DENSO", () => [1.2, 0.6, 0.45], { drawersCount: 4 }),
      movel("painel-tv", "Painel de TV", "PAINEL_LISO", (m) => [2, ateOTeto(m), 0.05]),
    ],
  },
  BANHEIRO_LAVABO: {
    nome: "Banheiro",
    rotulo: "Banheiro ou lavabo",
    moveis: [
      movel("gabinete", "Gabinete da pia", "GAVETEIRO_DENSO", (m) => [m.parede * 0.8, 0.5, 0.5], { doorsCount: 2, drawersCount: 2, isWetZone: true }),
      movel("espelheira", "Armário com espelho", "AEREO", (m) => [m.parede * 0.8, 0.7, 0.15], { doorsCount: 2, isWetZone: true }),
      movel("armario", "Armário alto", "GUARDA_ROUPA", (m) => [0.5, ateOTeto(m), 0.4], { doorsCount: 2, isWetZone: true }),
      movel("painel", "Painel ripado", "PAINEL_RIPADO_USINADO", (m) => [m.parede, m.altura, 0.06], { isWetZone: true }),
    ],
  },
  LAVANDERIA_SERVICO: {
    nome: "Lavanderia",
    rotulo: "Lavanderia ou área de serviço",
    moveis: [
      movel("inferior", "Armário de baixo", "BALCAO_BAIXO", (m) => [corrido(m) * 0.7, 0.85, 0.55], { doorsCount: 3, isWetZone: true }),
      movel("aereo", "Armário de cima", "AEREO", (m) => [corrido(m) * 0.85, 0.7, 0.36], { doorsCount: 4, isWetZone: true }),
      movel("armario", "Armário alto para vassouras", "GUARDA_ROUPA", (m) => [0.6, ateOTeto(m), 0.55], { doorsCount: 2, isWetZone: true }),
    ],
  },
} satisfies Record<string, { nome: string; rotulo: string; moveis: Movel[] }>;

export type TipoAmbiente = keyof typeof AMBIENTES;

export const ACABAMENTOS: Array<[FinishCategory, string]> = [
  ["BASICO_TX", "Branco"],
  ["UNICOLOR_PREMIUM", "Cor lisa"],
  ["MADEIRADO", "Madeirado"],
  ["ESPECIAL_LAMINA_LACA", "Laca ou lâmina natural"],
];

/** Aceita "3,80" e "3.80". */
export function lerMedida(valor: unknown): number | null {
  const n = Number(String(valor ?? "").trim().replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : null;
}

const entre = (n: number | null, min: number, max: number): n is number => n !== null && n >= min && n <= max;

type Preenchimento = { [K in keyof ModeloProjeto]?: unknown };

/** Confere o preenchimento, na tela e no servidor, com a mesma mensagem. */
export function lerModelo(
  dados: Preenchimento
): { ok: true; modelo: ModeloProjeto } | { ok: false; erro: string } {
  const tipo = String(dados.tipo ?? "");
  if (!Object.hasOwn(AMBIENTES, tipo)) return { ok: false, erro: "Escolha o ambiente." };
  const ambiente = AMBIENTES[tipo as TipoAmbiente];

  const parede = lerMedida(dados.parede);
  if (!entre(parede, 0.5, 15)) {
    return { ok: false, erro: "Informe a parede principal em metros, como 3,80." };
  }
  const altura = lerMedida(dados.altura);
  if (!entre(altura, 2, 6)) {
    return { ok: false, erro: "Informe a altura até o teto em metros, como 2,60." };
  }
  const segundaParede = String(dados.segundaParede ?? "").trim() ? lerMedida(dados.segundaParede) : null;
  if (segundaParede !== null ? !entre(segundaParede, 0.5, 15) : String(dados.segundaParede ?? "").trim() !== "") {
    return { ok: false, erro: "Confira a segunda parede: use metros, como 2,40, ou deixe em branco." };
  }

  const pedidos = Array.isArray(dados.moveis) ? dados.moveis : [];
  const moveis = ambiente.moveis.filter((m) => pedidos.includes(m.id)).map((m) => m.id);
  if (moveis.length === 0) return { ok: false, erro: "Marque pelo menos um móvel." };

  const acabamento = ACABAMENTOS.find(([id]) => id === dados.acabamento)?.[0];
  if (!acabamento) return { ok: false, erro: "Escolha o acabamento." };

  return {
    ok: true,
    modelo: { tipo: tipo as TipoAmbiente, parede, segundaParede, altura, moveis, acabamento },
  };
}

export function moveisDoModelo(modelo: ModeloProjeto): Movel[] {
  return AMBIENTES[modelo.tipo].moveis.filter((m) => modelo.moveis.includes(m.id));
}

/** Módulos calculados só com o que o cliente preencheu, sem IA. */
export function modulosDoModelo(modelo: ModeloProjeto): ExtractedModuleInput[] {
  return moveisDoModelo(modelo).map((m) => {
    const modulo = m.modulo(modelo);
    return {
      doorsCount: 0,
      drawersCount: 0,
      slidingDoorsCount: 0,
      isWetZone: false,
      hasCurveCnc: false,
      hasMiter45: false,
      ledMeters: 0,
      ...modulo,
      name: m.nome,
      sourceTag: "PARAMETRIZADO",
      widthM: Number(modulo.widthM.toFixed(2)),
      heightM: Number(modulo.heightM.toFixed(2)),
    };
  });
}
