/**
 * Grade semanal do Instagram: segunda, quarta e sexta às 19h (horário da Bahia, UTC-3).
 */
export const DIAS_GRADE = [1, 3, 5] as const; // seg, qua, sex
export const HORA_GRADE_BAHIA = 19;

const SLOT_POR_DIA: Record<number, "SEGUNDA_REEL_COLLAB" | "QUARTA_CARROSSEL_TECNICO" | "SEXTA_REEL_BASTIDOR"> = {
  1: "SEGUNDA_REEL_COLLAB",
  3: "QUARTA_CARROSSEL_TECNICO",
  5: "SEXTA_REEL_BASTIDOR",
};

export function slotDoDia(data: Date) {
  const diaBahia = new Date(data.getTime() - 3 * 3600_000).getUTCDay();
  return SLOT_POR_DIA[diaBahia] ?? "QUARTA_CARROSSEL_TECNICO";
}

/** Próximo horário livre da grade depois de `apartirDe`, pulando os já ocupados. */
export function proximoHorarioLivre(ocupados: Date[], apartirDe = new Date()): Date {
  const ocupadosMs = new Set(ocupados.map((d) => d.getTime()));
  const inicio = new Date(apartirDe.getTime() + 2 * 3600_000); // folga mínima de 2h
  for (let i = 0; i < 60; i++) {
    const dia = new Date(Date.UTC(inicio.getUTCFullYear(), inicio.getUTCMonth(), inicio.getUTCDate() + i));
    const candidato = new Date(dia.getTime() + (HORA_GRADE_BAHIA + 3) * 3600_000);
    const diaSemana = new Date(candidato.getTime() - 3 * 3600_000).getUTCDay();
    if (!(DIAS_GRADE as readonly number[]).includes(diaSemana)) continue;
    if (candidato <= inicio || ocupadosMs.has(candidato.getTime())) continue;
    return candidato;
  }
  return new Date(inicio.getTime() + 24 * 3600_000);
}
