"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PDFDocument } from "pdf-lib";
import { PdfPageSelectorModal } from "@/components/insight/PdfPageSelectorModal";
import {
  avisoErro,
  botaoPrincipal,
  botaoSecundario,
  campo,
  rotulo,
  titulo,
} from "@/components/novo/estilo";
import {
  AMBIENTES_POR_ENVIO,
  ARQUIVOS_POR_AMBIENTE,
  LIMITE_ARQUIVO_MB,
  LIMITE_TOTAL_MB,
  PAGINAS_POR_PDF,
} from "@/lib/orcamento-limites";
import { reduzirImagem } from "@/lib/reduzir-imagem";

interface ArquivoAmbiente {
  fileName: string;
  mimeType: string;
  sizeMb: number;
  pageCount?: number;
  base64Data: string;
}

interface Ambiente {
  id: number;
  roomName: string;
  roomType: string;
  userAnchorMeters: string;
  files: ArquivoAmbiente[];
}

const TIPOS = [
  ["COZINHA_GOURMET", "Cozinha ou espaço gourmet"],
  ["LIVING_SALA_HALL", "Sala, home theater ou hall"],
  ["SUITE_CLOSET", "Quarto, suíte ou closet"],
  ["BANHEIRO_LAVABO", "Banheiro ou lavabo"],
  ["LAVANDERIA_SERVICO", "Lavanderia ou área de serviço"],
] as const;

const ESTAGIOS = [
  ["PLANTA", "Ainda no projeto"],
  ["OBRA_BRUTA", "Obra em andamento"],
  ["PRE_PINTURA", "Gesso e pedras prontos, antes da pintura"],
  ["PRONTA", "Imóvel pronto ou entregue"],
] as const;

const CURIOSIDADES = [
  "Em Salvador, deixar os topos traseiros do armário sem fita é a causa número 1 de estufamento e cheiro de mofo.",
  "A melhor hora de medir a marcenaria é com gesso e pedras prontos, antes da pintura final.",
  "Perto do mar, a escolha da chapa importa tanto quanto o acabamento.",
];

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

const MB = 1024 * 1024;
// Acima disto o navegador do cliente pode travar só para abrir o arquivo.
const PDF_MAXIMO_PARA_ABRIR_MB = 150;

const emMb = (bytes: number) => Number((bytes / MB).toFixed(2));

const exibirMb = (mb: number) =>
  mb < 0.1 ? "menos de 0,1 MB" : `${mb.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} MB`;

const novoAmbiente = (n: number): Ambiente => ({
  id: n,
  roomName: n === 1 ? "Cozinha" : `Ambiente ${n}`,
  roomType: n === 1 ? "COZINHA_GOURMET" : "SUITE_CLOSET",
  userAnchorMeters: "",
  files: [],
});

