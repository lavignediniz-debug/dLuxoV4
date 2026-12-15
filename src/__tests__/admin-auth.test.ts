import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "@/middleware";
import { ADMIN_COOKIE, checkPasscode, expectedAdminToken } from "@/lib/admin-auth";
import { POST as loginPost } from "@/app/api/auth/login/route";
import { POST as webhookPost } from "@/app/api/webhooks/whatsapp-approval/route";

const ORIGINAL = { ...process.env };

describe("Proteção do painel /admin", () => {
  beforeEach(() => {
    process.env.ADMIN_PASSCODE = "senha-de-teste";
    process.env.ADMIN_SESSION_SECRET = "segredo-de-teste";
    process.env.WHATSAPP_WEBHOOK_SECRET = "webhook-de-teste";
  });
  afterEach(() => {
    process.env = { ...ORIGINAL };
  });

  it("redireciona /admin para o login sem cookie", async () => {
    const res = await middleware(new NextRequest("http://localhost:3000/admin/instagram"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toContain("/admin/login?next=%2Fadmin%2Finstagram");
  });

  it("bloqueia /api/admin com 401 sem cookie", async () => {
    const res = await middleware(new NextRequest("http://localhost:3000/api/admin/content", { method: "POST" }));
    expect(res.status).toBe(401);
  });

  it("libera a página de login", async () => {
    const res = await middleware(new NextRequest("http://localhost:3000/admin/login"));
    expect(res.headers.get("location")).toBeNull();
  });

  it("libera com cookie válido e recusa cookie forjado", async () => {
    const token = (await expectedAdminToken())!;
    const ok = await middleware(
      new NextRequest("http://localhost:3000/admin", { headers: { cookie: `${ADMIN_COOKIE}=${token}` } })
    );
    expect(ok.headers.get("location")).toBeNull();

    const forged = await middleware(
      new NextRequest("http://localhost:3000/admin", { headers: { cookie: `${ADMIN_COOKIE}=abc` } })
    );
    expect(forged.status).toBe(307);
  });

  it("bloqueia tudo quando ADMIN_PASSCODE não está configurado", async () => {
    delete process.env.ADMIN_PASSCODE;
    expect(await expectedAdminToken()).toBeNull();
    expect(await checkPasscode("")).toBe(false);
    const res = await middleware(new NextRequest("http://localhost:3000/admin"));
    expect(res.status).toBe(307);
  });

  it("login define o cookie só com a senha certa", async () => {
    const wrong = await loginPost(
      new Request("http://localhost:3000/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ passcode: "errada" }),
      })
    );
    expect(wrong.status).toBe(401);

    const right = await loginPost(
      new Request("http://localhost:3000/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ passcode: "senha-de-teste" }),
      })
    );
    expect(right.status).toBe(200);
    expect(right.headers.get("set-cookie")).toContain(`${ADMIN_COOKIE}=`);
  });

  it("webhook do WhatsApp exige o segredo", async () => {
    const res = await webhookPost(
      new Request("http://localhost:3000/api/webhooks/whatsapp-approval", {
        method: "POST",
        body: JSON.stringify({ postId: "x", leoMessage: "aprovado" }),
      })
    );
    expect(res.status).toBe(401);
  });
});
