import aparador from "@/fotos/aparador.jpg";
import azul from "@/fotos/azul.jpg";
import banho from "@/fotos/banho.jpg";
import blum from "@/fotos/blum.jpg";
import cabeceira from "@/fotos/cabeceira.jpg";
import cava from "@/fotos/cava.jpg";
import cozinha from "@/fotos/cozinha.jpg";
import cozinhaAzul from "@/fotos/cozinhaazul.jpg";
import curi from "@/fotos/curi.jpg";
import escritorio from "@/fotos/escritorio.jpg";
import estante from "@/fotos/estante.jpg";
import gavetas from "@/fotos/gavetas.jpg";
import gourmet from "@/fotos/gourmet.jpg";
import jantarAzul from "@/fotos/jantarazul.jpg";
import jardim from "@/fotos/jardim.jpg";
import living from "@/fotos/living.jpg";
import metalon from "@/fotos/metalon.jpg";
import painel from "@/fotos/painel.jpg";
import puxador from "@/fotos/puxador.jpg";
import recepcao from "@/fotos/recepcao.jpg";
import relevo from "@/fotos/relevo.jpg";
import torreAzul from "@/fotos/torreazul.jpg";

// Obras aparecem sem o nome de quem assina o projeto nem do cliente: só com
// autorização prévia (decisão do Léo, 23/12/2026).
const obra = (foto: typeof living, titulo: string, detalhe: string) => ({ foto, titulo, detalhe });

export type Obra = ReturnType<typeof obra>;

/** Sempre creditar a fotógrafa junto das fotos. */
export const CREDITO_FOTOS = "Fotos: Gabriela Daltro";

/** Portas do armário na abertura do site. */
export const PORTAS: Obra[] = [
  obra(cozinha, "Cozinha", "Portas deslizantes e nicho iluminado"),
  obra(gourmet, "Gourmet", "Ilha ripada e adega embutida"),
  obra(living, "Living", "Paredes e teto em lâmina natural"),
  obra(banho, "Banho", "Painel ripado com luz indireta"),
  obra(escritorio, "Escritório", "Estante em metalon, do chão ao teto"),
  obra(recepcao, "Recepção", "Parede inteira em relevo de madeira"),
];

/** Galeria da página inicial: cada linha fecha a largura toda. */
export const GALERIA: Obra[][] = [
  [
    obra(relevo, "Recepção de edifício", "Paredes em relevo e balcão iluminado"),
    obra(aparador, "Sala com bar embutido", "Painel de TV, nicho e gavetas"),
  ],
  [
    obra(cabeceira, "Suíte", "Cabeceira ripada"),
    obra(curi, "Apartamento no Itaigara", "Painel de TV e cristaleira"),
    obra(jantarAzul, "Cozinha integrada", "Armários azuis, do teto à bancada"),
  ],
  [
    obra(azul, "Laca azul e madeira", "Prateleiras sobre painel ripado"),
    obra(jardim, "Gourmet no jardim", "Bancada com pia e churrasqueira"),
    obra(gavetas, "Gavetas de cozinha", "Divisórias internas em madeira"),
  ],
];

/** Página de obras completa. */
export const OBRAS: Obra[] = [
  ...GALERIA.flat(),
  obra(living, "Living", "Paredes e teto em lâmina natural"),
  obra(metalon, "Lounge", "Estante em metalon e painéis de madeira"),
  obra(cozinhaAzul, "Cozinha azul", "Bancada suspensa e aéreos sem puxador"),
  obra(gourmet, "Espaço gourmet", "Ilha ripada e adega embutida"),
  obra(estante, "Estante iluminada", "Prateleiras com luz embutida"),
  obra(escritorio, "Escritório", "Estante em metalon, do chão ao teto"),
  obra(banho, "Banho", "Painel ripado com luz indireta"),
  obra(torreAzul, "Torre de cozinha", "Forno, nichos e porta alta"),
  obra(cozinha, "Cozinha", "Portas deslizantes e nicho iluminado"),
];

/** Pontos clicáveis do desenho técnico; x e y em % do desenho. */
export const CATEGORIAS = [
  { nome: "Usinagens especiais", foto: puxador, x: 19, y: 26, texto: "Puxadores cavados na própria porta, frisos e ripados, cortados em máquina CNC." },
  { nome: "Ferragens", foto: blum, x: 65.7, y: 60.5, texto: "Corrediças e dobradiças com amortecimento, como as da Blum. A gaveta abre inteira e fecha sem bater." },
  { nome: "Especiais", foto: painel, x: 84.1, y: 48, texto: "Painéis em relevo, portas que somem na parede e peças que não existem em catálogo." },
  { nome: "Orgânicos e curvas", foto: cava, x: 26.4, y: 25, texto: "Puxadores que ondulam, painéis e nichos em curva, seguindo o desenho do projeto." },
  { nome: "Metalon", foto: metalon, x: 68, y: 22.3, texto: "Estrutura fina de aço combinada com a madeira, para estantes e nichos leves." },
  { nome: "Laca", foto: azul, x: 29, y: 71, texto: "A cor que você escolher, com acabamento liso e uniforme." },
];

export const FOTO_VISITA = puxador;
