import sharp from "sharp";

/**
 * Prepara uma foto para o feed do Instagram: JPEG, até 1440 px de largura e
 * proporção dentro do que o Instagram aceita (de 4:5 em pé até 1,91:1 deitada).
 * Foto mais alta que 4:5 (comum no celular) é cortada ao centro para 4:5.
 */
export async function prepararFotoFeed(entrada: Buffer): Promise<Buffer> {
  const img = sharp(entrada, { failOn: "none" }).rotate();
  const meta = await img.metadata();
  let largura = meta.autoOrient?.width ?? meta.width ?? 1080;
  let altura = meta.autoOrient?.height ?? meta.height ?? 1350;

  const proporcao = largura / altura;
  if (proporcao < 4 / 5) altura = Math.round(largura * (5 / 4));
  else if (proporcao > 1.91) largura = Math.round(altura * 1.91);

  return img
    .resize({ width: largura, height: altura, fit: "cover", position: "centre" })
    .resize({ width: Math.min(largura, 1440), withoutEnlargement: true })
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer();
}
