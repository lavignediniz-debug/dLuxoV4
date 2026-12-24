import type { StaticImageData } from "next/image";
import aparador from "@/fotos/aparador.jpg";
import cabeceira from "@/fotos/cabeceira.jpg";
import cava from "@/fotos/cava.jpg";
import closet from "@/fotos/closet.jpg";
import cozinhaAzul from "@/fotos/cozinhaazul.jpg";
import cozinhaBancada from "@/fotos/cozinhabancada.jpg";
import cozinhaCorredor from "@/fotos/cozinhacorredor.jpg";
import cozinhaLarga from "@/fotos/cozinhalarga.jpg";
import escritorio from "@/fotos/escritorio.jpg";
import estante from "@/fotos/estante.jpg";
import ferragem from "@/fotos/ferragem.jpg";
import gavetas from "@/fotos/gavetas.jpg";
import gourmet from "@/fotos/gourmet.jpg";
import jantarAzul from "@/fotos/jantarazul.jpg";
import laca from "@/fotos/laca.jpg";
import lounge from "@/fotos/lounge.jpg";
import metalon from "@/fotos/metalon.jpg";
import aereo1 from "@/fotos/moveis/aereo1.jpg";
import aereo2 from "@/fotos/moveis/aereo2.jpg";
import aereo3 from "@/fotos/moveis/aereo3.jpg";
import arm2 from "@/fotos/moveis/arm2.jpg";
import banc1 from "@/fotos/moveis/banc1.jpg";
import banc2 from "@/fotos/moveis/banc2.jpg";
import baseCozinha from "@/fotos/moveis/base-cozinha.jpg";
import baseLiving from "@/fotos/moveis/base-living.jpg";
import baseQuarto from "@/fotos/moveis/base-quarto.jpg";
import cab2 from "@/fotos/moveis/cab2.jpg";
import cab3 from "@/fotos/moveis/cab3.jpg";
import gav1 from "@/fotos/moveis/gav1.jpg";
import gav2 from "@/fotos/moveis/gav2.jpg";
import gav4 from "@/fotos/moveis/gav4.jpg";
import mod1 from "@/fotos/moveis/mod1.jpg";
import mod2 from "@/fotos/moveis/mod2.jpg";
import mod3 from "@/fotos/moveis/mod3.jpg";
import nicho1 from "@/fotos/moveis/nicho1.jpg";
import nicho2 from "@/fotos/moveis/nicho2.jpg";
import nicho4 from "@/fotos/moveis/nicho4.jpg";
import ntv1 from "@/fotos/moveis/ntv1.jpg";
import ntv2 from "@/fotos/moveis/ntv2.jpg";
import rack1 from "@/fotos/moveis/rack1.jpg";
import rack2 from "@/fotos/moveis/rack2.jpg";
import rel2 from "@/fotos/moveis/rel2.jpg";
import torre1 from "@/fotos/moveis/torre1.jpg";
import torre2 from "@/fotos/moveis/torre2.jpg";
import painel from "@/fotos/painel.jpg";
import painelTv from "@/fotos/paineltv.jpg";
import quarto from "@/fotos/quarto.jpg";
import quartoBancada from "@/fotos/quartobancada.jpg";
import quartoRipado from "@/fotos/quartoripado.jpg";
import quartoTv from "@/fotos/quartotv.jpg";
import recepcao from "@/fotos/recepcao.jpg";
import relevo from "@/fotos/relevo.jpg";
import reuniao from "@/fotos/reuniao.jpg";
import sala from "@/fotos/sala.jpg";
import varanda from "@/fotos/varanda.jpg";
import { GABRIELA, obra, type Obra } from "./fotos";

/** Uma página de exemplos por categoria, em /exemplos/[slug]. */
export interface Categoria {
  slug: string;
  titulo: string;
  texto: string;
  fotos: Obra[];
}

