# Guia Seguro de Publicação em `dluxoplanejados.com.br` (Preservando E-mails Google Workspace)

Verificamos nos servidores mundiais de DNS que o seu domínio **`dluxoplanejados.com.br`** está com zona ativa na **UOL Host** (`ns1/ns2/ns3.dominios.uol.com.br`) e possui **e-mail profissional Google Workspace ativo** (`MX -> smtp.google.com`).

> **REGRA DE OURO:** NÃO altere os servidores DNS (Nameservers) do domínio! Vamos adicionar apenas as 2 linhas de apontamento do site para que seus e-mails `@dluxoplanejados.com.br` continuem funcionando sem nenhum segundo de interrupção.

---

## Passo 1 — Publicar o Projeto na Vercel (Gratuito / SSL Automático)
1. Suba esta pasta (`SITE DLUXO`) em um repositório privado na sua conta do GitHub e importe na **Vercel** (`vercel.com`).
2. Nas variáveis de ambiente da Vercel (*Environment Variables*), configure:
   * `DATABASE_URL`: String de conexão PostgreSQL gratuita do **Supabase** ou **Neon.tech** (trocando `provider = "sqlite"` por `provider = "postgresql"` em `prisma/schema.prisma` no deploy em nuvem);
   * `GEMINI_API_KEY`: Sua chave da API Gemini;
   * `NEXT_PUBLIC_SITE_URL`: `https://dluxoplanejados.com.br`.
3. Em **Settings -> Domains** na Vercel, adicione `dluxoplanejados.com.br` e `www.dluxoplanejados.com.br`.

## Passo 2 — Adicionar Apenas 2 Linhas no Painel DNS da UOL Host
Entre no painel da **UOL Host -> Domínios -> `dluxoplanejados.com.br` -> Gerenciar Zona de DNS**:
1. **Mantenha intocados** todos os registros `MX` (`smtp.google.com`) e `TXT` (`v=spf1...`) existentes!
2. Crie (ou edite) apenas estes **2 registros**:
   * **Tipo:** `A` | **Entrada/Host:** `@` (vazio) | **Destino/Valor:** `76.76.21.21`
   * **Tipo:** `CNAME` | **Entrada/Host:** `www` | **Destino/Valor:** `cname.vercel-dns.com`

Em 15 a 40 minutos o certificado HTTPS (`cadeado verde`) ativa sozinho e o link oficial da bio passa a ser:
**`dluxoplanejados.com.br/concierge`**
