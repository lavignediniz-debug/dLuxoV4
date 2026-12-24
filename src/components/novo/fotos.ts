import type { StaticImageData } from "next/image";
import aparador from "@/fotos/aparador.jpg";
import cabeceira from "@/fotos/cabeceira.jpg";
import closet from "@/fotos/closet.jpg";
import cozinhaAzul from "@/fotos/cozinhaazul.jpg";
import escritorio from "@/fotos/escritorio.jpg";
import estante from "@/fotos/estante.jpg";
import gourmet from "@/fotos/gourmet.jpg";
import jantarAzul from "@/fotos/jantarazul.jpg";
import living from "@/fotos/living.jpg";
import lounge from "@/fotos/lounge.jpg";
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
export const GABRIELA = "Foto: Gabriela Daltro";

export interface Obra {
  foto: StaticImageData;
  titulo: string;
  detalhe: string;
  credito: string | null;
}

// Obras aparecem sem o nome de quem assina o projeto nem do cliente: só com
// autorização prévia (decisão do Léo, 23/12/2026).
export const obra = (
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

export const VISITA = obra(reuniao, "Sala de reunião", "Mesa, paredes e forro em madeira");
