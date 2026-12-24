import { codigoAssinado } from "@/lib/orcamento-acesso";

/**
 * Confirmação do WhatsApp no orçamento grátis, sem login. O site mostra um código
 * ao cliente, ele manda esse código para o WhatsApp da dLuxo, e o Júnior avisa o
 * site de qual número veio. Desligada até o aviso do Júnior estar no ar.
 */
export const confirmacaoLigada = () => process.env.CONFIRMAR_WHATSAPP?.trim() === "true";

const FORMATO = /DLX-[0-9A-F]{8}/;

/** O código sai do próprio cadastro, então não precisa ser guardado. */
export const codigoDoCliente = (userId: string) => `DLX-${codigoAssinado("whatsapp", userId)}`;

export const acharCodigo = (texto: string) => texto.toUpperCase().match(FORMATO)?.[0] ?? null;
