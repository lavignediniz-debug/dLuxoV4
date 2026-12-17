/**
 * Trava de segurança: seed e sync APAGAM e recriam tabelas (deleteMany).
 * Contra o Supabase de verdade só rodam com CONFIRMAR_SEED=sim.
 */
export function assertSeedAllowed(scriptName: string) {
  const url = process.env.DATABASE_URL ?? "";
  const isRemote = /supabase\.(co|com)/i.test(url);
  if (isRemote && process.env.CONFIRMAR_SEED !== "sim") {
    console.error(
      `[${scriptName}] Bloqueado: DATABASE_URL aponta para o Supabase e este script apaga dados.\n` +
        `Se é isso mesmo, rode de novo com CONFIRMAR_SEED=sim.`
    );
    process.exit(1);
  }
}
