/** Resposta da IA para uma cozinha com planta em metros e vista em centímetros. */
export const plantaAceita = {
  situacao: "ACEITA",
  cotasLidas: ["3,80", "120", "120", "90", "78", "70", "240 cm", "60"],
  moveis: [
    {
      name: "Gabinete da pia", typology: "GAVETEIRO_DENSO", unidade: "CM",
      larguraCotas: ["120", "120"], alturaCotas: ["90"], profundidadeCotas: ["60"],
      doorsCount: 4, drawersCount: 3, slidingDoorsCount: 0,
      isWetZone: true, hasCurveCnc: false, hasMiter45: false, ledMeters: 0,
    },
    {
      name: "Torre quente", typology: "TORRE_QUENTE", unidade: "CM",
      larguraCotas: ["70"], alturaCotas: ["240"], profundidadeCotas: [],
      doorsCount: 2, drawersCount: 0, slidingDoorsCount: 0,
      isWetZone: false, hasCurveCnc: false, hasMiter45: false, ledMeters: 0,
    },
  ],
  foraDaMarcenaria: ["Bancada de pedra"],
  resumo: "Cozinha em L com torre e gabinete.",
};
