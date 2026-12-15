"use client";

import { useState } from "react";
import Link from "next/link";
import { Sparkles, CheckCircle2, Compass, Layers } from "lucide-react";

interface HotspotItem {
  id: string;
  xPct: number;
  yPct: number;
  label: string;
  badge: string;
  detailPhoto: string;
  description: string;
  whyItMattersInSalvador: string;
}

interface ShowroomScene {
  id: string;
  name: string;
  architectCredit: string;
  bgPhoto: string;
  subtitle: string;
  hotspots: HotspotItem[];
}

const SCENES: ShowroomScene[] = [
  {
    id: "gourmet",
    name: "Gourmet & Cozinha de Alto Padrão",
    architectCredit: "Obra Real DLUXO · Projeto @vr_arqinteriores",
    bgPhoto: "/portfolio/gourmet-amadeirado-vr-arq.jpg",
    subtitle: "Blindagem hídrica, gavetões Blum e iluminação linear quente.",
    hotspots: [
      {
        id: "wfp",
        xPct: 32,
        yPct: 72,
        label: "Opção Gabinete em Placa WFP 18mm",
        badge: "100% Impermeável",
        detailPhoto: "/portfolio/cozinha-deslizante.jpg",
        description:
          "Núcleo polimérico celular expandido revestido em alta pressão: absorção de água inferior a 0,2% mesmo submerso, antichamas e 40% mais leve.",
        whyItMattersInSalvador:
          "Vazamentos de sifão, lavagens e maresia jamais estufam a estrutura sob a bancada de pedra.",
      },
      {
        id: "blum",
        xPct: 62,
        yPct: 60,
        label: "Engenharia Interna & Ferragens Blum",
        badge: "Cinemática Austríaca",
        detailPhoto: "/portfolio/detalhe-interno-blum.jpg",
        description:
          "Gavetões com extração total silenciosa, divisores inteligentes sob medida e dobradiças Inox 304 nas zonas úmidas.",
        whyItMattersInSalvador:
          "Suporta carga elevada de louças e panelas sem ceder e sem oxidar na orla baiana.",
      },
      {
        id: "usinado",
        xPct: 50,
        yPct: 28,
        label: "Puxadores Usinados & Portas Vazadas CNC",
        badge: "Usinagem Autoral",
        detailPhoto: "/portfolio/puxador-usinado-cnc.jpg",
        description:
          "Cavas ergonômicas e ventilação geométrica esculpidas na própria folha sem emendas aparentes.",
        whyItMattersInSalvador:
          "Liberdade total ao desenho do arquiteto — impossível em grades rígidas de lojas moduladas.",
      },
    ],
  },
  {
    id: "living",
    name: "Living em Lâmina Natural & Painéis",
    architectCredit: "Obra Real DLUXO · Projeto @rogeriomenezes",
    bgPhoto: "/portfolio/living-lamina-rogerio-menezes.jpg",
    subtitle: "Casamento contínuo de veios naturais, portas mimetizadas e laca.",
    hotspots: [
      {
        id: "lamina",
        xPct: 36,
        yPct: 44,
        label: "Lâmina de Madeira Natural Autêntica",
        badge: "Alta Costura",
        detailPhoto: "/portfolio/living-lamina-rogerio-menezes.jpg",
        description:
          "Folhas naturais selecionadas com paginação contínua de veios e toque orgânico acetinado.",
        whyItMattersInSalvador:
          "Valoriza livings monumentais com engessamento zero de medidas e engradamento traseiro anti-umidade (+30%).",
      },
      {
        id: "mimetizada",
        xPct: 68,
        yPct: 52,
        label: "Painel Ripado c/ Porta Mimetizada 36mm",
        badge: "Passagem Invisível",
        detailPhoto: "/portfolio/painel-ripado-porta-mimetizada.jpg",
        description:
          "Folha dupla estabilizada com desempenadores metálicos internos e dobradiças ocultas reguláveis em 3 eixos.",
        whyItMattersInSalvador:
          "Integra lavabos, cozinhas e corredores íntimos sem quebrar o ritmo arquitetônico da sala.",
      },
      {
        id: "laca",
        xPct: 24,
        yPct: 74,
        label: "Laca Acetinada PU & Cores Exclusivas",
        badge: "Toque Seda",
        detailPhoto: "/portfolio/laca-azul-mariana-almeida.jpg",
        description:
          "Pintura poliuretânica de alta resistência que elimina linhas de fita e permite qualquer tonalidade especificada pelo arquiteto.",
        whyItMattersInSalvador:
          "Selagem monolítica das faces e bordas com acabamento de galeria.",
      },
    ],
  },
  {
    id: "corporativo",
    name: "Corporativo, Metalon & Home Office",
    architectCredit: "Obras Reais DLUXO · @arktetos & @lismachado.arq",
    bgPhoto: "/portfolio/corporativo-metalon-arktetos.jpg",
    subtitle: "Serralheria fina integrada, acústica executiva e portas invisíveis.",
    hotspots: [
      {
        id: "metalon",
        xPct: 42,
        yPct: 42,
        label: "Serralheria Fina em Metalon + Madeira",
        badge: "Precisão Industrial",
        detailPhoto: "/portfolio/corporativo-metalon-arktetos.jpg",
        description:
          "Estruturas metálicas esbeltas com pintura eletrostática e encaixe milimétrico em prateleiras de 18mm/25mm.",
        whyItMattersInSalvador:
          "Divide ambientes corporativos e residenciais mantendo permeabilidade visual e leveza.",
      },
      {
        id: "reuniao",
        xPct: 72,
        yPct: 58,
        label: "Salas de Reunião & Conectividade Oculta",
        badge: "Padrão Executivo",
        detailPhoto: "/portfolio/sala-reuniao-arktetos.jpg",
        description:
          "Revestimentos de parede e mesas estruturadas com calhas ocultas de dados/energia e vedação nos 4 topos.",
        whyItMattersInSalvador:
          "Atende clínicas médicas, escritórios de advocacia e sedes empresariais no Caminho das Árvores e Itaigara.",
      },
      {
        id: "invisivel",
        xPct: 26,
        yPct: 70,
        label: "Volumes Minimalistas & 4 Topos Selados",
        badge: "Anti-Mofo Salvador",
        detailPhoto: "/portfolio/home-office-invisivel-lis-machado.jpg",
        description:
          "Todos os 4 topos selados (inclusive faces traseiras ocultas) + fita ABS 1mm nas frentes de uso diário.",
        whyItMattersInSalvador:
          "Protege documentos, livros e equipamentos contra a umidade soteropolitana.",
      },
    ],
  },
];

