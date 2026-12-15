import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Droplets, Shield, Wrench, Compass } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CatalogoTecnicoPage() {
  const suppliers = await prisma.supplierCatalogItem.findMany({
    where: { isActive: true },
    orderBy: [{ category: "asc" }, { tier: "desc" }],
  });

  const tierLabels: Record<string, { label: string; color: string }> = {
    UPGRADE_PREMIUM: {
      label: "Upgrade Diferenciado",
      color: "bg-dluxo-bronze/20 text-dluxo-bronzeLight border-dluxo-bronze/40",
    },
    PADRAO_ALTO: {
      label: "Padrão Alto DLUXO",
      color: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    },
    RACIONALIZACAO: {
      label: "Economia Inteligente",
      color: "bg-sky-500/15 text-sky-300 border-sky-500/30",
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      <div className="max-w-3xl space-y-3">
        <span className="text-xs uppercase tracking-[0.22em] text-dluxo-bronze font-semibold">
          Engenharia Aberta &amp; Transparente
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl text-dluxo-sand">
          Catálogo Técnico, Substratos &amp; Padrão de Instalação
        </h1>
        <p className="text-sm sm:text-base text-dluxo-stone leading-relaxed">
          Conheça os materiais, ferragens e protocolos construtivos utilizados pela
          DLUXO em Salvador — incluindo nossas soluções exclusivas contra umidade,
          vazamentos e maresia.
        </p>
      </div>

      {/* COMPARATIVO HÍDRICO: MDF HIDRÓFUGO vs COMPENSADO NAVAL vs WFP */}
      <section className="rounded-3xl border border-dluxo-bronze/30 bg-dluxo-charcoal p-8 space-y-6">
        <div className="flex items-center gap-3">
          <Droplets className="w-6 h-6 text-dluxo-bronze" />
          <h2 className="font-serif text-3xl text-dluxo-sand">
            Proteção Contra Água e Maresia: Os 3 Degraus DLUXO
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-white/15 text-dluxo-bronze uppercase tracking-wider text-[11px]">
                <th className="py-3 pr-4">Substrato</th>
                <th className="py-3 px-4">Composição Técnica</th>
                <th className="py-3 px-4">Comportamento na Água</th>
                <th className="py-3 pl-4">Onde Indicamos em Salvador</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-dluxo-sand/85">
              <tr>
                <td className="py-4 pr-4 font-semibold">1. MDF Hidrófugo (Ultra)</td>
                <td className="py-4 px-4 text-dluxo-stone">
                  Fibras de madeira de alta densidade com resina especial anti-umidade.
                </td>
                <td className="py-4 px-4">
                  Resiste muito bem ao vapor e ar úmido, mas não suporta alagamento contínuo.
                </td>
                <td className="py-4 pl-4">
                  Armários aéreos de cozinha, banheiros ventilados e áreas gourmet cobertas.
                </td>
              </tr>
              <tr>
                <td className="py-4 pr-4 font-semibold">
                  2. Compensado Naval Resinado
                </td>
                <td className="py-4 px-4 text-dluxo-stone">
                  Lâminas selecionadas de madeira prensadas com cola fenólica naval impermeável.
                </td>
                <td className="py-4 px-4">
                  Altíssima resistência estrutural, não esfarela e segura peso elevado de bancadas.
                </td>
                <td className="py-4 pl-4">
                  Bases estruturais pesadas de cozinhas, ilhas gourmet e áreas de apoio intensas.
                </td>
              </tr>
              <tr className="bg-dluxo-bronze/10">
                <td className="py-4 pr-4 font-bold text-dluxo-bronzeLight">
                  3. Placa WFP (Waterproof Fireproof Panel)
                </td>
                <td className="py-4 px-4 text-dluxo-sand">
                  Núcleo polimérico celular expandido (zero fibra de madeira), 40% mais leve e antichamas.
                </td>
                <td className="py-4 px-4 font-semibold text-emerald-300">
                  100% Impermeável (&lt; 0,2% inchamento mesmo submerso) e imune a cupins e mofo.
                </td>
                <td className="py-4 pl-4">
                  Gabinetes sob pias, lavabos, lavanderias, varandas gourmet e casas de praia.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* PROTOCOLO DE BORDAS E PRÉ-PINTURA */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-white/10 bg-dluxo-charcoal p-7 space-y-3">
          <Shield className="w-6 h-6 text-dluxo-bronze" />
          <h3 className="font-serif text-2xl text-dluxo-sand">
            Padrão Salvador: 4 Topos Fitados + ABS 1mm
          </h3>
          <p className="text-sm text-dluxo-stone leading-relaxed">
            No mercado baiano, o diferencial decisivo contra estufamento e mofo é{" "}
            <strong className="text-dluxo-sand">
              fitar obrigatoriamente todos os 4 topos da peça
            </strong>{" "}
            (incluindo os topos escondidos contra parede e piso), utilizando{" "}
            <strong className="text-dluxo-sand">fita ABS de 1mm</strong> em todas as
            portas, frentes de gaveta e tamponamentos externos para resistência real a
            impactos.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-dluxo-charcoal p-7 space-y-3">
          <Wrench className="w-6 h-6 text-dluxo-bronze" />
          <h3 className="font-serif text-2xl text-dluxo-sand">
            Protocolo de Obra: Medição Fina na Pré-Pintura
          </h3>
          <p className="text-sm text-dluxo-stone leading-relaxed">
            Para entregar móveis sem réguas largas de improviso, realizamos a medição
            executiva com <strong className="text-dluxo-sand">pedras assentadas, gesso fechado e paredes em pré-pintura</strong>{" "}
            (massa lixada e 1ª demão aplicada). Isso elimina erros de esquadro e protege
            suas ferragens amortecidas contra o pó abrasivo de obra bruta.
          </p>
        </div>
      </section>

      {/* MATRIZ VIVA DE FORNECEDORES E ITENS HOMOLOGADOS */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] text-dluxo-bronze font-semibold">
              Liberdade de Especificação
            </span>
            <h2 className="font-serif text-3xl text-dluxo-sand mt-1">
              Matriz de Insumos &amp; Ferragens Homologadas DLUXO
            </h2>
          </div>
          <Link
            href="/insight"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold uppercase tracking-wider"
          >
            <Compass className="w-4 h-4" />
            Aplicar no Meu Projeto
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {suppliers.map((item) => {
            const badge = tierLabels[item.tier] ?? tierLabels.PADRAO_ALTO;
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-white/10 bg-dluxo-charcoal p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-dluxo-bronze">
                      {item.brand}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full border text-[10px] font-semibold ${badge.color}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl text-dluxo-sand">
                    {item.modelName}
                  </h3>
                  <p className="text-xs text-dluxo-sand/80 leading-relaxed">
                    {item.technicalSummary}
                  </p>
                </div>
                <div className="pt-3 border-t border-white/10 text-[11px] text-dluxo-stone">
                  <strong className="text-dluxo-sand/90">Onde aplicamos:</strong>{" "}
                  {item.applicationHint}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