export const EXEMPLOS: Categoria[] = [
  {
    slug: "cozinhas",
    titulo: "Cozinhas",
    texto: "Do apartamento compacto à varanda gourmet.",
    fotos: [
      obra(cozinhaLarga, "Cozinha azul", "Aéreos em duas fileiras, forno embutido e balcão suspenso"),
      obra(baseCozinha, "Cozinha em dois tons", "Torre azul com forno e balcão amadeirado"),
      obra(varanda, "Varanda gourmet", "Bancada com pia e armário aéreo"),
      obra(jantarAzul, "Cozinha integrada", "Armários azuis, do teto à bancada"),
      obra(gourmet, "Canto do café", "Armários com adega embutida"),
      obra(cozinhaCorredor, "Cozinha em linha", "Tudo em uma parede só"),
      obra(cozinhaBancada, "Bancada", "Forno e gavetões sob a pedra"),
      obra(cozinhaAzul, "Balcão suspenso", "Gavetões sem puxador"),
    ],
  },
  {
    slug: "dormitorios",
    titulo: "Dormitórios",
    texto: "Cabeceira, armário, bancada e TV no mesmo projeto.",
    fotos: [
      obra(baseQuarto, "Suíte", "Cabeceira ripada, bancada e armário com TV"),
      obra(cabeceira, "Cabeceira ripada", "Atrás da cama toda"),
      obra(quartoBancada, "Penteadeira", "Na continuação da cabeceira"),
      obra(quartoTv, "Armário com TV", "Prateleiras, gavetas e portas com espelho"),
      obra(quarto, "Quarto com estudo", "Escrivaninha com gaveteiro e prateleiras"),
      obra(closet, "Armário da suíte", "Portas de correr e nicho para TV"),
      obra(quartoRipado, "Ripado até o piso", "A cabeceira vira o painel da parede"),
    ],
  },
  {
    slug: "salas",
    titulo: "Salas",
    texto: "Painel, rack, bar e estante.",
    fotos: [
      obra(baseLiving, "Sala com bar embutido", "Painel de TV, nicho e gavetas"),
      obra(painelTv, "Painel de TV", "Rack suspenso com portas ripadas"),
      obra(aparador, "Bar embutido", "Nicho com fundo colorido e gavetas"),
      obra(sala, "Sala compacta", "Painel com frisos, prateleira e rack suspenso"),
      obra(lounge, "Lounge", "Estante em metalon e painéis de madeira"),
      obra(nicho4, "Entrada", "Banco com baú e prateleiras"),
    ],
  },
  {
    slug: "escritorios",
    titulo: "Escritórios e recepções",
    texto: "Para receber, reunir e trabalhar.",
    fotos: [
      obra(relevo, "Recepção de edifício", "Paredes em relevo e balcão iluminado"),
      obra(reuniao, "Sala de reunião", "Mesa, paredes e forro em madeira"),
      obra(escritorio, "Escritório", "Estante em metalon, do chão ao teto"),
      obra(recepcao, "Balcão da recepção", "Luz embutida em cima e embaixo"),
      obra(estante, "Estante iluminada", "Prateleiras com luz embutida"),
    ],
  },
  {
    slug: "usinagens",
    titulo: "Usinagens",
    texto: "Puxadores cavados na própria porta, frisos e ripados, cortados em máquina CNC.",
    fotos: [
      obra(gavetas, "Puxador cavado", "Aberto na própria frente da gaveta"),
      obra(rack1, "Portas ripadas", "Rack suspenso, com o ripado contínuo"),
      obra(cab2, "Ripado de perto", "Cabeceira da suíte"),
      obra(relevo, "Relevo", "Peças em alturas diferentes, na parede inteira"),
    ],
  },
  {
    slug: "organicos",
    titulo: "Orgânicos e curvas",
    texto: "Puxadores, painéis e nichos em curva, seguindo o desenho do projeto.",
    fotos: [obra(cava, "Puxador em curva", "Cavado de cima a baixo na porta")],
  },
  {
    slug: "metalon",
    titulo: "Metalon",
    texto: "Estrutura fina de aço combinada com a madeira, para estantes e nichos leves.",
    fotos: [
      obra(lounge, "Estante do lounge", "Metalon preto com nichos de madeira"),
      obra(metalon, "Vista de lado", "A mesma estante, aberta dos dois lados"),
      obra(escritorio, "Estante do escritório", "Do piso ao teto"),
    ],
  },
  {
    slug: "laca",
    titulo: "Laca",
    texto: "A cor que você escolher, com acabamento liso e uniforme.",
    fotos: [obra(laca, "Prateleiras azuis", "Sobre painel ripado", null)],
  },
  {
    slug: "ferragens",
    titulo: "Ferragens",
    texto: "Corrediças e dobradiças com amortecimento, como as da Blum. A gaveta abre inteira e fecha sem bater.",
    fotos: [
      obra(ferragem, "Puxador de metal", "Gaveteiro da escrivaninha"),
      obra(gav1, "Puxador de botão", "Gavetas da cozinha"),
      obra(rack2, "Rack suspenso", "Gavetas com puxador de aba"),
    ],
  },
  {
    slug: "especiais",
    titulo: "Especiais",
    texto: "Painéis em relevo, portas que somem na parede e peças que não existem em catálogo.",
    fotos: [
      obra(painel, "Parede em relevo", "Recepção de edifício"),
      obra(rel2, "Porta no painel", "A mesma madeira na porta e na parede"),
      obra(reuniao, "Forro em madeira", "Com a luz embutida"),
    ],
  },
];

/** Todas as fotos das marcações são dela. */
export const CREDITO_MARCACOES = GABRIELA;

/** Marcação na foto: abre ao lado o próprio móvel (primeira foto) e outros do mesmo tipo. */
export interface Marcacao {
  nome: string;
  /** Posição em % da foto. */
  x: number;
  y: number;
  /** No canto direito da foto, o rótulo abre para a esquerda. */
  rotuloAEsquerda?: boolean;
  fotos: Array<{ foto: StaticImageData; texto: string }>;
}

export interface AmbienteMarcado {
  nome: string;
  /** Página de exemplos deste ambiente. */
  slug: string;
  base: Obra;
  marcacoes: Marcacao[];
}

