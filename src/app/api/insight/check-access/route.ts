import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  checkCepCoverage,
  checkMonthlyQuotaEligibility,
} from "@/lib/cep-guard";
import {
  COOKIE_PEDIDO,
  COOKIE_RESULTADO,
  VALIDADE_PEDIDO,
  assinar,
  chaveInternet,
  conferir,
  lerCookie,
  normalizarTelefone,
  opcoesCookie,
  variacoesTelefone,
} from "@/lib/orcamento-acesso";
import { reservarUso } from "@/lib/orcamento-uso";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, cep, name, email, whatsappPhone } = body;

    const regions = await prisma.allowedRegion.findMany({
      where: { isActive: true },
    });
    const cepResult = checkCepCoverage(String(cep || ""), regions);

    if (action === "CHECK_CEP") {
      return NextResponse.json({ ok: true, cepResult });
    }

    if (!cepResult.allowed) {
      return NextResponse.json(
        { ok: false, error: cepResult.message, cepResult },
        { status: 403 }
      );
    }

    const telefone = normalizarTelefone(String(whatsappPhone || ""));
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanName = String(name || "").trim();

    if (cleanName.length < 2 || !telefone || !/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      return NextResponse.json(
        { ok: false, error: "Preencha nome, e-mail e WhatsApp válido com DDD." },
        { status: 400 }
      );
    }

    const { ok: liberado } = await reservarUso({ CADASTRO_INTERNET: chaveInternet(req) });
    if (!liberado) {
      return NextResponse.json(
        { ok: false, error: "Muitas tentativas nesta internet hoje. Tente amanhã ou chame a gente no WhatsApp." },
        { status: 429 }
      );
    }

    // Telefone e e-mail podem estar em cadastros diferentes: vale a trava de qualquer um deles.
    const telefones = variacoesTelefone(telefone);
    const cadastros = await prisma.user.findMany({
      where: { OR: [{ whatsappPhone: { in: telefones } }, { email: cleanEmail }] },
      include: { sessions: { orderBy: { createdAt: "desc" }, take: 1 } },
    });
    const travado = cadastros
      .map((c) => ({ cadastro: c, quota: checkMonthlyQuotaEligibility(c.lastQuotaUsedAt, c.quotaOverride) }))
      .find((c) => !c.quota.allowed);

    if (travado) {
      // Só mostra o orçamento salvo no aparelho que o fez. Saber o telefone de
      // alguém não basta para abrir o orçamento dessa pessoa.
      const feitoAqui = conferir("resultado", lerCookie(req, COOKIE_RESULTADO));
      const ultimo = travado.cadastro.sessions[0]?.id;
      return NextResponse.json({
        ok: true,
        cepResult,
        quota: travado.quota,
        lastSessionId: ultimo && ultimo === feitoAqui ? ultimo : null,
      });
    }

    const user =
      cadastros.find((c) => telefones.includes(c.whatsappPhone)) ??
      cadastros[0] ??
      (await prisma.user.create({
        data: { name: cleanName, email: cleanEmail, whatsappPhone: telefone },
      }));

    const resposta = NextResponse.json({
      ok: true,
      cepResult,
      quota: { allowed: true },
      lastSessionId: null,
    });
    resposta.cookies.set(
      COOKIE_PEDIDO,
      assinar("pedido", user.id, VALIDADE_PEDIDO),
      opcoesCookie(VALIDADE_PEDIDO)
    );
    return resposta;
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Falha na verificação." },
      { status: 500 }
    );
  }
}
