// Orçamento grátis: um ambiente por pessoa a cada 30 dias. Os limites de
// arquivo seguram o custo da leitura pela IA e o tamanho da requisição.
export const LIMITE_ARQUIVO_MB = 10;
export const LIMITE_TOTAL_MB = 18;
export const ARQUIVOS_POR_ORCAMENTO = 3;
/**
 * Um projeto executivo de um ambiente passa fácil de 10 páginas: o que limita é
 * o tamanho do arquivo. Este teto, somando todos os PDFs, só barra o caderno da
 * casa inteira (cada página custa cerca de 1.100 tokens de leitura).
 */
export const PAGINAS_POR_ORCAMENTO = 30;
