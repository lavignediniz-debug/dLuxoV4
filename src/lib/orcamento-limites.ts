// O que segura o envio é o tamanho, não a quantidade de ambientes. O Cloud Run
// recusa requisições acima de 32 MB e o base64 aumenta os arquivos em um terço.
export const LIMITE_TOTAL_MB = 18;
export const LIMITE_ARQUIVO_MB = 10;
export const PAGINAS_POR_PDF = 5;
export const ARQUIVOS_POR_AMBIENTE = 6;
// Teto contra abuso: acima disto orçamos os primeiros e avisamos.
export const AMBIENTES_POR_ENVIO = 12;
