"use client";

import type { ImageLoaderProps } from "next/image";

/** Troca a foto original pela versão do tamanho pedido, gerada por scripts/fotos.mjs. */
export default function carregarFoto({ src, width }: ImageLoaderProps): string {
  const foto = /\/media\/([^/]+)\.([0-9a-f]+)\.jpg$/.exec(src);
  // O "v" muda junto com a foto: o navegador pode guardar o arquivo para sempre.
  return foto ? `/fotos/${foto[1]}-${width}.webp?v=${foto[2]}` : src;
}
