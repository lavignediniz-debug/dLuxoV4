export const WHATSAPP_NUMERO = "5571992329578";
export const WHATSAPP_EXIBICAO = "(71) 99232-9578";
export const INSTAGRAM = "dluxomoveisplanejados";

export function linkWhatsApp(mensagem = "Olá! Vim pelo site da dLuxo e quero conversar sobre um projeto.") {
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`;
}
