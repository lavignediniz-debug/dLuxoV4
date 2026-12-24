export const WHATSAPP_NUMERO = "5571992329578";
export const WHATSAPP_EXIBICAO = "(71) 99232-9578";
export const INSTAGRAM = "dluxomoveisplanejados";
export const EMAIL = "dluxo@dluxoplanejados.com.br";
export const CNPJ = "30.728.748/0001-76";
export const ENDERECO = ["Rua das Avenças, 16", "Caminho das Árvores", "Salvador, Bahia"] as const;
export const LINK_MAPA = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ENDERECO.join(", "))}`;

export function linkWhatsApp(mensagem = "Olá! Vim pelo site da dLuxo e quero conversar sobre um projeto.") {
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`;
}
