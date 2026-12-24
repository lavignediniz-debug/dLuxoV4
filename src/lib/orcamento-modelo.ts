/** O que o cliente escolhe no formulário. As medidas, os móveis e o acabamento vêm da planta. */
export interface ModeloProjeto {
  tipo: TipoAmbiente;
}

export const AMBIENTES = {
  COZINHA_GOURMET: { nome: "Cozinha", rotulo: "Cozinha ou espaço gourmet" },
  LIVING_SALA_HALL: { nome: "Sala", rotulo: "Sala, home theater ou hall" },
  SUITE_CLOSET: { nome: "Quarto", rotulo: "Quarto, suíte ou closet" },
  BANHEIRO_LAVABO: { nome: "Banheiro", rotulo: "Banheiro ou lavabo" },
  LAVANDERIA_SERVICO: { nome: "Lavanderia", rotulo: "Lavanderia ou área de serviço" },
} satisfies Record<string, { nome: string; rotulo: string }>;

export type TipoAmbiente = keyof typeof AMBIENTES;

/** Confere o preenchimento, na tela e no servidor, com a mesma mensagem. */
export function lerModelo(dados: {
  tipo?: unknown;
}): { ok: true; modelo: ModeloProjeto } | { ok: false; erro: string } {
  const tipo = String(dados.tipo ?? "");
  if (!Object.hasOwn(AMBIENTES, tipo)) return { ok: false, erro: "Escolha o ambiente." };
  return { ok: true, modelo: { tipo: tipo as TipoAmbiente } };
}
