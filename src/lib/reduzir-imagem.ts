// Lado maior depois da redução: suficiente para ler cotas de planta.
const LADO_MAXIMO = 2800;
const TAMANHO_SEM_MEXER = 1.5 * 1024 * 1024;
const FORMATOS_ACEITOS = ["image/jpeg", "image/png", "image/webp"];

/** Reduz a foto no próprio navegador, para o cliente não esbarrar no limite de tamanho. */
export async function reduzirImagem(file: File): Promise<Blob> {
  if (file.size <= TAMANHO_SEM_MEXER && FORMATOS_ACEITOS.includes(file.type)) return file;

  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    const escala = Math.min(1, LADO_MAXIMO / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * escala);
    canvas.height = Math.round(bitmap.height * escala);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas indisponível.");
    // PNG de planta costuma ter fundo transparente, que viraria preto no JPEG.
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", 0.88));
    if (!blob) throw new Error("Não foi possível reduzir a imagem.");
    return blob;
  } finally {
    bitmap.close();
  }
}
