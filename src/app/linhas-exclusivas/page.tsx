import Link from "next/link";
import { Sparkles, Droplets, Layers, Building, Compass } from "lucide-react";

const LINES = [
  {
    icon: Sparkles,
    badge: "Alta Costura Sob Medida",
    title: "DLUXO Signature Autoral",
    description:
      "Dedicada a livings, halls monumentais, suítes master e projetos assinados com curvas em CNC, encontros em meia-esquadria 45°, portas de passagem mimetizadas 36mm e lâminas especiais.",
    specs: [
      "Estrutura robusta integral 18mm/25mm/36mm + fundos estruturais 6mm",
      "Vedação obrigatória nos 4 topos + fita ABS 1mm externa",
      "Ferragens cinemáticas ocultas de última geração",
    ],
  },
  {
    icon: Droplets,
    badge: "Blindagem Litorânea Salvador",
    title: "DLUXO Coast &amp; Gourmet (WFP / Naval)",
    description:
      "Engenharia específica para cozinhas, varandas gourmet, lavabos e casas de praia no Litoral Norte e orla de Salvador, combinando estética idêntica com núcleos à prova d'água.",
    specs: [
      "Gabinetes molhados em Placa WFP (100% impermeável e imune a cupins) ou Compensado Naval Resinado",
      "Dobradiças em Aço Inox 304 legítimo com amortecedor integrado",
      "Aramados e organizadores anticorrosivos homologados",
    ],
  },
  {
    icon: Layers,
    badge: "Equilíbrio Inteligente de Orçamento",
    title: "DLUXO Smart Architecture",
    description:
      "Criada para atender com padrão profissional DLUXO ambientes secundários ou projetos que buscam racionalização inteligente sem cair no risco de marcenarias informais.",
    specs: [
      "Caixaria interna racionalizada em 15mm Branco TX + fundo 6mm",
      "Portas, prateleiras (sem embarrigar!) e tamponamentos mantidos em 18mm",
      "Mesma precisão de corte, 4 topos selados e instalação limpa na pré-pintura",
    ],
  },
  {
    icon: Building,
    badge: "Condomínios, Clínicas &amp; Corporativo",
    title: "DLUXO Corporate &amp; Halls",
    description:
      "Execução pesada de alto tráfego para halls sociais de edifícios de luxo, clínicas médicas, escritórios de advocacia e espaços comerciais em Salvador.",
    specs: [
      "Forros suspensos estruturados com tirantes metálicos e chapas antichamas WFP",
      "Revestimento de pilares, portais curvos de elevadores e acústica integrada",
      "Cumprimento rigoroso de cronograma condominial",
    ],
  },
];

export default function LinhasExclusivasPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="max-w-3xl space-y-3">
        <span className="text-xs uppercase tracking-[0.22em] text-dluxo-bronze font-semibold">
          Sistema Visual &amp; Construtivo DLUXO
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl text-dluxo-sand">
          Linhas Exclusivas DLUXO
        </h1>
        <p className="text-sm sm:text-base text-dluxo-stone leading-relaxed">
          Em uma mesma residência, você pode combinar nossa linha autoral máxima nas
          áreas sociais com nossa linha racionalizada inteligente nas áreas de apoio —
          tudo sob uma única garantia e gestão técnica.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {LINES.map((line) => {
          const Icon = line.icon;
          return (
            <div
              key={line.title}
              className="rounded-3xl border border-white/10 bg-dluxo-charcoal p-7 sm:p-8 space-y-4 hover:border-dluxo-bronze/50 transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-wider text-dluxo-bronze font-bold">
                  {line.badge}
                </span>
                <Icon className="w-6 h-6 text-dluxo-bronze" />
              </div>
              <h2
                className="font-serif text-2xl sm:text-3xl text-dluxo-sand"
                dangerouslySetInnerHTML={{ __html: line.title }}
              />
              <p className="text-sm text-dluxo-stone leading-relaxed">
                {line.description}
              </p>
              <ul className="space-y-2 pt-3 border-t border-white/10 text-xs text-dluxo-sand/85">
                {line.specs.map((s, idx) => (
                  <li key={idx}>• {s}</li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="text-center pt-4">
        <Link
          href="/insight"
          className="inline-flex items-center gap-2 px-7 py-4 rounded-xl bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold uppercase tracking-wider hover:bg-dluxo-bronzeLight transition"
        >
          <Compass className="w-4 h-4" />
          Descobrir a Combinação Ideal para os Meus Ambientes
        </Link>
      </div>
    </div>
  );
}
