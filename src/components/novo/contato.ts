export const WHATSAPP_NUMERO = "5571992329578";
export const WHATSAPP_EXIBICAO = "(71) 99232-9578";
export const INSTAGRAM = "dluxomoveisplanejados";
export const EMAIL = "dluxo@dluxoplanejados.com.br";
export const CNPJ = "30.728.748/0001-76";
// Sem endereço no site: a dLuxo só atende com hora marcada (decisão do Léo, 23/12/2026).

export function linkWhatsApp(mensagem = "Olá! Vim pelo site da dLuxo e quero conversar sobre um projeto.") {
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`;
}
