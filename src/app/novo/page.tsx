import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { readJson } from "@/lib/json-field";
import { INSTAGRAM, WHATSAPP_EXIBICAO, linkWhatsApp } from "@/components/novo/contato";

export const dynamic = "force-dynamic";

const serif = { fontFamily: "var(--font-display), Georgia, serif" } as const;

// Ordem editorial da vitrine (os mais fortes primeiro).
const DESTAQUES = [
  "ape-curi-itaigara-leela-arquitetura",
  "gourmet-jardim-lais-galvao",
  "espaco-gourmet-ilha-vr-arquitetura",
  "laca-azul-madeira-mariana-almeida",
  "gourmet-vazado-fabiana-lessa",
  "corporativo-metalon-sala-reuniao-arktetos",
];

// Por enquanto aponta para o diagnóstico com IA atual; depois vira o fluxo no estilo novo.
const ORCAMENTO_HREF = "/insight";

const GARANTIAS = [
  "Grátis",
  "Sem ligação de vendedor",
  "Sem CPF",
  "Resultado na hora",
  "Salvador e Litoral Norte",
];

const PASSOS = [
  {
    n: "01",
    titulo: "Onde é a obra",
    texto: "Informe o CEP. Atendemos Salvador, Lauro de Freitas e o Litoral Norte da Bahia.",
  },
  {
    n: "02",
    titulo: "Envie o projeto",
    texto:
      "Planta baixa ou imagens 3D de até 4 ambientes, com uma medida de referência. Vale PDF ou foto.",
  },
  {
    n: "03",
    titulo: "Veja seu orçamento",
    texto:
      "As faixas de investimento de cada ambiente aparecem na tela e ficam salvas para você voltar quando quiser.",
  },
];

const ENTREGAS = [
  "Faixas de investimento por ambiente, com preços reais de Salvador",
  "O que pede marcenaria sob medida e o que pode ser mais simples",
  "Onde dá para economizar sem perder qualidade",
  "Materiais indicados para umidade e maresia",
];

const PROCESSO = [
  {
    n: "01",
    titulo: "Projeto",
    texto:
      "Partimos do projeto do seu arquiteto. Lemos cada detalhe e devolvemos o detalhamento técnico da marcenaria para aprovação.",
  },
  {
    n: "02",
    titulo: "Medição",
    texto:
      "Medimos na obra pronta para receber, com piso, forro e pedras instalados. Medida real, sem surpresa na montagem.",
  },
  {
    n: "03",
    titulo: "Produção",
    texto:
      "Produção com fita nos quatro topos, ferragens Blum e chapas resistentes à umidade de Salvador, como a placa WFP.",
  },
  {
    n: "04",
    titulo: "Montagem",
    texto:
      "Equipe própria monta, regula e entrega limpo. Você acompanha cada etapa pelo WhatsApp.",
  },
];

const MATERIAIS = [
  ["Lâmina natural", "Veios casados à mão, peça a peça."],
  ["Laca acetinada", "Cor sob medida, toque fosco e uniforme."],
  ["Placa WFP e naval", "Para cozinhas, banheiros e casas de praia."],
  ["Ferragens Blum", "Gavetas e portas com amortecimento."],
  ["Metalon", "Serralheria fina integrada à madeira."],
  ["Usinagem CNC", "Puxadores cava e painéis ripados precisos."],
];

