import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

/**
 * Prévia online (Vercel) sem banco externo: o build gera prisma/dev.db com o seed
 * e, na primeira consulta, copiamos o arquivo para /tmp (única pasta gravável).
 * Os dados da prévia são temporários. Só liga com PREVIEW_SQLITE_TMP=1.
 */
function previewDatasourceUrl(): string | undefined {
  if (process.env.PREVIEW_SQLITE_TMP !== "1") return undefined;
  const target = "/tmp/dluxo-preview.db";
  if (!fs.existsSync(target)) {
    const source = path.join(process.cwd(), "prisma", "dev.db");
    fs.copyFileSync(source, target);
  }
  return `file:${target}`;
}

function createClient() {
  const url = previewDatasourceUrl();
  return new PrismaClient({
    log: ["error"],
    ...(url ? { datasourceUrl: url } : {}),
  });
}

export const prisma = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
