import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // 1. Pricing Config (Calibrado Salvador-BA: DLUXO 20% a 30% mais competitiva que Grifes Moduladas Tier 1)
  await prisma.pricingConfig.deleteMany();
  await prisma.pricingConfig.create({
    data: {
      label: "Tabela Salvador & RMS 2027 — Base Referência 18mm",
      m2MarcenariaSimples: 1380,
      m2MarcenariaMedia: 1890,
      m2DluxoAltoPadrao: 2350, // DLUXO = ~27% abaixo de 3220 (Grifes Moduladas Alto Padrão)
      m2LojaModuladoPadrao: 2290,
      m2LojaModuladoAltoPadrao: 3220,
      bandSpreadPct: 0.12,
      usefulSheetAreaM2: 4.9,
      maxFileSizeMb: 10,
      maxPdfPagesPerRoom: 5,
      maxTotalPdfPages: 12,
      googleMeetBookingUrl: "https://meet.google.com/new",
      whatsappOfficialNumber: "557135612267",
      instagramHandle: "@dluxomoveisplanejados",
      isActive: true,
    },
  });

  // 2. Regiões Atendidas (Salvador, Caminho das Árvores 41820-420, Lauro de Freitas e Litoral Norte)
  await prisma.allowedRegion.deleteMany();
  await prisma.allowedRegion.createMany({
    data: [
      {
        label: "Salvador — Caminho das Árvores, Pituba, Horto, Vitória, Barra e Capital Geral",
        city: "Salvador",
        uf: "BA",
        cepStart: "40000000",
        cepEnd: "42699999",
        regionalMultiplier: 1.0,
        isActive: true,
      },
      {
        label: "Lauro de Freitas — Vilas do Atlântico, Busca Vida e Estrada do Coco",
        city: "Lauro de Freitas",
        uf: "BA",
        cepStart: "42700000",
        cepEnd: "42799999",
        regionalMultiplier: 1.0,
        isActive: true,
      },
      {
        label: "Camaçari / Litoral Norte — Alphaville Litoral Norte, Guarajuba e Praia do Forte",
        city: "Camaçari / Litoral Norte",
        uf: "BA",
        cepStart: "42800000",
        cepEnd: "42899999",
        regionalMultiplier: 1.04,
        isActive: true,
      },
    ],
  });

  // 3. Catálogo Aberto de Fornecedores Homologados DLUXO (Liberdade total para o Agente IA)
  await prisma.supplierCatalogItem.deleteMany();
  await prisma.supplierCatalogItem.createMany({
    data: [
      {
        category: "SUBSTRATO_NAVAL",
        brand: "Tecnologia WFP",
        modelName: "Placa WFP (Waterproof Fireproof Panel) 18mm",
        tier: "UPGRADE_PREMIUM",
        technicalSummary:
          "Núcleo polimérico celular de alta densidade 100% impermeável à água (<0,2% inchamento), autoextinguível (antichamas), 40% mais leve e imune a cupins, mofo e maresia.",
        applicationHint:
          "Indicar para gabinetes inferiores de cozinha, gourmet, áreas de serviço, banheiros e imóveis de orla/praia.",
        calcmeMaterialName: "Chapa WFP Impermeavel Naval 18mm",
        calcmeUnit: "un",
      },
      {
        category: "SUBSTRATO_NAVAL",
        brand: "Naval Homologado DLUXO",
        modelName: "Compensado Naval Resinado Revestido 18mm",
        tier: "UPGRADE_PREMIUM",
        technicalSummary:
          "Lâminas selecionadas prensadas com resina fenólica naval à prova d'água e altíssima resistência mecânica a peso e arrancamento de parafuso.",
        applicationHint:
          "Excelente para bases estruturais de pias pesadas, bancadas gourmet e áreas de lavagem intensa.",
        calcmeMaterialName: "Chapa Compensado Naval Resinado 18mm",
        calcmeUnit: "un",
      },
      {
        category: "SUBSTRATO_NAVAL",
        brand: "Duratex / Arauco / Guararapes",
        modelName: "MDF Ultra / Hidrófugo Resistente à Umidade 18mm",
        tier: "PADRAO_ALTO",
        technicalSummary:
          "Painel de alta densidade com resina especial contra umidade relativa elevada e vapor eventual, com proteção antimicrobiana.",
        applicationHint:
          "Primeiro degrau obrigatório de proteção em áreas úmidas quando o cliente busca equilíbrio entre proteção e investimento.",
        calcmeMaterialName: "Chapa MDF Ultra Hidrofugo 18mm",
        calcmeUnit: "un",
      },
      {
        category: "CHAPA_MDF",
        brand: "Duratex / Arauco / Guararapes",
        modelName: "MDF 15mm Branco TX / Chess (Caixaria Interna Racionalizada)",
        tier: "RACIONALIZACAO",
        technicalSummary:
          "Melamina de alta resistência a riscos para corpos internos não aparentes, combinada obrigatoriamente com fundo 6mm e portas/prateleiras/tamponamentos em 18mm.",
        applicationHint:
          "Recomendar quando o cliente deseja reduzir custo mantendo o mesmo visual externo e durabilidade estrutural.",
        calcmeMaterialName: "Chapa MDF Branco TX 15mm",
        calcmeUnit: "un",
      },
      {
        category: "CHAPA_MDF",
        brand: "Duratex / Arauco / Guararapes",
        modelName: "Linhas Madeiradas & Unicolores Matte/Trama 18mm",
        tier: "PADRAO_ALTO",
        technicalSummary:
          "Texturas sincronizadas (Nogueira, Freijó, Carvalho, Cinza Sagrado, Velluto) em 18mm integral com fitamento obrigatório nos 4 topos e ABS 1mm externo.",
        applicationHint: "Base padrão de alto padrão DLUXO para frentes, painéis, prateleiras e tamponamentos.",
        calcmeMaterialName: "Chapa MDF Madeirado/Unicolor Premium 18mm",
        calcmeUnit: "un",
      },
      {
        category: "CHAPA_MDF",
        brand: "Guararapes / Duratex / Artesanal DLUXO",
        modelName: "Linhas Cristallo, Metalizadas, Lâmina Natural & Curvas CNC",
        tier: "UPGRADE_PREMIUM",
        technicalSummary:
          "Superfícies de brilho espelhado, toque acetinado antidigital ou lâmina natural de madeira com possibilidade de conformação curva em CNC e meia-esquadria 45°.",
        applicationHint: "Indicar para livings, halls sociais, painéis protagonistas e mobiliário autoral.",
        calcmeMaterialName: "Chapa MDF Especial / Lamina 18mm",
        calcmeUnit: "un",
      },
      {
        category: "CORREDICA",
        brand: "FGVTN / FGV",
        modelName: "Corrediça Telescópica Larga Reforçada 45kg/65kg c/ Amortecedor",
        tier: "RACIONALIZACAO",
        technicalSummary:
          "Extração total por esferas de aço com fechamento suave, alta capacidade de carga e ótima relação custo-benefício.",
        applicationHint: "Boa alternativa econômica para áreas técnicas, despensas, lavanderias ou quartos secundários.",
        calcmeMaterialName: "Corrediça Telescópica Larga c/ Amortecedor 45KG FGV",
        calcmeUnit: "un",
      },
      {
        category: "CORREDICA",
        brand: "FGVTN / Hettich",
        modelName: "Corrediça Oculta (Invisível) Extração Total c/ Amortecimento 35kg",
        tier: "PADRAO_ALTO",
        technicalSummary:
          "Ferragem totalmente embutida sob a gaveta (sem trilho aparente nas laterais ao abrir), deslize silencioso e regulagem 3D.",
        applicationHint: "Padrão recomendado DLUXO para suítes, closets, banheiros e cozinhas de alto padrão.",
        calcmeMaterialName: "Corrediça Invisível Abertura Total c/ Amortecedor 35Kg",
        calcmeUnit: "un",
      },
      {
        category: "CORREDICA",
        brand: "Blum / Hafele",
        modelName: "Corrediça Invisível Blum Movento / Tandem ou Gaveta Metálica Slim Box",
        tier: "UPGRADE_PREMIUM",
        technicalSummary:
          "Cinemática austríaca/alemã sincronizada de altíssima precisão para gavetões largos e pesados, opção de abertura por toque (Tip-On Blumotion) ou laterais metálicas ultrafinas.",
        applicationHint: "Upgrade máximo para gavetões de panelas gourmet, ilhas centrais e closets master.",
        calcmeMaterialName: "Corrediça Invisível Blum Extração Total Premium",
        calcmeUnit: "un",
      },
      {
        category: "DOBRADICA",
        brand: "FGVTN / Blum / Hafele",
        modelName: "Dobradiça Inox 304 com Amortecedor Integrado",
        tier: "PADRAO_ALTO",
        technicalSummary:
          "Aço inoxidável austenítico 304 resistente à oxidação severa provocada pela maresia de Salvador e vapor de áreas molhadas.",
        applicationHint:
          "Obrigatória em cozinhas, áreas gourmet, banheiros e apartamentos de orla (Vitória, Barra, Pituba, Litoral Norte).",
        calcmeMaterialName: "Dobradiça Inox 304 c/ Amortecedor",
        calcmeUnit: "un",
      },
      {
        category: "DOBRADICA",
        brand: "Hafele / Blum / Italiana",
        modelName: "Dobradiça Oculta Invisível 3D para Portas Mimetizadas 36mm",
        tier: "UPGRADE_PREMIUM",
        technicalSummary:
          "Embutida dentro do topo da porta e do batente, invisível quando fechada, com ajuste milimétrico em 3 eixos para alinhamento contínuo com painéis de parede.",
        applicationHint: "Indispensável em portas de passagem mimetizadas em livings, lavabos e suítes.",
        calcmeMaterialName: "Dobradiça Oculta 3D p/ Porta Mimetizada",
        calcmeUnit: "un",
      },
      {
        category: "ARTICULADOR",
        brand: "Blum / Hafele / FGVTN",
        modelName: "Articuladores Mecânicos Progressivos & Bi-Fold (Aventos / Free Fold)",
        tier: "UPGRADE_PREMIUM",
        technicalSummary:
          "Substitui pistões a gás comuns (que perdem pressão em 1–2 anos) por sistema mecânico calibrado que para a porta basculante em qualquer altura sem bater no gesso.",
        applicationHint: "Excelente upgrade ergonômico para armários aéreos superiores de cozinhas e varandas gourmet.",
        calcmeMaterialName: "Articulador Basculante Mecânico Progressivo Premium",
        calcmeUnit: "un",
      },
      {
        category: "DESLIZANTE",
        brand: "Rometal / Hafele",
        modelName: "Sistemas Deslizantes Apoiados com Rolamento Blindado e Antidescarrilamento",
        tier: "RACIONALIZACAO",
        technicalSummary:
          "Sustentação segura na base para portas até 60kg com molas antidescarrilamento e fácil manutenção.",
        applicationHint: "Opção inteligente de economia para guarda-roupas retos onde o trilho inferior embutido atende bem.",
        calcmeMaterialName: "Kit Sistema Deslizante Base Blindado c/ Antidescarrilamento",
        calcmeUnit: "un",
      },
      {
        category: "DESLIZANTE",
        brand: "Rometal / Hafele / Cinex",
        modelName: "Sistemas Suspensos Ocultos, Passagem Amortecida e Coplanares",
        tier: "UPGRADE_PREMIUM",
        technicalSummary:
          "Trilhos e roldanas totalmente ocultos sem trilho no piso (em passagens) ou fechamento alinhado no mesmo plano (coplanar) com amortecimento duplo abertura/fechamento.",
        applicationHint: "Indicar quando o projeto pede estética minimalista limpa em closets, home theaters e divisórias.",
        calcmeMaterialName: "Kit Sistema Porta de Correr Suspenso Oculto c/ Amortecedor",
        calcmeUnit: "un",
      },
      {
        category: "ACESSORIO",
        brand: "Jomer / Blum Ambia-Line",
        modelName: "Aramados em Aço Inox 304 / Carbono Matte & Divisores Aveludados",
        tier: "UPGRADE_PREMIUM",
        technicalSummary:
          "Porta-temperos ocultos, lixeiras embutidas duplas, escorredores aéreos em Inox 304 (garantia anticorrosão) e colmeias organizadoras de joias.",
        applicationHint: "Sugerir conforme o uso funcional específico do ambiente (cozinha gourmet ou penteadeira/closet).",
        calcmeMaterialName: "Acessorio Organizador / Aramado Inox Homologado",
        calcmeUnit: "un",
      },
    ],
  });

  // 4. Inteligência Competitiva de Salvador (Estudada em profundidade)
  await prisma.competitorProfile.deleteMany();
  await prisma.competitorProfile.createMany({
    data: [
      {
        name: "Bontempo / Florense / Ornare (Tier 1 Ultra-Luxo — Caminho das Árvores & Barra)",
        marketCategory: "MODULADO_LUXO",
        neighborhood: "Caminho das Árvores / Al. das Espatódeas / Barra",
        strengths:
          "Showrooms monumentais, forte presença em mostras, lacas/acabamentos industriais exclusivos e garantia de fábrica de 5 anos.",
        limitationsVsDluxo:
          "Sobrecusto de 25% a 45% em royalties, aluguel de vitrine e frete RS->BA (~3.000 km). Reposição demorada (25–45 dias) e ausência de chapas WFP/Compensado Naval.",
        typicalPriceDeltaPct: 34,
      },
      {
        name: "Todeschini Ateliê / Dell Anno / Evviva / Dalmóbile / Finger (Tier 2 Premium — Espatódeas)",
        marketCategory: "MODULADO_LUXO",
        neighborhood: "Alameda das Espatódeas / Al. dos Umbuzeiros",
        strengths:
          "Tradição fabril sólida, linhas contemporâneas integradas à arquitetura e bom controle industrial de pintura e borda.",
        limitationsVsDluxo:
          "Muitas linhas utilizam MDP em caixarias internas; dependem de grades industriais do Sul e equipes terceirizadas de montagem local.",
        typicalPriceDeltaPct: 24,
      },
      {
        name: "Italínea / Favorita / Simonetto / Multimarcas (Modulado Padrão)",
        marketCategory: "MODULADO_PADRAO",
        neighborhood: "Shoppings e Avenidas Comerciais de Salvador/RMS",
        strengths: "Parcelamento longo de loja e padronização básica para apartamentos compactos.",
        limitationsVsDluxo:
          "Modulação rígida que gera réguas largas de fechamento lateral/superior perdendo espaço interno, fundos finos de 3mm e ferragens de entrada.",
        typicalPriceDeltaPct: -4,
      },
      {
        name: "Marcenarias Médias Locais (ModerPlan, Fixa, Delare, LR, Jonatas e similares na RMS)",
        marketCategory: "MEDIA",
        neighborhood: "Lauro de Freitas / Simões Filho / Salvador",
        strengths:
          "Atendimento local direto, uso honesto de MDF Duratex/Arauco/Guararapes (caixa 15mm / frentes 18mm) em móveis retos convencionais.",
        limitationsVsDluxo:
          "Limitações de engenharia e maquinário CNC em curvas de raio curto, meia-esquadria 45° extensa, portas mimetizadas 36mm e forros estruturados.",
        typicalPriceDeltaPct: -15,
      },
      {
        name: "Marcenarias Simples / Artesanais Informais",
        marketCategory: "SIMPLES",
        neighborhood: "Pulverizadas em bairros de Salvador e RMS",
        strengths: "Menor desembolso inicial aparente no papel.",
        limitationsVsDluxo:
          "Deixam topos ocultos sem fita (estufam e mofam na umidade de Salvador), usam prateleiras de 15mm que selam no vão, sem desempenadores e alto risco de atraso.",
        typicalPriceDeltaPct: -36,
      },
    ],
  });

  // 5. Conteúdo Rico Inicial do Portal DLUXO 2027
  await prisma.siteContentItem.deleteMany();
  await prisma.siteContentItem.createMany({
    data: [
      {
        section: "PORTFOLIO",
        title: "Hall Social Monumental — Edifício Corredor da Vitória",
        slug: "hall-social-corredor-da-vitoria",
        subtitle: "Forro estruturado em Nogueira 25mm, rasgo luminoso linear, meias-esquadrias 45° e portais curvos CNC R=15cm.",
        category: "Corporativo & Halls de Luxo",
        bodyJson: JSON.stringify({
          area: "25,6 m²",
          location: "Corredor da Vitória — Salvador/BA",
          highlights: [
            "100% executado com encontros em bisotê 45° sem topos aparentes",
            "Laterais curvas verticais conformadas em CNC com raio exato de 15 cm",
            "Forro suspenso estruturado com tirantes metálicos e barroteamento técnico",
          ],
        }),
      },
      {
        section: "PORTFOLIO",
        title: "Suíte Master & Closet Integrado em U",
        slug: "suite-master-closet-integrado",
        subtitle: "MDF Areia 18mm integral, portas altas de 2,47m com desempenadores ocultos, penteadeira com vidro temperado e passagem suspensa amortecida.",
        category: "Suítes & Closets",
        bodyJson: JSON.stringify({
          area: "22,0 m²",
          location: "Horto Florestal — Salvador/BA",
          highlights: [
            "Portas piso-teto de 2,47m estabilizadas com desempenadores embutidos",
            "Corrediças invisíveis de extração total e divisórias aveludadas para joias",
            "Divisória arquitetônica com engradamento traseiro anti-umidade (+30%)",
          ],
        }),
      },
      {
        section: "PORTFOLIO",
        title: "Living Pé-Direito Duplo, Bar Gourmet & Portas Mimetizadas",
        slug: "living-gourmet-portas-mimetizadas",
        subtitle: "Painel frisado de 5,67m de altura, cristaleira iluminada em alumínio e vidro e 3 portas de passagem mimetizadas em 36mm.",
        category: "Cozinhas, Gourmet & Living",
        bodyJson: JSON.stringify({
          area: "38,4 m²",
          location: "Alphaville — Salvador/BA",
          highlights: [
            "Gabinete gourmet blindado com Placa WFP 100% à prova d'água e dobradiças Inox 304",
            "Portas mimetizadas de 36mm com dobradiças ocultas reguláveis em 3 eixos",
            "Prateleiras flutuantes engrossadas com suportes estruturais invisíveis",
          ],
        }),
      },
      {
        section: "BLOG_POST",
        title: "Por que fechar e medir a marcenaria na Pré-Pintura economiza dinheiro e evita dor de cabeça?",
        slug: "estagio-ideal-obra-pre-pintura",
        subtitle: "Entenda por que atropelar a medição com a obra bruta em andamento é o erro nº 1 em reformas de alto padrão.",
        category: "Guia de Obra",
        bodyJson: JSON.stringify({
          readTime: "4 min",
          takeaways: [
            "Com contrapiso, reboco, marmoraria e forro de gesso já prontos, as medidas reais não sofrem desvios de centímetros.",
            "Medir e fabricar na fase de pré-pintura evita que o pó abrasivo de gesso e cimento contamine amortecedores hidráulicos.",
            "Deixar apenas a última demão fina de tinta para após a montagem garante arremate impecável entre móvel e parede.",
          ],
        }),
      },
      {
        section: "BLOG_POST",
        title: "Maresia e Umidade em Salvador: MDF Hidrófugo, Compensado Naval Resinado ou Placa WFP?",
        slug: "maresia-umidade-salvador-wfp-naval",
        subtitle: "Comparativo técnico honesto dos 3 substratos que protegem cozinhas, banheiros e imóveis de praia na Bahia.",
        category: "Materiais & Engenharia",
        bodyJson: JSON.stringify({
          readTime: "5 min",
          takeaways: [
            "MDF Hidrófugo resiste ao vapor e umidade do ar, mas ainda contém fibras de madeira.",
            "Compensado Naval Resinado entrega resistência estrutural pesada com cola fenólica naval.",
            "Placa WFP é 100% polimérica e impermeável (<0,2% inchamento), antichamas e imune a cupins e mofo.",
          ],
        }),
      },
      {
        section: "BLOG_POST",
        title: "O Segredo Invisível dos 4 Topos Fitados: Onde as marcenarias pequenas pecam",
        slug: "segredo-4-topos-fitados-abs-1mm",
        subtitle: "Como o MDF cru escondido atrás do armário absorve umidade da parede e estufa seu móvel de dentro para fora.",
        category: "Marcenaria Clara",
        bodyJson: JSON.stringify({
          readTime: "3 min",
          takeaways: [
            "Fita ABS de 1mm nas portas e tamponamentos externos protege contra impactos diários.",
            "Selar todos os 4 topos (inclusive os ocultos contra parede e piso) bloqueia a entrada de vapor e fungos.",
            "Sempre exija essa especificação por escrito no memorial descritivo antes de comparar orçamentos.",
          ],
        }),
      },
    ],
  });

  // 6. Pautas Iniciais do Esquadrão de Agentes do Instagram DLUXO 2027
  await prisma.instagramPostPlan.deleteMany();
  await prisma.instagramPostPlan.createMany({
    data: [
      {
        pillar: "MARCENARIA_CLARA",
        format: "REELS",
        title: "Teste Real na Água: MDF Comum vs. Placa WFP em Cozinhas de Salvador",
        hook: "Seu armário de pia estufou em menos de 2 anos? Não foi azar — foi erro de material.",
        caption:
          "No clima úmido de Salvador, especificar o substrato certo embaixo da bancada muda tudo.\n\nNa DLUXO, além do MDF Hidrófugo e do Compensado Naval Resinado, trabalhamos com a tecnologia WFP (Waterproof Fireproof Panel): 100% impermeável, imune a cupins e mofo, e 40% mais leve.\n\nJá tem planta e 3D do seu arquiteto? Analise gratuitamente até 4 ambientes no nosso diagnóstico online DLUXO Insight (link na bio) e descubra onde blindar seu projeto.",
        visualBriefing:
          "Cena 1 (0–3s): Close em amostra de chapa WFP mergulhada em recipiente de vidro com água cristalina vs. topo de MDF comum inchado. Cena 2 (4–12s): Corte mostrando leveza e acabamento melamínico impecável com fita ABS 1mm. Cena 3 (13–20s): Tela do DLUXO Insight no celular mostrando o alerta hídrico automático.",
        ctaTarget: "DLUXO_INSIGHT",
        status: "APPROVED",
      },
      {
        pillar: "DICA_OBRA_SALVADOR",
        format: "CARROSSEL",
        title: "O Erro de Ansiedade na Obra: Quando medir sua marcenaria?",
        hook: "Fechar a medição fina com pedreiro e gesseiro ainda na obra pode custar caro no seu acabamento.",
        caption:
          "Sabemos que a ansiedade de mudar é grande, mas marcenaria de precisão milimétrica exige o momento exato de obra: pedras instaladas, gesso fechado e parede em fase de PRÉ-PINTURA.\n\nArraste para o lado e entenda como planejar o cronograma perfeito sem réguas largas de improviso. Quer analisar seu projeto agora mesmo? Acesse o DLUXO Insight no site.",
        visualBriefing:
          "Lâmina 1: Capa editorial grafite e bronze. Lâmina 2: O que dá errado medindo na obra bruta. Lâmina 3: A regra de ouro da Pré-Pintura. Lâmina 4: Comparativo encaixe milimétrico DLUXO vs. régua de fechamento de modulado. Lâmina 5: Chamada para o DLUXO Insight.",
        ctaTarget: "DLUXO_INSIGHT",
        status: "SCHEDULED",
      },
      {
        pillar: "BASTIDORES_ENGENHARIA",
        format: "CARROSSEL",
        title: "Por que um projeto na DLUXO custa 20% a 30% menos que franquias de luxo entregando mais sob medida?",
        hook: "Para onde vai o seu dinheiro quando você compra móveis de alto padrão em Salvador?",
        caption:
          "No eixo do Caminho das Árvores, grandes franquias embutem royalties fabris, frete de 3.000 km do Sul e reposição de 40 dias no valor final.\n\nNa DLUXO, 100% do seu investimento vai para engenharia sob medida real (curvas CNC, meia-esquadria 45°, 4 topos fitados e ferragens de ponta) com agilidade local.\n\nCompare as 5 faixas reais do mercado de Salvador para o seu projeto diretamente no nosso site.",
        visualBriefing:
          "Infográfico elegante comparando destino do investimento: Franquia Seriada vs. Marcenaria Arquitetônica Local DLUXO.",
        ctaTarget: "SHOWROOM_VIRTUAL",
        status: "DRAFT",
      },
    ],
  });

  console.log("Seed DLUXO 2027 concluído com sucesso!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
