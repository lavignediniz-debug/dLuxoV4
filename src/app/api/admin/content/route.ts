import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const slug =
      String(body.title || "item")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-") +
      "-" +
      Date.now().toString().slice(-4);

    const created = await prisma.siteContentItem.create({
      data: {
        section: String(body.section),
        title: String(body.title),
        slug,
        subtitle: String(body.subtitle || ""),
        category: String(body.category || "Geral"),
        bodyJson: JSON.stringify(body.meta || {}),
        isPublished: true,
      },
    });

    return NextResponse.json({ ok: true, created });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erro ao publicar item." },
      { status: 400 }
    );
  }
}
