/**
 * Envia um MP4 para a fila em 2 etapas: pede a URL de envio ao site,
 * manda o arquivo direto para o armazenamento e avisa o site que terminou.
 */
export async function enviarVideoParaFila(
  arquivo: File,
  extra: { roteiroId?: string; contexto?: string },
  aoProgredir?: (pct: number) => void
) {
  const chamar = async (corpo: Record<string, unknown>) => {
    const res = await fetch("/api/admin/instagram/videos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corpo),
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "Falha no envio do vídeo.");
    return data;
  };

  const inicio = await chamar({ action: "INICIAR", tamanho: arquivo.size, tipo: arquivo.type || "video/mp4" });

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", inicio.uploadUrl);
    xhr.setRequestHeader("Content-Type", "video/mp4");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && aoProgredir) aoProgredir(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Envio falhou (${xhr.status}).`)));
    xhr.onerror = () => reject(new Error("A conexão caiu durante o envio. Tente de novo."));
    xhr.send(arquivo);
  });

  return chamar({ action: "CONCLUIR", caminho: inicio.caminho, ...extra });
}
