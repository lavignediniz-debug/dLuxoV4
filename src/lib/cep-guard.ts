export interface AllowedRegionRow {
  label: string;
  city: string;
  uf: string;
  cepStart: string;
  cepEnd: string;
  regionalMultiplier: number;
  isActive: boolean;
}

export interface CepCheckResult {
  normalizedCep: string;
  allowed: boolean;
  city?: string;
  regionLabel?: string;
  regionalMultiplier: number;
  message: string;
}

export function normalizeCep(rawCep: string): string {
  return rawCep.replace(/\D/g, "").slice(0, 8);
}

export function checkCepCoverage(
  rawCep: string,
  regions: AllowedRegionRow[]
): CepCheckResult {
  const clean = normalizeCep(rawCep);
  if (clean.length !== 8) {
    return {
      normalizedCep: clean,
      allowed: false,
      regionalMultiplier: 1.0,
      message: "Informe um CEP válido com 8 dígitos (ex.: 41820-420).",
    };
  }

  const num = Number(clean);
  for (const reg of regions) {
    if (!reg.isActive) continue;
    const start = Number(normalizeCep(reg.cepStart));
    const end = Number(normalizeCep(reg.cepEnd));
    if (num >= start && num <= end) {
      return {
        normalizedCep: clean,
        allowed: true,
        city: reg.city,
        regionLabel: reg.label,
        regionalMultiplier: reg.regionalMultiplier,
        message: `Cobertura confirmada: ${reg.label}.`,
      };
    }
  }

  return {
    normalizedCep: clean,
    allowed: false,
    regionalMultiplier: 1.0,
    message:
      "No momento, o diagnóstico técnico DLUXO Insight atende exclusivamente obras em Salvador, Lauro de Freitas e Litoral Norte (BA), garantindo precisão fabril e acompanhamento local direto.",
  };
}

export function checkMonthlyQuotaEligibility(
  lastQuotaUsedAt: Date | null,
  quotaOverride: boolean,
  now: Date = new Date()
): { allowed: boolean; nextAvailableDate?: string; daysRemaining?: number } {
  if (quotaOverride || !lastQuotaUsedAt) {
    return { allowed: true };
  }

  const msIn30Days = 30 * 24 * 60 * 60 * 1000;
  const elapsed = now.getTime() - lastQuotaUsedAt.getTime();
  if (elapsed >= msIn30Days) {
    return { allowed: true };
  }

  const nextDate = new Date(lastQuotaUsedAt.getTime() + msIn30Days);
  const daysRemaining = Math.ceil((msIn30Days - elapsed) / (24 * 60 * 60 * 1000));
  return {
    allowed: false,
    nextAvailableDate: nextDate.toLocaleDateString("pt-BR"),
    daysRemaining,
  };
}
