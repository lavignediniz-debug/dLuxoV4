import { prisma } from "@/lib/prisma";

const DIA_MS = 24 * 60 * 60 * 1000;

/**
 * Tetos do orçamento grátis. O de LEITURA_SITE é o que garante a conta: passou
 * dele, ninguém lê planta até liberar, e o cliente é levado ao WhatsApp.
 */
const TETOS = {
  // Redes de celular dividem o mesmo IP entre muita gente, por isso a folga.
  CADASTRO_INTERNET: { limite: 20, janela: DIA_MS },
  // Uma planta recusada gasta leitura, mas não o orçamento do mês: dá para corrigir e tentar de novo.
  LEITURA_PESSOA: { limite: 3, janela: 30 * DIA_MS },
  LEITURA_INTERNET: { limite: 10, janela: DIA_MS },
  LEITURA_SITE: { limite: 1000, janela: 30 * DIA_MS },
} as const;

export type Teto = keyof typeof TETOS;

type Reserva = { ok: true; devolver: () => Promise<void> } | { ok: false; teto: Teto };

/**
 * Reserva um uso em cada teto antes de gastar e diz qual deles barrou. Registra
 * primeiro e conta depois, para pedidos simultâneos não passarem juntos; se
 * algum teto estourar, desfaz os registros. `devolver` desfaz quando nada foi gasto.
 */
export async function reservarUso(chaves: Partial<Record<Teto, string | null>>): Promise<Reserva> {
  const itens = (Object.entries(chaves) as Array<[Teto, string | null]>).flatMap(([teto, chave]) =>
    chave ? [{ teto, chave }] : []
  );
  if (itens.length === 0) return { ok: true, devolver: async () => {} };

  const criados = await prisma.budgetUsage.createManyAndReturn({
    data: itens.map(({ teto, chave }) => ({ kind: teto, key: chave })),
    select: { id: true },
  });

  const devolver = async () => {
    await prisma.budgetUsage.deleteMany({ where: { id: { in: criados.map((c) => c.id) } } });
  };

  for (const { teto, chave } of itens) {
    const usos = await prisma.budgetUsage.count({
      where: {
        kind: teto,
        key: chave,
        createdAt: { gte: new Date(Date.now() - TETOS[teto].janela) },
      },
    });
    if (usos > TETOS[teto].limite) {
      await devolver();
      return { ok: false, teto };
    }
  }
  return { ok: true, devolver };
}