export const AMBIENTES_MARCADOS: AmbienteMarcado[] = [
  {
    nome: "Cozinha",
    slug: "cozinhas",
    base: obra(baseCozinha, "Cozinha", "Armários azuis e amadeirados"),
    marcacoes: [
      {
        nome: "Aéreos",
        x: 14,
        y: 33,
        fotos: [
          { foto: aereo1, texto: "Portas lisas em linha, em azul escuro" },
          { foto: aereo2, texto: "Duas fileiras de portas basculantes, sem puxador" },
          { foto: aereo3, texto: "Aéreo amadeirado na varanda gourmet" },
        ],
      },
      {
        nome: "Gaveteiro",
        x: 9,
        y: 63,
        fotos: [
          { foto: gav1, texto: "Gavetas com puxador de botão" },
          { foto: gav2, texto: "Gavetões da torre, com puxador na cor do móvel" },
          { foto: gavetas, texto: "Puxador cavado na própria frente" },
          { foto: gav4, texto: "Gavetões com abertura na sombra, sem puxador" },
        ],
      },
      {
        nome: "Balcão",
        x: 24,
        y: 73,
        fotos: [
          { foto: mod1, texto: "Balcão com portas e gavetas sob a pedra" },
          { foto: mod2, texto: "Balcão suspenso, com forno embutido" },
          { foto: mod3, texto: "Balcão com adega embutida" },
        ],
      },
      {
        nome: "Torre",
        x: 45,
        y: 52,
        fotos: [
          { foto: torre1, texto: "Torre com forno, micro-ondas, nichos e porta alta" },
          { foto: torre2, texto: "Forno embutido na altura da mão, gavetões embaixo" },
        ],
      },
      {
        nome: "Nichos",
        x: 74,
        y: 33,
        rotuloAEsquerda: true,
        fotos: [
          { foto: nicho1, texto: "Nichos abertos para os eletros e potes" },
          { foto: nicho2, texto: "Fundo em outra cor" },
          { foto: estante, texto: "Prateleiras com luz embutida" },
          { foto: nicho4, texto: "Banco com baú e prateleiras na entrada" },
        ],
      },
    ],
  },
  {
    nome: "Quarto",
    slug: "dormitorios",
    base: obra(baseQuarto, "Quarto", "Cabeceira ripada e armário"),
    marcacoes: [
      {
        nome: "Cabeceira",
        x: 20,
        y: 44,
        fotos: [
          { foto: cabeceira, texto: "Cabeceira ripada, atrás da cama toda" },
          { foto: cab2, texto: "O ripado visto de perto" },
          { foto: cab3, texto: "Cabeceira que desce até o piso" },
        ],
      },
      {
        nome: "Bancada",
        x: 15,
        y: 83,
        fotos: [
          { foto: banc1, texto: "Penteadeira na continuação da cabeceira" },
          { foto: banc2, texto: "Bancada suspensa com gavetas" },
          { foto: quarto, texto: "Escrivaninha com gaveteiro e prateleiras" },
        ],
      },
      {
        nome: "Armário",
        x: 73,
        y: 42,
        rotuloAEsquerda: true,
        fotos: [
          { foto: closet, texto: "Portas de correr, do piso ao teto" },
          { foto: arm2, texto: "Portas com espelho, nichos e gavetas" },
        ],
      },
      {
        nome: "Nicho da TV",
        x: 82,
        y: 28,
        rotuloAEsquerda: true,
        fotos: [
          { foto: ntv1, texto: "Nicho da TV dentro do armário" },
          { foto: ntv2, texto: "TV, prateleiras e gavetas no mesmo módulo" },
        ],
      },
    ],
  },
  {
    nome: "Living",
    slug: "salas",
    base: obra(baseLiving, "Living", "Painel de TV e bar"),
    marcacoes: [
      {
        nome: "Painel",
        x: 47,
        y: 37,
        fotos: [
          { foto: painelTv, texto: "Painel de parede a parede, com rack ripado" },
          { foto: sala, texto: "Painel com frisos, prateleira e rack" },
          { foto: painel, texto: "Parede inteira em relevo de madeira" },
        ],
      },
      {
        nome: "Rack",
        x: 59,
        y: 68,
        fotos: [
          { foto: rack1, texto: "Rack suspenso com portas ripadas" },
          { foto: rack2, texto: "Rack suspenso com nicho e gavetas" },
        ],
      },
      {
        nome: "Nicho do bar",
        x: 83,
        y: 30,
        rotuloAEsquerda: true,
        fotos: [
          { foto: nicho2, texto: "Nicho do bar, com fundo em outra cor" },
          { foto: estante, texto: "Prateleiras com luz embutida" },
          { foto: nicho4, texto: "Banco com baú e prateleiras na entrada" },
        ],
      },
      {
        nome: "Gaveteiro",
        x: 84,
        y: 79,
        rotuloAEsquerda: true,
        fotos: [
          { foto: gavetas, texto: "Puxador cavado na própria frente" },
          { foto: gav2, texto: "Gavetões com puxador na cor do móvel" },
          { foto: ferragem, texto: "Gaveteiro com puxador de metal" },
        ],
      },
    ],
  },
];
