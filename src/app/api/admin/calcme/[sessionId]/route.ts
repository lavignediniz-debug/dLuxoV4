import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  generateCalcmeXlsxBuffer,
  CalcmeRowInput,
} from "@/lib/calcme-exporter";
import { readJson } from "@/lib/json-field";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await params;
    const session = await prisma.diagnosticSession.findUnique({
      where: { id: sessionId },
      include: {
        user: true,
        rooms: { orderBy: { roomOrder: "asc" } },
      },
    });

    if (!session) {
      return NextResponse.json(
        { ok: false, error: "Sessão não encontrada." },
        { status: 404 }
      );
    }

    const consolidated = new Map<string, { quantidade: number; unidade: string }>();

    for (const room of session.rooms) {
      const items = readJson<CalcmeRowInput[]>(room.backstageCalcmeItemsJson, []);
      for (const it of items) {
        const key = `${it.material}|||${it.unidade}`;
        const prev = consolidated.get(key);
        if (prev) {
          prev.quantidade += Number(it.quantidade);
        } else {
          consolidated.set(key, {
            quantidade: Number(it.quantidade),
            unidade: it.unidade,
          });
        }
      }
    }

    const rows: CalcmeRowInput[] = Array.from(consolidated.entries()).map(
      ([key, val]) => ({
        material: key.split("|||")[0],
        quantidade: Number(val.quantidade.toFixed(2)),
        unidade: val.unidade,
      })
    );

    const xlsxBuffer = await generateCalcmeXlsxBuffer(rows);
    const safeClient = session.user.name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9]+/g, "_")
      .toUpperCase();

    return new NextResponse(new Uint8Array(xlsxBuffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="IMPORTACAO_CALCME_${safeClient}.xlsx"`,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Erro ao gerar planilha CALCME.",
      },
      { status: 500 }
    );
  }
}
