import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  ADMIN_SESSION_MAX_AGE,
  checkPasscode,
  expectedAdminToken,
} from "@/lib/admin-auth";

export async function POST(req: Request) {
  let passcode = "";
  try {
    const body = await req.json();
    passcode = String(body.passcode || "");
  } catch {
    // corpo inválido: segue como senha vazia
  }

  const token = await expectedAdminToken();
  if (!token) {
    return NextResponse.json(
      { ok: false, error: "Painel desativado: ADMIN_PASSCODE não configurado no servidor." },
      { status: 503 }
    );
  }

  if (!(await checkPasscode(passcode))) {
    // pequena espera para dificultar tentativa e erro
    await new Promise((r) => setTimeout(r, 800));
    return NextResponse.json({ ok: false, error: "Senha incorreta." }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ADMIN_SESSION_MAX_AGE,
  });
  return res;
}