export default function ShowroomVirtualPage() {
  const [sceneIdx, setSceneIdx] = useState(0);
  const currentScene = SCENES[sceneIdx];
  const [selectedHotspot, setSelectedHotspot] = useState<HotspotItem>(
    SCENES[0].hotspots[0]
  );

  const handleSceneChange = (idx: number) => {
    setSceneIdx(idx);
    setSelectedHotspot(SCENES[idx].hotspots[0]);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <span className="text-xs uppercase tracking-[0.22em] text-dluxo-bronze font-semibold inline-flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5" />
            Showroom Virtual sobre Obras Reais DLUXO
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl text-dluxo-sand mt-2">
            Inspecione Nossa Engenharia por Dentro
          </h1>
          <p className="text-dluxo-stone mt-2 max-w-2xl">
            Clique nos pontos interativos sobre fotografias reais executadas pela DLUXO em
            Salvador para conhecer cada solução construtiva.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {SCENES.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => handleSceneChange(idx)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition border ${
                sceneIdx === idx
                  ? "bg-dluxo-bronze text-dluxo-obsidian border-dluxo-bronze"
                  : "bg-dluxo-charcoal text-dluxo-sand/80 border-white/10 hover:border-dluxo-bronze/40"
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* PALCO FOTOGRÁFICO REAL COM HOTSPOTS */}
        <div className="lg:col-span-8 rounded-3xl border border-dluxo-bronze/35 relative min-h-[480px] p-6 sm:p-8 flex flex-col justify-between overflow-hidden shadow-2xl bg-dluxo-obsidian">
          <img
            src={currentScene.bgPhoto}
            alt={currentScene.name}
            className="absolute inset-0 w-full h-full object-cover opacity-70 transition-all duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/60 pointer-events-none" />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
            <div className="glass-panel px-4 py-2 rounded-xl">
              <div className="text-[11px] text-dluxo-bronzeLight font-semibold">
                {currentScene.architectCredit}
              </div>
              <div className="font-serif text-xl text-dluxo-sand">{currentScene.name}</div>
            </div>
            <span className="text-xs text-dluxo-sand bg-black/65 px-3 py-1.5 rounded-full border border-white/15">
              Toque nos {currentScene.hotspots.length} pontos luminosos
            </span>
          </div>

          {currentScene.hotspots.map((spot, i) => {
            const active = selectedHotspot.id === spot.id;
            return (
              <button
                key={spot.id}
                onClick={() => setSelectedHotspot(spot)}
                style={{ left: `${spot.xPct}%`, top: `${spot.yPct}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 flex items-center gap-2 px-3.5 py-2 rounded-full border transition shadow-2xl ${
                  active
                    ? "bg-dluxo-bronze text-dluxo-obsidian border-dluxo-sand scale-105 font-bold"
                    : "bg-dluxo-obsidian/90 text-dluxo-sand border-dluxo-bronze hover:scale-105"
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${
                    active ? "bg-dluxo-obsidian text-dluxo-bronze" : "bg-dluxo-bronze text-dluxo-obsidian"
                  }`}
                >
                  {i + 1}
                </span>
                <span className="text-xs whitespace-nowrap hidden sm:inline">
                  {spot.label}
                </span>
              </button>
            );
          })}

          <div className="relative z-10 text-xs text-dluxo-sand/90 max-w-xl glass-panel px-4 py-3 rounded-xl">
            {currentScene.subtitle}
          </div>
        </div>

        {/* FICHA TÉCNICA COM ZOOM DE DETALHE REAL */}
        <div className="lg:col-span-4 glass-panel rounded-3xl p-6 sm:p-7 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="h-40 rounded-2xl overflow-hidden border border-white/10">
              <img
                src={selectedHotspot.detailPhoto}
                alt={selectedHotspot.label}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-dluxo-bronze/15 border border-dluxo-bronze/30 text-xs text-dluxo-bronzeLight font-semibold">
              <Layers className="w-3.5 h-3.5" />
              {selectedHotspot.badge}
            </div>

            <h2 className="font-serif text-2xl sm:text-3xl text-dluxo-sand leading-snug">
              {selectedHotspot.label}
            </h2>

            <p className="text-sm text-dluxo-sand/85 leading-relaxed">
              {selectedHotspot.description}
            </p>

            <div className="rounded-xl bg-dluxo-obsidian/80 border border-white/10 p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                <CheckCircle2 className="w-4 h-4" />
                Vantagem em Salvador / Bahia
              </div>
              <p className="text-xs text-dluxo-stone leading-relaxed">
                {selectedHotspot.whyItMattersInSalvador}
              </p>
            </div>
          </div>

          <Link
            href="/insight"
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-dluxo-bronze text-dluxo-obsidian font-bold text-xs uppercase tracking-wider hover:bg-dluxo-bronzeLight transition"
          >
            <Compass className="w-4 h-4" />
            Avaliar Meu Projeto no DLUXO Insight
          </Link>
        </div>
      </div>
    </div>
  );
}
