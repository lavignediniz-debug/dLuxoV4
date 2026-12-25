/**
 * Tamanhos em que cada foto do site é gerada. Os menores são das miniaturas.
 * No celular, o "80vw" dos componentes é de propósito: a tela tem pontos de
 * sobra, e a foto fica mais leve sem perder nitidez.
 */
export const LARGURAS_MINIATURA = [160, 384];
export const LARGURAS_TELA = [640, 960, 1280, 1600];
export const LARGURAS = [...LARGURAS_MINIATURA, ...LARGURAS_TELA];
