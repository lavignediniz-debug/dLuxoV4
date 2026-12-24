import { NextResponse } from "next/server";
import { safeEqual } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { variacoesTelefone } from "@/lib/orcamento-acesso";
import { acharCodigo, codigoDoCliente } from "@/lib/orcamento-whatsapp";

/**
 * Aviso do Júnior: chegou uma mensagem com código de confirmação. Só vale se o
 * número que mandou for o do cadastro dono do código.
 * Exige o cabeçalho `x-webhook-secret` igual a WHATSAPP_WEBHOOK_SECRET.
 */
export async function POST(req: Request) {
  const esperado = process.env.WHATSAPP_WEBHOOK_SECRET?.trim();
  if (!esperado) {
    return NextResponse.json({ ok: false, error: "Webhook desativado." }, { status: 503 });
  }
  if (!safeEqual(req.headers.get("x-webhook-secret")?.trim() ?? "", esperado)) {
    return NextResponse.json({ ok: false, error: "Não autorizado." }, { status: 401 });
  }

  const corpo = await req.json().catch(() => null);
  const [, telefone] = String(corpo?.telefone ?? "").match(/^55(\d{10,11})$/) ?? [];
  const codigo = acharCodigo(String(corpo?.codigo ?? ""));
  if (!telefone || !codigo) {
    return NextResponse.json({ ok: false, error: "Telefone ou código inválido." }, { status: 400 });
  }

  // O WhatsApp entrega alguns celulares sem o nono dígito. O código garante que é o cadastro certo.
  const comNono = telefone.length === 10 ? `${telefone.slice(0, 2)}9${telefone.slice(2)}` : telefone;
  const cadastros = await prisma.user.findMany({
    where: { whatsappPhone: { in: [telefone, ...variacoesTelefone(comNono)] } },
    select: { id: true },
  });
  const dono = cadastros.find((c) => codigoDoCliente(c.id) === codigo);
  if (dono) await prisma.user.update({ where: { id: dono.id }, data: { whatsappVerified: true } });
  return NextResponse.json({ ok: true, confirmado: Boolean(dono) });
}
