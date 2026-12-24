import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { COOKIE_PEDIDO, conferir, lerCookie } from "@/lib/orcamento-acesso";
import { codigoDoCliente, confirmacaoLigada } from "@/lib/orcamento-whatsapp";

/** Diz à tela do orçamento se falta confirmar o WhatsApp e com qual código. */
export async function GET(req: Request) {
  if (!confirmacaoLigada()) return NextResponse.json({ ok: true, confirmado: true });

  const userId = conferir("pedido", lerCookie(req, COOKIE_PEDIDO));
  const user = userId ? await prisma.user.findUnique({ where: { id: userId } }) : null;
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });
  if (user.whatsappVerified) return NextResponse.json({ ok: true, confirmado: true });

  return NextResponse.json({
    ok: true,
    confirmado: false,
    codigo: codigoDoCliente(user.id),
    finalDoNumero: user.whatsappPhone.slice(-4),
  });
}
