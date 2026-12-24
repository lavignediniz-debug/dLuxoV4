import type { FinishCategory } from "@/lib/engineering-calculator";

/** O que o cliente escolhe no formulário. As medidas e os móveis vêm da planta. */
export interface ModeloProjeto {
  tipo: TipoAmbiente;
  acabamento: FinishCategory;
}

export const AMBIENTES = {
  COZINHA_GOURMET: { nome: "Cozinha", rotulo: "Cozinha ou espaço gourmet" },
  LIVING_SALA_HALL: { nome: "Sala", rotulo: "Sala, home theater ou hall" },
  SUITE_CLOSET: { nome: "Quarto", rotulo: "Quarto, suíte ou closet" },
  BANHEIRO_LAVABO: { nome: "Banheiro", rotulo: "Banheiro ou lavabo" },
  LAVANDERIA_SERVICO: { nome: "Lavanderia", rotulo: "Lavanderia ou área de serviço" },
} satisfies Record<string, { nome: string; rotulo: string }>;

export type TipoAmbiente = keyof typeof AMBIENTES;

export const ACABAMENTOS: Array<[FinishCategory, string]> = [
  ["BASICO_TX", "Branco"],
  ["UNICOLOR_PREMIUM", "Cor lisa"],
  ["MADEIRADO", "Madeirado"],
  ["ESPECIAL_LAMINA_LACA", "Laca ou lâmina natural"],
];

/** Confere o preenchimento, na tela e no servidor, com a mesma mensagem. */
export function lerModelo(dados: {
  tipo?: unknown;
  acabamento?: unknown;
}): { ok: true; modelo: ModeloProjeto } | { ok: false; erro: string } {
  const tipo = String(dados.tipo ?? "");
  if (!Object.hasOwn(AMBIENTES, tipo)) return { ok: false, erro: "Escolha o ambiente." };
  const acabamento = ACABAMENTOS.find(([id]) => id === dados.acabamento)?.[0];
  if (!acabamento) return { ok: false, erro: "Escolha o acabamento." };
  return { ok: true, modelo: { tipo: tipo as TipoAmbiente, acabamento } };
}