export default async function NovoHome() {
  const itens = await prisma.siteContentItem.findMany({
    where: { section: "PORTFOLIO", isPublished: true, slug: { in: DESTAQUES } },
  });
  const projetos = DESTAQUES.map((slug) => itens.find((i) => i.slug === slug)).filter(
    (p): p is NonNullable<typeof p> => Boolean(p?.coverImage)
  );

  return (
    <main>
      {/* ABERTURA: orçamento grátis no centro */}
      <section className="mx-auto max-w-6xl px-5 pt-16 pb-20 sm:px-8 sm:pt-24">
        <p className="text-xs uppercase tracking-[0.2em] text-[#8A877F]">
          Orçamento grátis · sem vendedor
        </p>
        <h1
          className="mt-6 max-w-4xl text-5xl leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl"
          style={serif}
        >
          Descubra quanto custa o seu planejado{" "}
          <em className="text-[#A0714F]">antes de falar com alguém</em>.
        </h1>
        <div className="mt-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <p className="max-w-xl text-lg leading-relaxed text-[#1E1E1C]/75">
            Envie a planta ou as imagens do seu projeto. Em poucos minutos você vê, aqui mesmo, as
            faixas de investimento de cada ambiente com os preços reais de Salvador. Ninguém vai te
            ligar.
          </p>
          <div className="flex flex-col gap-3">
            <a
              href={ORCAMENTO_HREF}
              className="inline-flex w-fit items-center gap-3 rounded-full bg-[#1E1E1C] px-7 py-4 text-sm text-[#F5F1EA] transition hover:bg-[#A0714F]"
            >
              Fazer meu orçamento grátis
              <span aria-hidden>→</span>
            </a>
            <a
              href={linkWhatsApp()}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-[#8A877F] underline-offset-4 hover:text-[#1E1E1C] hover:underline"
            >
              prefere conversar? chame no WhatsApp
            </a>
          </div>
        </div>
        <ul className="mt-12 flex flex-wrap gap-x-8 gap-y-2 border-t border-[#1E1E1C]/10 pt-6 text-sm text-[#8A877F]">
          {GARANTIAS.map((g) => (
            <li key={g} className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-[#A0714F]" aria-hidden />
              {g}
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#E9E3D8]">
          <Image
            src="/portfolio/living-lamina-rogerio-menezes.jpg"
            alt="Living em lâmina natural, projeto Rogério Menezes"
            fill
            priority
            sizes="(min-width: 1152px) 1152px, 100vw"
            className="object-cover"
          />
        </div>
        <p className="mt-3 text-xs text-[#8A877F]">Living em lâmina natural · projeto Rogério Menezes</p>
      </section>

      {/* COMO FUNCIONA O ORÇAMENTO */}
      <section id="orcamento" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-28 sm:px-8">
        <h2 className="max-w-2xl text-4xl tracking-tight sm:text-5xl" style={serif}>
          Três passos, e o orçamento aparece na sua tela.
        </h2>
        <ol className="mt-16 grid grid-cols-1 gap-10 md:grid-cols-3">
          {PASSOS.map((p) => (
            <li key={p.n} className="border-t border-[#1E1E1C]/20 pt-5">
              <div className="text-sm text-[#A0714F]">{p.n}</div>
              <div className="mt-2 text-2xl" style={serif}>
                {p.titulo}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#1E1E1C]/70">{p.texto}</p>
            </li>
          ))}
        </ol>
        <div className="mt-20 grid grid-cols-1 gap-10 rounded-sm bg-[#EFE9DF] p-8 sm:p-12 md:grid-cols-2">
          <div>
            <h3 className="text-3xl tracking-tight" style={serif}>
              O que você recebe
            </h3>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#1E1E1C]/70">
              Um retrato honesto do seu projeto, para decidir com calma e comparar com qualquer
              empresa.
            </p>
            <a
              href={ORCAMENTO_HREF}
              className="mt-8 inline-flex w-fit items-center gap-3 rounded-full bg-[#1E1E1C] px-6 py-3 text-sm text-[#F5F1EA] transition hover:bg-[#A0714F]"
            >
              Começar agora
              <span aria-hidden>→</span>
            </a>
          </div>
          <ul className="divide-y divide-[#1E1E1C]/10 border-y border-[#1E1E1C]/10">
            {ENTREGAS.map((e) => (
              <li key={e} className="py-4 text-[#1E1E1C]/85">
                {e}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* PROJETOS */}
      <section id="projetos" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-28 sm:px-8">
        <div className="flex items-end justify-between gap-6">
          <h2 className="text-4xl tracking-tight sm:text-5xl" style={serif}>
            Feitos por nós
          </h2>
          <a href="/projetos" className="text-sm text-[#8A877F] underline-offset-4 hover:underline">
            Ver todos
          </a>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2">
          {projetos.map((p, i) => {
            const meta = readJson<{ architect?: string; location?: string }>(p.bodyJson, {});
            const arquiteto = meta.architect?.replace(/\s*\(@[^)]*\)/, "");
            return (
              <figure key={p.id} className={i % 2 === 1 ? "md:mt-24" : ""}>
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#E9E3D8]">
                  <Image
                    src={p.coverImage!}
                    alt={p.title}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover transition duration-700 hover:scale-[1.02]"
                  />
                </div>
                <figcaption className="mt-4">
                  <div className="text-xl" style={serif}>
                    {p.title}
                  </div>
                  <div className="mt-1 text-sm text-[#8A877F]">
                    {[arquiteto, meta.location].filter(Boolean).join(" · ")}
                  </div>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </section>

      {/* PROCESSO */}
      <section id="processo" className="scroll-mt-20 border-y border-[#1E1E1C]/10 bg-[#EFE9DF]">
        <div className="mx-auto max-w-6xl px-5 py-28 sm:px-8">
          <h2 className="max-w-2xl text-4xl tracking-tight sm:text-5xl" style={serif}>
            Gostou do orçamento? Do projeto à montagem, um só responsável.
          </h2>
          <ol className="mt-16 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESSO.map((etapa) => (
              <li key={etapa.n} className="border-t border-[#1E1E1C]/20 pt-5">
                <div className="text-sm text-[#A0714F]">{etapa.n}</div>
                <div className="mt-2 text-2xl" style={serif}>
                  {etapa.titulo}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#1E1E1C]/70">{etapa.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* MATERIAIS */}
      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-5 py-28 sm:px-8 md:grid-cols-2">
        <div className="relative aspect-square w-full overflow-hidden bg-[#E9E3D8]">
          <Image
            src="/portfolio/puxador-usinado-cnc.jpg"
            alt="Puxador usinado em CNC"
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col justify-center">
          <h2 className="text-4xl tracking-tight sm:text-5xl" style={serif}>
            Materiais que aguentam Salvador.
          </h2>
          <p className="mt-5 max-w-md leading-relaxed text-[#1E1E1C]/70">
            Maresia e umidade pedem escolha certa de chapa e acabamento. A gente indica o material
            por ambiente, não por catálogo.
          </p>
          <dl className="mt-10 divide-y divide-[#1E1E1C]/10 border-y border-[#1E1E1C]/10">
            {MATERIAIS.map(([nome, desc]) => (
              <div key={nome} className="flex flex-col gap-1 py-4 sm:flex-row sm:justify-between sm:gap-6">
                <dt>{nome}</dt>
                <dd className="text-sm text-[#8A877F] sm:text-right">{desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* SOBRE */}
      <section id="sobre" className="scroll-mt-20 bg-[#1E1E1C] text-[#F5F1EA]">
        <div className="mx-auto max-w-6xl px-5 py-28 sm:px-8">
          <p className="max-w-4xl text-3xl leading-snug sm:text-5xl sm:leading-tight" style={serif}>
            Trabalhamos lado a lado com arquitetos de Salvador. O desenho é deles; a nossa parte é
            fazer cada milímetro sair <em className="text-[#C9A27E]">exatamente</em> como foi pensado.
          </p>
          <p className="mt-10 text-sm text-[#F5F1EA]/60">
            Parceiros como Leela Arquitetura, Arktetos, Rogério Menezes, VR Arquitetura e Mariana
            Almeida. Presença na Mostra Casas Conceito.
          </p>
        </div>
      </section>

      {/* CONTATO */}
      <section id="contato" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-28 sm:px-8">
        <h2 className="max-w-3xl text-5xl tracking-tight sm:text-6xl" style={serif}>
          Quanto custa o seu? Descubra em minutos.
        </h2>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#1E1E1C]/75">
          Grátis, sem compromisso e sem vendedor. Se fizer sentido, você chama a gente quando
          quiser.
        </p>
        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
          <a
            href={ORCAMENTO_HREF}
            className="inline-flex w-fit items-center gap-3 rounded-full bg-[#1E1E1C] px-7 py-4 text-sm text-[#F5F1EA] transition hover:bg-[#A0714F]"
          >
            Fazer meu orçamento grátis
            <span aria-hidden>→</span>
          </a>
          <a
            href={linkWhatsApp()}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-[#8A877F] underline-offset-4 hover:text-[#1E1E1C] hover:underline"
          >
            ou fale no WhatsApp {WHATSAPP_EXIBICAO}
          </a>
        </div>
        <p className="mt-16 text-sm text-[#8A877F]">
          Acompanhe o dia a dia no Instagram{" "}
          <a
            href={`https://instagram.com/${INSTAGRAM}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-4 hover:text-[#1E1E1C] hover:underline"
          >
            @{INSTAGRAM}
          </a>
        </p>
      </section>
    </main>
  );
}
