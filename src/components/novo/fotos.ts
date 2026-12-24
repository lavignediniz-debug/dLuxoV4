import type { StaticImageData } from "next/image";
import aparador from "@/fotos/aparador.jpg";
import cabeceira from "@/fotos/cabeceira.jpg";
import cava from "@/fotos/cava.jpg";
import closet from "@/fotos/closet.jpg";
import cozinhaAzul from "@/fotos/cozinhaazul.jpg";
import escritorio from "@/fotos/escritorio.jpg";
import estante from "@/fotos/estante.jpg";
import ferragem from "@/fotos/ferragem.jpg";
import gavetas from "@/fotos/gavetas.jpg";
import gourmet from "@/fotos/gourmet.jpg";
import jantarAzul from "@/fotos/jantarazul.jpg";
import laca from "@/fotos/laca.jpg";
import living from "@/fotos/living.jpg";
import lounge from "@/fotos/lounge.jpg";
import metalon from "@/fotos/metalon.jpg";
import painel from "@/fotos/painel.jpg";
import painelTv from "@/fotos/paineltv.jpg";
import quarto from "@/fotos/quarto.jpg";
import recepcao from "@/fotos/recepcao.jpg";
import relevo from "@/fotos/relevo.jpg";
import reuniao from "@/fotos/reuniao.jpg";
import sala from "@/fotos/sala.jpg";
import torreAzul from "@/fotos/torreazul.jpg";
import varanda from "@/fotos/varanda.jpg";

// Crédito da fotógrafa, mostrado em cima de cada foto dela. Foto de outra
// origem entra com outro crédito, ou com null.
const GABRIELA = "Foto: Gabriela Daltro";

export interface Obra {
  foto: StaticImageData;
  titulo: string;
  detalhe: string;
  credito: string | null;
}

// Obras aparecem sem o nome de quem assina o projeto nem do cliente: só com
// autorização prévia (decisão do Léo, 23/12/2026).
const obra = (
  foto: StaticImageData,
  titulo: string,
  detalhe: string,
  credito: string | null = GABRIELA
): Obra => ({ foto, titulo, detalhe, credito });

/** Portas do armário na abertura do site. */
export const PORTAS: Obra[] = [
  obra(cozinhaAzul, "Cozinha", "Bancada suspensa e aéreos sem puxador"),
  obra(gourmet, "Gourmet", "Armários com adega embutida"),
  obra(lounge, "Lounge", "Estante em metalon e painéis de madeira"),
  obra(cabeceira, "Suíte", "Cabeceira ripada"),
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
    obra(living, "Sala de estar", "Painel de TV ripado, de parede a parede"),
    obra(jantarAzul, "Cozinha integrada", "Armários azuis, do teto à bancada"),
  ],
  [
    obra(quarto, "Quarto com estudo", "Escrivaninha com gaveteiro e prateleiras"),
    obra(varanda, "Varanda gourmet", "Bancada com pia e armário aéreo"),
    obra(torreAzul, "Torre de cozinha", "Em MDF azul, com forno, nichos e porta alta"),
  ],
];

/** Página de obras completa. */
export const OBRAS: Obra[] = [
  ...GALERIA.flat(),
  obra(lounge, "Lounge", "Estante em metalon e painéis de madeira"),
  obra(cozinhaAzul, "Cozinha azul", "Bancada suspensa e aéreos sem puxador"),
  obra(reuniao, "Sala de reunião", "Paredes e forro em madeira, com luz embutida"),
  obra(gourmet, "Canto do café", "Armários com adega embutida"),
  obra(painelTv, "Painel de TV", "Rack suspenso com portas ripadas"),
  obra(escritorio, "Escritório", "Estante em metalon, do chão ao teto"),
  obra(sala, "Sala compacta", "Painel com frisos, prateleira e rack suspenso"),
  obra(estante, "Estante iluminada", "Prateleiras com luz embutida"),
  obra(closet, "Armário da suíte", "Portas de correr e nicho para TV"),
];

/** Pontos clicáveis do desenho técnico; x e y em % do desenho. */
export const CATEGORIAS = [
  { ...obra(gavetas, "Usinagens especiais", "Puxadores cavados na própria porta, frisos e ripados, cortados em máquina CNC."), x: 19, y: 26 },
  { ...obra(ferragem, "Ferragens", "Puxadores de metal, corrediças e dobradiças com amortecimento, como as da Blum. A gaveta abre inteira e fecha sem bater."), x: 65.7, y: 60.5 },
  { ...obra(painel, "Especiais", "Painéis em relevo, portas que somem na parede e peças que não existem em catálogo."), x: 84.1, y: 48 },
  { ...obra(cava, "Orgânicos e curvas", "Puxadores que ondulam, painéis e nichos em curva, seguindo o desenho do projeto."), x: 26.4, y: 25 },
  { ...obra(metalon, "Metalon", "Estrutura fina de aço combinada com a madeira, para estantes e nichos leves."), x: 68, y: 22.3 },
  { ...obra(laca, "Laca", "A cor que você escolher, com acabamento liso e uniforme.", null), x: 29, y: 71 },
];

export const VISITA = obra(reuniao, "Sala de reunião", "Mesa, paredes e forro em madeira");
