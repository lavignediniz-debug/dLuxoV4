import type { NextConfig } from "next";
import { LARGURAS_MINIATURA, LARGURAS_TELA } from "./src/lib/larguras-fotos.mjs";

// Páginas do site antigo que saíram no visual novo. Redirecionamento temporário (307)
// enquanto o site novo está em teste; depois pode virar permanente.
const REDIRECTS: Array<[string, string]> = [
  ["/novo", "/"],
  ["/novo/orcamento", "/orcamento"],
  ["/novo/orcamento/:path*", "/orcamento/:path*"],
  ["/insight", "/orcamento"],
  ["/insight/novo", "/orcamento/enviar"],
  ["/insight/painel/:sessionId", "/orcamento/:sessionId"],
  ["/agendar-reuniao", "/#contato"],
  ["/parceiros", "/#obras"],
  ["/showroom-virtual", "/projetos"],
  ["/linhas-exclusivas", "/projetos"],
  ["/catalogo-tecnico", "/#feito"],
  ["/dicas-e-noticias", "/"],
];

const nextConfig: NextConfig = {
  images: {
    loader: "custom",
    loaderFile: "./src/lib/carregar-foto.ts",
    imageSizes: LARGURAS_MINIATURA,
    deviceSizes: LARGURAS_TELA,
  },
  async headers() {
    return [
      {
        source: "/fotos/:arquivo*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  async redirects() {
    return [
      // Link da bio do Instagram: mantém a origem (?src=...) se vier, senão marca como bio.
      { source: "/concierge", has: [{ type: "query", key: "src" }], destination: "/orcamento", permanent: false },
      { source: "/concierge", destination: "/orcamento?src=INSTAGRAM_BIO", permanent: false },
      ...REDIRECTS.map(([source, destination]) => ({ source, destination, permanent: false })),
    ];
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "26mb",
    },
  },
};

export default nextConfig;