export default function OrcamentoEnviar() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<{ userId: string; name: string; cep: string; city: string } | null>(
    null
  );

  const [bairro, setBairro] = useState("");
  const [estagio, setEstagio] = useState("PRE_PINTURA");
  const [arquiteto, setArquiteto] = useState("");
  const [desejos, setDesejos] = useState("");
  const [querAvaliacaoHumana, setQuerAvaliacaoHumana] = useState(false);
  const [ambientes, setAmbientes] = useState<Ambiente[]>([novoAmbiente(1)]);
  // Espelho síncrono: vários arquivos são anexados em sequência antes de a tela atualizar.
  const ambientesRef = useRef(ambientes);
  const proximoId = useRef(2);

  const [pdfsGrandes, setPdfsGrandes] = useState<
    { ambienteId: number; fileName: string; pageCount: number; rawBytes: Uint8Array }[]
  >([]);
  const [perguntas, setPerguntas] = useState<
    { ambienteId: number; nome: string; question: string; valor: string }[]
  >([]);
  const [foraDoEnvio, setForaDoEnvio] = useState<{ ambienteId: number; motivo: string }[]>([]);
  const [preparando, setPreparando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [curiosidade, setCuriosidade] = useState(0);

  useEffect(() => {
    const raw = sessionStorage.getItem("dluxo_insight_user");
    if (!raw) {
      router.replace("/orcamento");
      return;
    }
    setUsuario(JSON.parse(raw));
  }, [router]);

  useEffect(() => {
    if (!enviando) return;
    const t = setInterval(() => setCuriosidade((c) => (c + 1) % CURIOSIDADES.length), 6000);
    return () => clearInterval(t);
  }, [enviando]);

  const mudarAmbientes = (fn: (atual: Ambiente[]) => Ambiente[]) => {
    ambientesRef.current = fn(ambientesRef.current);
    setAmbientes(ambientesRef.current);
  };

  const atualizar = (id: number, parcial: Partial<Ambiente>) =>
    mudarAmbientes((atual) => atual.map((a) => (a.id === id ? { ...a, ...parcial } : a)));

  const adicionarAmbiente = () => {
    const id = proximoId.current++;
    mudarAmbientes((atual) => [...atual, novoAmbiente(id)]);
  };

  const removerArquivo = (id: number, fIdx: number) =>
    mudarAmbientes((atual) =>
      atual.map((a) => (a.id === id ? { ...a, files: a.files.filter((_, j) => j !== fIdx) } : a))
    );

  const deixarDeFora = (ambienteId: number, motivo: string) =>
    setForaDoEnvio((atual) => [...atual, { ambienteId, motivo }]);

  const anexar = (id: number, fileName: string, mimeType: string, bytes: Uint8Array, pageCount?: number) => {
    const sizeMb = emMb(bytes.byteLength);
    const ambiente = ambientesRef.current.find((a) => a.id === id);
    if (!ambiente) return;
    const totalMb = ambientesRef.current.flatMap((a) => a.files).reduce((s, f) => s + f.sizeMb, 0);

    if (sizeMb > LIMITE_ARQUIVO_MB) {
      deixarDeFora(id, `"${fileName}" ficou com ${exibirMb(sizeMb)}. O limite é ${LIMITE_ARQUIVO_MB} MB por arquivo.`);
    } else if (ambiente.files.length >= ARQUIVOS_POR_AMBIENTE) {
      deixarDeFora(id, `"${fileName}": usamos até ${ARQUIVOS_POR_AMBIENTE} arquivos por ambiente.`);
    } else if (totalMb + sizeMb > LIMITE_TOTAL_MB) {
      deixarDeFora(id, `"${fileName}": somando tudo, o envio passaria de ${LIMITE_TOTAL_MB} MB.`);
    } else {
      const arquivo = { fileName, mimeType, sizeMb, pageCount, base64Data: uint8ToBase64(bytes) };
      atualizar(id, { files: [...ambiente.files, arquivo] });
    }
  };

  const prepararPdf = async (id: number, file: File) => {
    if (file.size > PDF_MAXIMO_PARA_ABRIR_MB * MB) {
      deixarDeFora(id, `"${file.name}" tem ${exibirMb(emMb(file.size))}. Envie só as páginas da planta.`);
      return;
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const paginas = doc.getPageCount();
    const pesado = bytes.byteLength > LIMITE_ARQUIVO_MB * MB;
    if (paginas > PAGINAS_POR_PDF || (pesado && paginas > 1)) {
      setPdfsGrandes((fila) => [
        ...fila,
        { ambienteId: id, fileName: file.name, pageCount: paginas, rawBytes: bytes },
      ]);
      return;
    }
    anexar(id, file.name, "application/pdf", bytes, paginas);
  };

  const escolherArquivos = async (id: number, lista: File[]) => {
    if (lista.length === 0) return;
    setError("");
    setForaDoEnvio((atual) => atual.filter((f) => f.ambienteId !== id));
    setPreparando(true);
    try {
      for (const file of lista) {
        try {
          if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
            await prepararPdf(id, file);
          } else {
            const imagem = await reduzirImagem(file);
            anexar(id, file.name, imagem.type, new Uint8Array(await imagem.arrayBuffer()));
          }
        } catch {
          deixarDeFora(id, `Não conseguimos abrir "${file.name}". Tente em PDF, JPG ou PNG.`);
        }
      }
    } finally {
      setPreparando(false);
    }
  };

  const enviar = async (aceitarEstimativa = false) => {
    if (!usuario) return;
    const comArquivo = ambientesRef.current.filter((a) => a.files.length > 0);
    if (comArquivo.length === 0) {
      setError("Envie pelo menos uma planta ou imagem 3D.");
      return;
    }
    setEnviando(true);
    setError("");
    try {
      const res = await fetch("/api/insight/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: usuario.userId,
          obraCep: usuario.cep,
          obraNeighborhood: bairro,
          constructionStage: estagio,
          architectName: arquiteto,
          clientNotes: desejos,
          leadSourceChannel: sessionStorage.getItem("dluxo_lead_channel") || "DIRETO_SITE",
          referringArchitect: sessionStorage.getItem("dluxo_ref_architect") || undefined,
          whatsappHumanEvalOptIn: querAvaliacaoHumana,
          aceitarEstimativa,
          rooms: comArquivo.map((a) => ({
            roomName: a.roomName,
            roomType: a.roomType,
            userAnchorMeters: a.userAnchorMeters ? Number(a.userAnchorMeters) : undefined,
            files: a.files.map((f) => ({ fileName: f.fileName, mimeType: f.mimeType, base64Data: f.base64Data })),
          })),
        }),
      });
      const data = await res.json();
      if (data.needsScaleAnchor) {
        setPerguntas(
          (data.anchors as { roomIndex: number; question: string }[]).map((p) => ({
            ambienteId: comArquivo[p.roomIndex].id,
            nome: comArquivo[p.roomIndex].roomName,
            question: p.question,
            valor: "",
          }))
        );
        setEnviando(false);
        return;
      }
      if (!data.ok) throw new Error(data.error || "Não conseguimos analisar o projeto.");
      if (data.avisos?.length) {
        sessionStorage.setItem(`dluxo_avisos_${data.sessionId}`, JSON.stringify(data.avisos));
      }
      router.push(`/orcamento/${data.sessionId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao processar.");
      setEnviando(false);
    }
  };

  const responderMedidas = () => {
    for (const p of perguntas) {
      if (p.valor) atualizar(p.ambienteId, { userAnchorMeters: p.valor });
    }
    setPerguntas([]);
    enviar(true);
  };

  const pdfGrande = pdfsGrandes[0];
  const semArquivo = ambientes.filter((a) => a.files.length === 0).length;

  if (enviando) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-32 text-center sm:px-8">
        <div className="mx-auto h-px w-24 animate-pulse bg-[#0e0e0f]" />
        <h1 className="mt-10 text-4xl sm:text-5xl" style={titulo}>
          Estamos lendo o seu projeto…
        </h1>
        <p className="mx-auto mt-6 max-w-lg leading-relaxed text-[#0e0e0f]/70">
          Conferindo as medidas, separando o que pede marcenaria sob medida e calculando as faixas de
          preço de Salvador. Leva cerca de um minuto.
        </p>
        <p className="mx-auto mt-14 max-w-md border-t border-[#0e0e0f]/10 pt-6 text-base text-[#5b5a5c]">
          {CURIOSIDADES[curiosidade]}
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-5 pt-16 pb-28 sm:px-8 sm:pt-24">
      {pdfGrande && (
        <PdfPageSelectorModal
          key={`${pdfGrande.ambienteId}-${pdfGrande.fileName}`}
          fileName={pdfGrande.fileName}
          pageCount={pdfGrande.pageCount}
          maxPagesAllowed={PAGINAS_POR_PDF}
          rawBytes={pdfGrande.rawBytes}
          onCancel={() => setPdfsGrandes((fila) => fila.slice(1))}
          onConfirmExtracted={(bytes, nome, paginas) => {
            anexar(pdfGrande.ambienteId, nome, "application/pdf", bytes, paginas);
            setPdfsGrandes((fila) => fila.slice(1));
          }}
        />
      )}

      {perguntas.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e0e0f]/60 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-medida"
            className="max-h-[90svh] w-full max-w-lg space-y-8 overflow-y-auto bg-white p-8"
          >
            <div>
              <h2 id="titulo-medida" className="text-3xl" style={titulo}>
                {perguntas.length > 1 ? "Só algumas medidas" : "Só uma medida"}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#0e0e0f]/80">
                Não sabe? Deixe em branco. O orçamento sai do mesmo jeito, só que menos preciso.
              </p>
            </div>
            {perguntas.map((p, i) => (
              <div key={p.ambienteId}>
                <label htmlFor={`falta-${p.ambienteId}`} className="block leading-relaxed">
                  <span className={rotulo}>{p.nome}</span>
                  {p.question}
                </label>
                <input
                  id={`falta-${p.ambienteId}`}
                  type="number"
                  min="0"
                  step="0.05"
                  value={p.valor}
                  onChange={(e) =>
                    setPerguntas(perguntas.map((o, j) => (j === i ? { ...o, valor: e.target.value } : o)))
                  }
                  placeholder="Em metros. Ex.: 3,50"
                  className={campo}
                />
              </div>
            ))}
            <button type="button" onClick={responderMedidas} className={`${botaoPrincipal} w-full`}>
              Ver meu orçamento
            </button>
          </div>
        </div>
      )}

      <p className="text-base text-[#5b5a5c]">
        Orçamento grátis · passo 2 de 2 · {usuario?.city || "Salvador"}
      </p>
      <h1 className="mt-6 text-5xl leading-[1.04] sm:text-6xl" style={titulo}>
        {usuario?.name ? `${usuario.name.split(" ")[0]}, agora` : "Agora"} mostre o seu projeto.
      </h1>
      <p className="mt-8 max-w-xl text-lg leading-relaxed text-[#0e0e0f]/75">
        Envie a planta baixa ou as imagens 3D, de quantos ambientes quiser. Orçamos com o que você tiver.
      </p>

      {/* SOBRE A OBRA */}
      <section className="mt-16 grid grid-cols-1 gap-10 border-t border-[#0e0e0f]/10 pt-10 sm:grid-cols-2">
        <div>
          <label htmlFor="bairro" className={rotulo}>
            Bairro ou condomínio
          </label>
          <input
            id="bairro"
            value={bairro}
            onChange={(e) => setBairro(e.target.value)}
            placeholder="Ex.: Caminho das Árvores"
            className={campo}
          />
        </div>
        <div>
          <label htmlFor="estagio" className={rotulo}>
            Em que fase está a obra
          </label>
          <select id="estagio" value={estagio} onChange={(e) => setEstagio(e.target.value)} className={campo}>
            {ESTAGIOS.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="arq" className={rotulo}>
            Arquiteto (opcional)
          </label>
          <input
            id="arq"
            value={arquiteto}
            onChange={(e) => setArquiteto(e.target.value)}
            placeholder="Nome ou escritório"
            className={campo}
          />
        </div>
        <div>
          <label htmlFor="desejos" className={rotulo}>
            O que é importante para você (opcional)
          </label>
          <input
            id="desejos"
            value={desejos}
            onChange={(e) => setDesejos(e.target.value)}
            placeholder="Ex.: casa de praia, economizar no quarto de hóspedes"
            className={campo}
          />
        </div>
      </section>

      {/* AMBIENTES */}
      <section className="mt-20 space-y-14">
        {ambientes.map((a, idx) => (
          <div key={a.id} className="border-t border-[#0e0e0f]/20 pt-8">
            <div className="flex items-baseline justify-between gap-4">
              <div className="text-base text-[#0e0e0f]">
                Ambiente {String(idx + 1).padStart(2, "0")}
              </div>
              {ambientes.length > 1 && (
                <button
                  type="button"
                  onClick={() => mudarAmbientes((atual) => atual.filter((o) => o.id !== a.id))}
                  className="text-base text-[#5b5a5c] underline-offset-4 hover:text-[#0e0e0f] hover:underline"
                >
                  Remover
                </button>
              )}
            </div>
            <div className="mt-6 grid grid-cols-1 gap-10 sm:grid-cols-3">
              <div>
                <label htmlFor={`nome-${a.id}`} className={rotulo}>
                  Nome
                </label>
                <input
                  id={`nome-${a.id}`}
                  value={a.roomName}
                  onChange={(e) => atualizar(a.id, { roomName: e.target.value })}
                  className={campo}
                />
              </div>
              <div>
                <label htmlFor={`tipo-${a.id}`} className={rotulo}>
                  Tipo
                </label>
                <select
                  id={`tipo-${a.id}`}
                  value={a.roomType}
                  onChange={(e) => atualizar(a.id, { roomType: e.target.value })}
                  className={campo}
                >
                  {TIPOS.map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`medida-${a.id}`} className={rotulo}>
                  Maior parede, em metros (opcional)
                </label>
                <input
                  id={`medida-${a.id}`}
                  type="number"
                  step="0.05"
                  value={a.userAnchorMeters}
                  onChange={(e) => atualizar(a.id, { userAnchorMeters: e.target.value })}
                  placeholder="Ex.: 3,80"
                  className={campo}
                />
              </div>
            </div>

            <label className="mt-8 flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-[#0e0e0f]/30 bg-[#dddcdd]/60 px-6 py-10 text-center transition hover:border-[#0e0e0f]">
              <span className="text-xl" style={titulo}>
                Escolher planta ou 3D
              </span>
              <span className="text-base text-[#5b5a5c]">
                PDF ou imagem. Foto grande a gente reduz sozinho; de PDF com muitas páginas, você escolhe as deste ambiente.
              </span>
              <input
                type="file"
                multiple
                accept=".pdf,image/*"
                onChange={(e) => {
                  escolherArquivos(a.id, Array.from(e.target.files ?? []));
                  e.target.value = "";
                }}
                className="sr-only"
              />
            </label>

            {a.files.length > 0 && (
              <ul className="mt-4 divide-y divide-[#0e0e0f]/10 border-y border-[#0e0e0f]/10">
                {a.files.map((f, fIdx) => (
                  <li key={fIdx} className="flex items-center justify-between gap-4 py-3 text-base">
                    <span className="truncate">
                      {f.fileName}
                      <span className="text-[#5b5a5c]">
                        {" "}
                        · {exibirMb(f.sizeMb)}{f.pageCount ? ` · ${f.pageCount} pág.` : ""}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => removerArquivo(a.id, fIdx)}
                      className="shrink-0 text-[#5b5a5c] hover:text-[#0e0e0f]"
                      aria-label={`Remover ${f.fileName}`}
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div role="status">
              {foraDoEnvio.some((f) => f.ambienteId === a.id) && (
                <div className={`${avisoErro} mt-4`}>
                  <p>Ficou de fora. O resto segue normalmente:</p>
                  <ul className="mt-2 space-y-1">
                    {foraDoEnvio
                      .filter((f) => f.ambienteId === a.id)
                      .map((f, i) => (
                        <li key={i}>{f.motivo}</li>
                      ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}

        {ambientes.length < AMBIENTES_POR_ENVIO && (
          <button type="button" onClick={adicionarAmbiente} className={botaoSecundario}>
            + Adicionar outro ambiente
          </button>
        )}
      </section>

      {/* ENVIO */}
      <section className="mt-20 space-y-8 border-t border-[#0e0e0f]/10 pt-10">
        <label className="flex cursor-pointer items-start gap-3 text-base leading-relaxed text-[#0e0e0f]/80">
          <input
            type="checkbox"
            checked={querAvaliacaoHumana}
            onChange={(e) => setQuerAvaliacaoHumana(e.target.checked)}
            className="mt-1 h-4 w-4 accent-[#0e0e0f]"
          />
          <span>
            Opcional: quero que alguém da dLuxo também olhe o meu projeto e me chame no WhatsApp.
          </span>
        </label>

        {semArquivo > 0 && semArquivo < ambientes.length && (
          <p className="text-base text-[#5b5a5c]">
            {semArquivo === 1 ? "Um ambiente está" : `${semArquivo} ambientes estão`} sem arquivo e não{" "}
            {semArquivo === 1 ? "entra" : "entram"} no orçamento.
          </p>
        )}

        {error && (
          <div role="alert" className={avisoErro}>
            {error}
          </div>
        )}

        <button
          type="button"
          disabled={preparando}
          onClick={() => enviar()}
          className={`${botaoPrincipal} w-full sm:w-auto`}
        >
          {preparando ? "Preparando arquivos…" : "Ver meu orçamento grátis"}
        </button>
      </section>
    </main>
  );
}
