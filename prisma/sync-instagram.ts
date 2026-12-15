import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function syncRealInstagramAssets() {
  // 1. Atualiza WhatsApp real (+55 71 99232-9578) e @dluxomoveisplanejados
  await prisma.pricingConfig.updateMany({
    data: {
      whatsappOfficialNumber: "5571992329578",
      instagramHandle: "@dluxomoveisplanejados",
    },
  });

  // 2. Adiciona Flora MDF, Laca Acetinada PU e Metalon Fino ao Catálogo de Fornecedores DLUXO
  const extraSuppliers = [
    {
      category: "CHAPA_MDF",
      brand: "Flora MDF / Duratex / Arauco / Guararapes",
      modelName: "Painéis Madeirados & Texturas Naturais Homologadas 18mm",
      tier: "PADRAO_ALTO",
      technicalSummary:
        "Padrões amadeirados quentes e unicolores contemporâneos utilizados nos projetos assinados da DLUXO em Salvador.",
      applicationHint:
        "Ideal para livings, espaços gourmet e dormitórios com vedação integral nos 4 topos e ABS 1mm.",
      calcmeMaterialName: "Chapa MDF Flora/Duratex/Arauco 18mm",
      calcmeUnit: "un",
    },
    {
      category: "ACABAMENTO",
      brand: "Pintura & Acabamento Autoral DLUXO",
      modelName: "Laca Acetinada PU & Puxadores Usinados em CNC",
      tier: "UPGRADE_PREMIUM",
      technicalSummary:
        "Pintura poliuretânica acetinada sem emendas de fita, combinada com cavas, muxarabis vazados e puxadores esculpidos na própria peça.",
      applicationHint:
        "Recomendar quando o arquiteto especifica tons exclusivos (off-white, fendi, azul suave, verde oliva) ou portas sem puxador aparente.",
      calcmeMaterialName: "Acabamento Laca Acetinada PU / Usinagem Especial",
      calcmeUnit: "m²",
    },
    {
      category: "ACESSORIO",
      brand: "Serralheria Fina DLUXO",
      modelName: "Estruturas em Metalon com Pintura Eletrostática Integrada à Madeira",
      tier: "UPGRADE_PREMIUM",
      technicalSummary:
        "Perfis metálicos esbeltos soldados e acabados com precisão milimétrica para estantes divisórias, bares aéreos e ambientes corporativos.",
      applicationHint:
        "Excelente para estantes vazadas de living, adegas suspensas e escritórios executivos.",
      calcmeMaterialName: "Estrutura Serralheria Fina Metalon Pintura Eletrostatica",
      calcmeUnit: "m",
    },
  ];

  for (const sup of extraSuppliers) {
    const exists = await prisma.supplierCatalogItem.findFirst({
      where: { modelName: sup.modelName },
    });
    if (!exists) {
      await prisma.supplierCatalogItem.create({ data: sup });
    }
  }

  // 3. Substitui o Portfólio pelos 12 Projetos Reais Fotografados do @dluxomoveisplanejados
  await prisma.siteContentItem.deleteMany({ where: { section: "PORTFOLIO" } });

  const realProjects = [
    {
      section: "PORTFOLIO",
      title: "Living Autoral em Lâmina de Madeira Natural",
      slug: "living-lamina-natural-rogerio-menezes",
      subtitle:
        "Revestimento contínuo em lâmina de madeira natural valorizando veios orgânicos autênticos, aconchego e acabamento de alta costura.",
      category: "Living & Painéis Assinados",
      coverImage: "/portfolio/living-lamina-rogerio-menezes.jpg",
      bodyJson: JSON.stringify({
        area: "Projeto Assinado",
        architect: "Rogério Menezes (@rogeriomenezes)",
        location: "Salvador — BA",
        instagramUrl: "https://www.instagram.com/dluxomoveisplanejados/p/Dd_1VFKhBH_/",
        highlights: [
          "Casamento milimétrico de veios em lâmina de madeira natural",
          "Encontros limpos sem topos aparentes e iluminação arquitetônica",
          "Collab de destaque com o escritório Rogério Menezes",
        ],
      }),
    },
    {
      section: "PORTFOLIO",
      title: "Espaço Gourmet Amadeirado com Ilha Iluminada",
      slug: "espaco-gourmet-ilha-vr-arquitetura",
      subtitle:
        "Integração entre marcenaria amadeirada sob medida, torre de eletros embutida, cristaleira e iluminação linear quente.",
      category: "Cozinhas & Espaços Gourmet",
      coverImage: "/portfolio/gourmet-amadeirado-vr-arq.jpg",
      bodyJson: JSON.stringify({
        area: "Gourmet Completo",
        architect: "VR Arquitetura e Interiores (@vr_arqinteriores)",
        location: "Salvador — BA",
        instagramUrl: "https://www.instagram.com/dluxomoveisplanejados/p/Demrm3RhqF_/",
        highlights: [
          "Iluminação LED embutida valorizando nichos e bancada de pedra",
          "Proteção contra umidade e calor na zona de cocção e lavagem",
          "Alinhamento contínuo de frentes sem réguas largas de fechamento",
        ],
      }),
    },
    {
      section: "PORTFOLIO",
      title: "Gourmet & Jantar com Portas Vazadas e Tons Suaves",
      slug: "gourmet-vazado-fabiana-lessa",
      subtitle:
        "Armários superiores com usinagem vazada especial harmonizando laca/unicolor suave, madeira natural e ventilação permanente.",
      category: "Cozinhas & Espaços Gourmet",
      coverImage: "/portfolio/gourmet-vazado-fabiana-lessa.jpg",
      bodyJson: JSON.stringify({
        area: "Gourmet & Jantar",
        architect: "Arq. Fabiana Lessa (@fabianelessa1)",
        location: "Salvador — BA",
        instagramUrl: "https://www.instagram.com/dluxomoveisplanejados/p/DfsH--YGlni/",
        highlights: [
          "Portas com painéis vazados usinados em CNC sob desenho exclusivo",
          "Ferragens amortecidas silenciosas de alta durabilidade",
          "Harmonia entre tons neutros suaves e textura madeirada",
        ],
      }),
    },
    {
      section: "PORTFOLIO",
      title: "Gourmet Integrado ao Jardim com Gavetões na Ilha",
      slug: "gourmet-jardim-lais-galvao",
      subtitle:
        "Marcenaria em tons claros com puxadores discretos usinados e gavetões estruturais de extração total voltados para a área verde.",
      category: "Cozinhas & Espaços Gourmet",
      coverImage: "/portfolio/gourmet-ilha-lais-galvao.jpg",
      bodyJson: JSON.stringify({
        area: "Varanda & Gourmet",
        architect: "Laís Galvão Arquitetura (@laisgalvaoarq)",
        location: "Salvador — BA",
        instagramUrl: "https://www.instagram.com/dluxomoveisplanejados/reel/DgIeSUPhGjR/",
        highlights: [
          "Gavetões largos estruturados para louças e panelas pesadas",
          "Acabamento claro acetinado com proteção para área semi-aberta",
          "Puxadores discretos integrados ao desenho arquitetônico",
        ],
      }),
    },
    {
      section: "PORTFOLIO",
      title: "Living Contemporâneo em Tons Neutros & Luz Indireta",
      slug: "living-contemporaneo-caio-menezes",
      subtitle:
        "Painéis piso-teto, volumetria minimalista e rasgos luminosos planejados para valorizar a arquitetura de interiores.",
      category: "Living & Painéis Assinados",
      coverImage: "/portfolio/living-caio-menezes.jpg",
      bodyJson: JSON.stringify({
        area: "Living Integrado",
        architect: "Caio Menezes Arquitetura (@caiomenezesarquitetura)",
        location: "Salvador — BA",
        instagramUrl: "https://www.instagram.com/dluxomoveisplanejados/p/DcRd74gB042/",
        highlights: [
          "Engradamento traseiro estrutural isolando painéis da alvenaria",
          "Integração invisível de cabeamento de áudio, vídeo e drivers LED",
          "Execução milimétrica do piso ao forro de gesso",
        ],
      }),
    },
    {
      section: "PORTFOLIO",
      title: "Apê Curi no Itaigara — Living, Suíte Master & Office",
      slug: "ape-curi-itaigara-leela-arquitetura",
      subtitle:
        "Marcenaria completa integrando sala de estar, painel multifuncional e suíte master com aproveitamento total de cada centímetro.",
      category: "Residencial Completo",
      coverImage: "/portfolio/ape-curi-itaigara-leela.webp",
      bodyJson: JSON.stringify({
        area: "Apartamento Completo",
        architect: "Leela Arquitetura Criativa (@leelaarquitetura)",
        location: "Itaigara — Salvador/BA",
        instagramUrl: "https://www.instagram.com/leelaarquitetura/p/DPM0YxACv3X/",
        highlights: [
          "Obra executada no Itaigara em sintonia com construtora e arquitetura",
          "Painel de TV integrado à marcenaria da suíte master",
          "Vedação nos 4 topos e ferragens ocultas amortecidas",
        ],
      }),
    },
    {
      section: "PORTFOLIO",
      title: "Home Office Minimalista com Portas Invisíveis",
      slug: "home-office-portas-invisiveis-lis-machado",
      subtitle:
        "Portas mimetizadas, nichos leves e volumes arquitetônicos que parecem surgir da própria parede em silêncio visual.",
      category: "Suítes, Closets & Home Office",
      coverImage: "/portfolio/home-office-invisivel-lis-machado.jpg",
      bodyJson: JSON.stringify({
        area: "Home Office Autoral",
        architect: "Lis Machado Arquitetura (@lismachado.arq)",
        location: "Salvador — BA",
        instagramUrl: "https://www.instagram.com/lismachado.arq/reel/DUjFr5AAfKr/",
        highlights: [
          "Portas invisíveis alinhadas no mesmo plano com ferragens ocultas",
          "Prateleiras em 18mm/engrossadas dimensionadas para não selar com livros",
          "Passagem limpa de tomadas e conectividade oculta na bancada",
        ],
      }),
    },
    {
      section: "PORTFOLIO",
      title: "Corporativo Executivo: Estante em Metalon & Sala de Reunião",
      slug: "corporativo-metalon-sala-reuniao-arktetos",
      subtitle:
        "Serralheria fina em Metalon combinada à madeira natural e sala de reunião executiva com infraestrutura tecnológica embutida.",
      category: "Corporativo, Clínicas & Mostras",
      coverImage: "/portfolio/corporativo-metalon-arktetos.jpg",
      bodyJson: JSON.stringify({
        area: "Sede Corporativa",
        architect: "Arktetos (@arktetos)",
        location: "Caminho das Árvores / Salvador — BA",
        instagramUrl: "https://www.instagram.com/dluxomoveisplanejados/reel/DdqtsiHBYGx/",
        highlights: [
          "Estrutura metálica em Metalon integrada sem parafusos aparentes",
          "Painéis amadeirados acústicos na sala de conselho/reunião",
          "Alta resistência mecânica para rotina corporativa intensa",
        ],
      }),
    },
    {
      section: "PORTFOLIO",
      title: "Composição Laca Azul Contemporânea & Madeira Quente",
      slug: "laca-azul-madeira-mariana-almeida",
      subtitle:
        "Contraste sofisticado entre laca acetinada colorida sob medida e nichos amadeirados iluminados.",
      category: "Living & Painéis Assinados",
      coverImage: "/portfolio/laca-azul-mariana-almeida.jpg",
      bodyJson: JSON.stringify({
        area: "Interiores Assinado",
        architect: "Mariana Almeida Arquitetura (@marianalmeida.arq)",
        location: "Salvador — BA",
        instagramUrl: "https://www.instagram.com/dluxomoveisplanejados/p/DdKPrHCBuIN/",
        highlights: [
          "Acabamento acetinado uniforme em laca personalizada",
          "Encontros precisos entre caixaria colorida e nicho amadeirado",
          "Padrão executivo aplicado também em clínicas premium de saúde",
        ],
      }),
    },
    {
      section: "PORTFOLIO",
      title: "Engenharia Interna & Gavetões Equipados com Blum",
      slug: "engenharia-interna-ferragens-blum",
      subtitle:
        "O luxo que mora por dentro: divisores inteligentes de talheres, extração total silenciosa e ferragens austríacas Blum.",
      category: "Cozinhas & Espaços Gourmet",
      coverImage: "/portfolio/detalhe-interno-blum.jpg",
      bodyJson: JSON.stringify({
        area: "Detalhamento Interno",
        architect: "Engenharia Executiva DLUXO",
        location: "Salvador — BA",
        instagramUrl: "https://www.instagram.com/dluxomoveisplanejados/p/DfzzW0lBwjl/",
        highlights: [
          "Cinemática Blum com amortecimento progressivo e alta carga",
          "Organizadores internos sob medida para facas, temperos e louças",
          "Fita ABS 1mm e todos os 4 topos vedados contra umidade",
        ],
      }),
    },
    {
      section: "PORTFOLIO",
      title: "Lavabo & Banho Esculpido com Retroiluminação",
      slug: "lavabo-banho-retroiluminado-dluxo",
      subtitle:
        "Marcenaria suspensa para área úmida com iluminação indireta difusa, puxadores usinados e proteção hídrica.",
      category: "Suítes, Closets & Home Office",
      coverImage: "/portfolio/lavabo-iluminado.jpg",
      bodyJson: JSON.stringify({
        area: "Lavabo & Suíte",
        architect: "Execução Sob Medida DLUXO",
        location: "Salvador — BA",
        instagramUrl: "https://www.instagram.com/dluxomoveisplanejados/p/DfhRk0JBCOQ/",
        highlights: [
          "Disponível em MDF Hidrófugo, Compensado Naval Resinado ou Placa WFP",
          "Dobradiças em Aço Inox 304 imunes à oxidação e vapor",
          "Drivers de LED alocados em ponto ventilado de fácil manutenção",
        ],
      }),
    },
    {
      section: "PORTFOLIO",
      title: "Mostra Casas Conceito & Sublime Horto House (Triple A)",
      slug: "casas-conceito-sublime-horto-house",
      subtitle:
        "Presença comprovada na principal mostra de arquitetura da Bahia e nas áreas comuns do 1º residencial GBC Platina do Nordeste.",
      category: "Corporativo, Clínicas & Mostras",
      coverImage: "/portfolio/painel-ripado-porta-mimetizada.jpg",
      bodyJson: JSON.stringify({
        area: "Mostras & Empreendimentos",
        architect: "Mostra Casas Conceito / Grupo Prima & Acciona",
        location: "Horto Florestal & Salvador — BA",
        instagramUrl: "https://www.instagram.com/dluxomoveisplanejados/reel/Dan5t2AhC5v/",
        highlights: [
          "Execução de painéis ripados contínuos com portas mimetizadas 36mm",
          "Homologada por grandes incorporadoras e arquitetos de mostras na Bahia",
          "Capacidade produtiva para residências completas e áreas comuns de luxo",
        ],
      }),
    },
  ];

  await prisma.siteContentItem.createMany({ data: realProjects });

  // 4. Atualiza Fila do Instagram com pautas reais baseadas na auditoria do @dluxomoveisplanejados
  await prisma.instagramPostPlan.deleteMany();
  await prisma.instagramPostPlan.createMany({
    data: [
      {
        pillar: "OBRA_ASSINADA_COLLAB",
        format: "CARROSSEL",
        title: "Collab Resgatada: Apê Curi no Itaigara (@leelaarquitetura)",
        hook: "Quando a marcenaria integra Living, Home Office e Suíte Master sem desperdiçar um único milímetro.",
        caption:
          "No Apê Curi, no Itaigara, cada volume foi desenhado pela @leelaarquitetura e executado sob medida pela DLUXO para criar continuidade visual, conforto acústico e armazenamento inteligente.\n\nDestaque técnico: painéis com engradamento traseiro anti-umidade, fita ABS 1mm e vedação integral nos 4 topos.\n\nJá tem projeto assinado pelo seu arquiteto? Acesse o novo diagnóstico online DLUXO Insight no nosso site (link na bio) e descubra as faixas reais e dicas exclusivas para os seus ambientes.\n\nProjeto: @leelaarquitetura | Fotos: @gabriela.daltro | Marcenaria: @dluxomoveisplanejados",
        visualBriefing:
          "Usar as fotos profissionais de alta resolução já marcadas na aba Marcados (/portfolio/ape-curi-itaigara-leela.webp) + alinhar WhatsApp prévio com @leelaarquitetura para aceite imediato do Collab na 1ª hora.",
        ctaTarget: "DLUXO_INSIGHT",
        status: "APPROVED",
      },
      {
        pillar: "ENGENHARIA_SILENCIOSA",
        format: "REELS",
        title: "O Luxo que Mora por Dentro: Gavetões Blum + Blindagem WFP em Salvador",
        hook: "Por fora, dois orçamentos parecem iguais no 3D. Abra a gaveta e olhe por baixo da pia para entender a diferença.",
        caption:
          "Na DLUXO, unimos cinemática austríaca Blum de extração silenciosa com nossas opções exclusivas de blindagem contra umidade e maresia (MDF Hidrófugo, Compensado Naval Resinado e Placa WFP 100% impermeável) — custando 20% a 30% menos que franquias seriadas de shopping.\n\nTeste gratuitamente até 4 ambientes do seu projeto direto na tela do nosso novo site (link na bio).",
        visualBriefing:
          "Take 1: Abertura suave do gavetão Blum (/portfolio/detalhe-interno-blum.jpg). Take 2: Close no puxador usinado em CNC (/portfolio/puxador-usinado-cnc.jpg). Take 3: Demonstração do painel DLUXO Insight no celular.",
        ctaTarget: "DLUXO_INSIGHT",
        status: "SCHEDULED",
      },
      {
        pillar: "CORPORATIVO_CLINICAS",
        format: "REELS",
        title: "Salas de Reunião, Clínicas & Estantes em Metalon (@arktetos)",
        hook: "Seu escritório ou clínica em Salvador transmite o mesmo alto padrão do serviço que você entrega?",
        caption:
          "Marcenaria corporativa e para área de saúde exige precisão de cronograma, integração limpa de cabos/tecnologia e união impecável entre madeira e serralheria fina em Metalon.\n\nAgende uma reunião técnica rápida via Google Meet direto pelo nosso novo portal ou envie o projeto do seu arquiteto no DLUXO Insight.",
        visualBriefing:
          "Sequência rápida unindo a Estante em Metalon + Sala de Reunião Executiva assinadas pela @arktetos (/portfolio/corporativo-metalon-arktetos.jpg e /portfolio/sala-reuniao-arktetos.jpg).",
        ctaTarget: "GOOGLE_MEET",
        status: "APPROVED",
      },
      {
        pillar: "MARCENARIA_CLARA",
        format: "CARROSSEL",
        title: "Lâmina Natural, Laca Acetinada ou MDF Sincronizado: Onde investir e onde economizar?",
        hook: "Como manter a estética de mostra no seu projeto equilibrando o orçamento com inteligência?",
        caption:
          "Do living monumental em lâmina natural assinado por @rogeriomenezes à laca acetinada sob medida, nosso papel é guiar você (e apoiar seu arquiteto) na especificação ideal para cada ambiente da casa.\n\nNo novo portal DLUXO 2027 você explora nosso Showroom Virtual e analisa seu projeto sem compromisso.",
        visualBriefing:
          "Lâmina 1: Foto real do Living em Lâmina Natural (@rogeriomenezes). Lâmina 2: Laca Azul Suave (@marianalmeida.arq). Lâmina 3: Puxador Usinado CNC. Lâmina 4: Convite para o Showroom Virtual.",
        ctaTarget: "SHOWROOM_VIRTUAL",
        status: "DRAFT",
      },
    ],
  });

  console.log("Sincronização completa dos ativos reais do @dluxomoveisplanejados concluída!");
}

syncRealInstagramAssets()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
