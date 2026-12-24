import { prisma } from "@/lib/prisma";

const DIA_MS = 24 * 60 * 60 * 1000;

/**
 * Tetos do orçamento grátis. O de LEITURA_SITE é o que garante a conta: passou
 * dele, os orçamentos do mês saem só pelo cálculo, sem gastar com IA.
 */
const TETOS = {
  // Redes de celular dividem o mesmo IP entre muita gente, por isso a folga.
  CADASTRO_INTERNET: { limite: 20, janela: DIA_MS },
  LEITURA_PESSOA: { limite: 2, janela: 30 * DIA_MS },
  LEITURA_INTERNET: { limite: 10, janela: DIA_MS },
  LEITURA_SITE: { limite: 300, janela: 30 * DIA_MS },
} as const;

type Teto = keyof typeof TETOS;

/**
 * Reserva um uso em cada teto antes de gastar e diz se todos permitem. Registra
 * primeiro e conta depois, para pedidos simultâneos não passarem juntos; se
 * algum teto estourar, desfaz os registros.
 */
export async function reservarUso(chaves: Partial<Record<Teto, string | null>>): Promise<boolean> {
  const itens = (Object.entries(chaves) as Array<[Teto, string | null]>).flatMap(([teto, chave]) =>
    chave ? [{ teto, chave }] : []
  );
  if (itens.length === 0) return true;

  const criados = await prisma.budgetUsage.createManyAndReturn({
    data: itens.map(({ teto, chave }) => ({ kind: teto, key: chave })),
    select: { id: true },
  });

  for (const { teto, chave } of itens) {
    const usos = await prisma.budgetUsage.count({
      where: {
        kind: teto,
        key: chave,
        createdAt: { gte: new Date(Date.now() - TETOS[teto].janela) },
      },
    });
    if (usos > TETOS[teto].limite) {
      await prisma.budgetUsage.deleteMany({ where: { id: { in: criados.map((c) => c.id) } } });
      return false;
    }
  }
  return true;
}
