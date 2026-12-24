"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PDFDocument } from "pdf-lib";
import { linkWhatsApp } from "@/components/novo/contato";
import { ConfirmarWhatsApp } from "@/components/novo/ConfirmarWhatsApp";
import { ExemplosPlanta } from "@/components/novo/ExemplosPlanta";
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
  ARQUIVOS_POR_ORCAMENTO,
  LIMITE_ARQUIVO_MB,
  LIMITE_TOTAL_MB,
  PAGINAS_POR_ORCAMENTO,
} from "@/lib/orcamento-limites";
import { ACABAMENTOS, AMBIENTES, lerModelo, type TipoAmbiente } from "@/lib/orcamento-modelo";
import { reduzirImagem } from "@/lib/reduzir-imagem";

interface Arquivo {
  fileName: string;
  mimeType: string;
  sizeMb: number;
  pageCount?: number;
  base64Data: string;
}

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

export default function OrcamentoEnviar() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<{ name: string; cep: string; city: string } | null>(
    null
  );

  const [confirmacao, setConfirmacao] = useState<{ codigo: string; finalDoNumero: string } | null>(null);

  const [bairro, setBairro] = useState("");
  const [estagio, setEstagio] = useState("PRE_PINTURA");
  const [arquiteto, setArquiteto] = useState("");
  const [desejos, setDesejos] = useState("");
  const [querAvaliacaoHumana, setQuerAvaliacaoHumana] = useState(false);
  const [tipo, setTipo] = useState<TipoAmbiente>("COZINHA_GOURMET");
  const [acabamento, setAcabamento] = useState("");

  const [arquivos, setArquivos] = useState<Arquivo[]>([]);
  // Espelho síncrono: vários arquivos são anexados em sequência antes de a tela atualizar.
  const arquivosRef = useRef(arquivos);

  const [pdfsGrandes, setPdfsGrandes] = useState<
    { fileName: string; pageCount: number; rawBytes: Uint8Array }[]
  >([]);
  const [foraDoEnvio, setForaDoEnvio] = useState<string[]>([]);
  const [preparando, setPreparando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [recusada, setRecusada] = useState(false);
  const [curiosidade, setCuriosidade] = useState(0);

  useEffect(() => {
    const raw = sessionStorage.getItem("dluxo_insight_user");
    if (!raw) {
      router.replace("/orcamento");
      return;
    }
    setUsuario(JSON.parse(raw));
  }, [router]);

  const verificarWhatsApp = useCallback(async () => {
    try {
      const res = await fetch("/api/insight/whatsapp", { cache: "no-store" });
      if (res.status === 401) {
        router.replace("/orcamento");
        return;
      }
      const data = await res.json();
      if (data.ok) {
        setConfirmacao(data.confirmado ? null : { codigo: data.codigo, finalDoNumero: data.finalDoNumero });
      }
    } catch {
      // Sem conexão: a próxima verificação tenta de novo.
    }
  }, [router]);

  useEffect(() => {
    verificarWhatsApp();
  }, [verificarWhatsApp]);

  useEffect(() => {
    if (!enviando) return;
    const t = setInterval(() => setCuriosidade((c) => (c + 1) % CURIOSIDADES.length), 6000);
    return () => clearInterval(t);
  }, [enviando]);

  const mudarArquivos = (novos: Arquivo[]) => {
    arquivosRef.current = novos;
    setArquivos(novos);
  };

  const deixarDeFora = (motivo: string) => setForaDoEnvio((atual) => [...atual, motivo]);

  const anexar = (fileName: string, mimeType: string, bytes: Uint8Array, pageCount?: number) => {
    const sizeMb = emMb(bytes.byteLength);
    const atuais = arquivosRef.current;
    const totalMb = atuais.reduce((s, f) => s + f.sizeMb, 0);
    const totalPaginas = atuais.reduce((s, f) => s + (f.pageCount ?? 1), 0);

    if (sizeMb > LIMITE_ARQUIVO_MB) {
      deixarDeFora(`"${fileName}" ficou com ${exibirMb(sizeMb)}. O limite é ${LIMITE_ARQUIVO_MB} MB por arquivo.`);
    } else if (atuais.length >= ARQUIVOS_POR_ORCAMENTO) {
      deixarDeFora(`"${fileName}": usamos até ${ARQUIVOS_POR_ORCAMENTO} arquivos.`);
    } else if (totalMb + sizeMb > LIMITE_TOTAL_MB) {
      deixarDeFora(`"${fileName}": somando tudo, o envio passaria de ${LIMITE_TOTAL_MB} MB.`);
    } else if (totalPaginas + (pageCount ?? 1) > PAGINAS_POR_ORCAMENTO) {
      deixarDeFora(`"${fileName}": somando tudo, o envio passaria de ${PAGINAS_POR_ORCAMENTO} páginas.`);
    } else {
      mudarArquivos([...atuais, { fileName, mimeType, sizeMb, pageCount, base64Data: uint8ToBase64(bytes) }]);
    }
  };

  const prepararPdf = async (file: File) => {
    if (file.size > PDF_MAXIMO_PARA_ABRIR_MB * MB) {
      deixarDeFora(`"${file.name}" tem ${exibirMb(emMb(file.size))}. Envie só as páginas da planta.`);
      return;
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const paginas = doc.getPageCount();
    const pesado = bytes.byteLength > LIMITE_ARQUIVO_MB * MB;
    if (paginas > PAGINAS_POR_ORCAMENTO || (pesado && paginas > 1)) {
      setPdfsGrandes((fila) => [
        ...fila,
        { fileName: file.name, pageCount: paginas, rawBytes: bytes },
      ]);
      return;
    }
    anexar(file.name, "application/pdf", bytes, paginas);
  };

  const escolherArquivos = async (lista: File[]) => {
    if (lista.length === 0) return;
    setError("");
    setForaDoEnvio([]);
    setPreparando(true);
    try {
      for (const file of lista) {
        try {
          if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
            await prepararPdf(file);
          } else {
            const imagem = await reduzirImagem(file);
            anexar(file.name, imagem.type, new Uint8Array(await imagem.arrayBuffer()));
          }
        } catch {
          deixarDeFora(`Não conseguimos abrir "${file.name}". Tente em PDF, JPG ou PNG.`);
        }
      }
    } finally {
      setPreparando(false);
    }
  };

  const enviar = async () => {
    if (!usuario) return;
    const projeto = { tipo, acabamento };
    const preenchimento = lerModelo(projeto);
    if (!preenchimento.ok) {
      setError(preenchimento.erro);
      return;
    }
    if (arquivosRef.current.length === 0) {
      setError("Envie a planta cotada com o detalhamento da marcenaria.");
      return;
    }
    setEnviando(true);
    setError("");
    setRecusada(false);
    try {
      const res = await fetch("/api/insight/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          obraCep: usuario.cep,
          obraNeighborhood: bairro,
          constructionStage: estagio,
          architectName: arquiteto,
          clientNotes: desejos,
          leadSourceChannel: sessionStorage.getItem("dluxo_lead_channel") || "DIRETO_SITE",
          referringArchitect: sessionStorage.getItem("dluxo_ref_architect") || undefined,
          whatsappHumanEvalOptIn: querAvaliacaoHumana,
          projeto,
          files: arquivosRef.current.map(({ fileName, mimeType, base64Data }) => ({
            fileName,
            mimeType,
            base64Data,
          })),
        }),
      });
      const data = await res.json();
      setRecusada(Boolean(data.recusada));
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

  const pdfGrande = pdfsGrandes[0];

  if (confirmacao) return <ConfirmarWhatsApp {...confirmacao} verificar={verificarWhatsApp} />;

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
          key={pdfGrande.fileName}
          fileName={pdfGrande.fileName}
          pageCount={pdfGrande.pageCount}
          maxPagesAllowed={PAGINAS_POR_ORCAMENTO}
          rawBytes={pdfGrande.rawBytes}
          onCancel={() => setPdfsGrandes((fila) => fila.slice(1))}
          onConfirmExtracted={(bytes, nome, paginas) => {
            anexar(nome, "application/pdf", bytes, paginas);
            setPdfsGrandes((fila) => fila.slice(1));
          }}
        />
      )}

      <p className="text-base text-[#5b5a5c]">
        Orçamento grátis · passo 2 de 2 · {usuario?.city || "Salvador"}
      </p>
      <h1 className="mt-6 text-5xl leading-[1.04] sm:text-6xl" style={titulo}>
        {usuario?.name ? `${usuario.name.split(" ")[0]}, agora` : "Agora"} mostre o seu projeto.
      </h1>
      <p className="mt-8 max-w-xl text-lg leading-relaxed text-[#0e0e0f]/75">
        Escolha um ambiente, o mais importante para você. Com a planta cotada e o detalhamento da marcenaria, a faixa de preço sai na hora.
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

      {/* MODELO DO PROJETO */}
      <section className="mt-20 border-t border-[#0e0e0f]/20 pt-10">
        <h2 className="text-3xl sm:text-4xl" style={titulo}>
          O ambiente
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-10 sm:grid-cols-2">
          <div>
            <label htmlFor="tipo" className={rotulo}>
              Qual ambiente
            </label>
            <select
              id="tipo"
              value={tipo}
              onChange={(e) => setTipo(e.target.value as TipoAmbiente)}
              className={campo}
            >
              {Object.entries(AMBIENTES).map(([id, a]) => (
                <option key={id} value={id}>
                  {a.rotulo}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="acabamento" className={rotulo}>
              Acabamento das portas
            </label>
            <select id="acabamento" value={acabamento} onChange={(e) => setAcabamento(e.target.value)} className={campo}>
              <option value="">Escolha um</option>
              {ACABAMENTOS.map(([id, nome]) => (
                <option key={id} value={id}>
                  {nome}
                </option>
              ))}
            </select>
          </div>
        </div>

      </section>

      {/* PLANTA */}
      <section className="mt-20 border-t border-[#0e0e0f]/20 pt-10">
        <h2 className="text-3xl sm:text-4xl" style={titulo}>
          A planta cotada
        </h2>
        <p className="mt-4 max-w-xl leading-relaxed text-[#0e0e0f]/75">
          Calculamos só com medida escrita no projeto, sem adivinhar. Precisa ter a largura e a altura dos
          móveis. Se não tiver, avisamos o que faltou e você não perde o orçamento do mês.
        </p>
        <ExemplosPlanta />

        <label className="mt-14 flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-[#0e0e0f]/30 bg-[#dddcdd]/60 px-6 py-10 text-center transition focus-within:border-[#0e0e0f] hover:border-[#0e0e0f]">
          <span className="text-xl" style={titulo}>
            Escolher arquivos
          </span>
          <span className="text-base text-[#5b5a5c]">
            Até {ARQUIVOS_POR_ORCAMENTO}, em PDF ou imagem, com {LIMITE_ARQUIVO_MB} MB cada. O PDF pode ter várias
            páginas, desde que sejam do mesmo ambiente.
          </span>
          <input
            type="file"
            multiple
            accept=".pdf,image/*"
            onChange={(e) => {
              escolherArquivos(Array.from(e.target.files ?? []));
              e.target.value = "";
            }}
            className="sr-only"
          />
        </label>

        {arquivos.length > 0 && (
          <ul className="mt-4 divide-y divide-[#0e0e0f]/10 border-y border-[#0e0e0f]/10">
            {arquivos.map((f, i) => (
              <li key={i} className="flex items-center justify-between gap-4 text-base">
                <span className="truncate">
                  {f.fileName}
                  <span className="text-[#5b5a5c]">
                    {" "}
                    · {exibirMb(f.sizeMb)}
                    {f.pageCount ? ` · ${f.pageCount} pág.` : ""}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => mudarArquivos(arquivos.filter((_, j) => j !== i))}
                  className="min-h-[44px] min-w-[44px] shrink-0 text-xl text-[#5b5a5c] hover:text-[#0e0e0f]"
                  aria-label={`Remover ${f.fileName}`}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}

        <div role="status">
          {foraDoEnvio.length > 0 && (
            <div className={`${avisoErro} mt-4`}>
              <p>Ficou de fora. O resto segue normalmente:</p>
              <ul className="mt-2 space-y-1">
                {foraDoEnvio.map((motivo, i) => (
                  <li key={i}>{motivo}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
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

        {error && (
          <div role="alert" className={avisoErro}>
            <p>{error}</p>
            {recusada && (
              <p className="mt-2">
                Seu orçamento do mês continua valendo. Troque o arquivo e envie de novo, ou{" "}
                <a
                  href={linkWhatsApp("Olá! Tentei o orçamento grátis no site e preciso de ajuda com a planta.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4"
                >
                  fale com a gente no WhatsApp
                </a>
                .
              </p>
            )}
          </div>
        )}

        <button
          type="button"
          disabled={preparando}
          onClick={enviar}
          className={`${botaoPrincipal} w-full sm:w-auto`}
        >
          {preparando ? "Preparando arquivos…" : "Ver meu orçamento grátis"}
        </button>
        <p className="text-base text-[#5b5a5c]">
          Tem mais ambientes?{" "}
          <a
            href={linkWhatsApp("Olá! Vim pelo site e quero orçar mais de um ambiente.")}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4"
          >
            Mande o projeto completo pelo WhatsApp
          </a>
          .
        </p>
      </section>
    </main>
  );
}
