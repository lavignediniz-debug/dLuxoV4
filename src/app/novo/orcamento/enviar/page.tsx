"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PDFDocument } from "pdf-lib";
import { PdfPageSelectorModal } from "@/components/insight/PdfPageSelectorModal";
import {
  avisoErro,
  botaoPrincipal,
  botaoSecundario,
  campo,
  rotulo,
  serif,
} from "@/components/novo/estilo";

interface ArquivoAmbiente {
  fileName: string;
  mimeType: string;
  sizeMb: number;
  pageCount?: number;
  base64Data: string;
}

interface Ambiente {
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

const novoAmbiente = (n: number): Ambiente => ({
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

  const [pdfGrande, setPdfGrande] = useState<{
    idx: number;
    fileName: string;
    pageCount: number;
    rawBytes: Uint8Array;
  } | null>(null);
  const [perguntaMedida, setPerguntaMedida] = useState<{ idx: number; question: string; valor: string } | null>(
    null
  );
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [curiosidade, setCuriosidade] = useState(0);

  useEffect(() => {
    const raw = sessionStorage.getItem("dluxo_insight_user");
    if (!raw) {
      router.replace("/novo/orcamento");
      return;
    }
    setUsuario(JSON.parse(raw));
  }, [router]);

  useEffect(() => {
    if (!enviando) return;
    const t = setInterval(() => setCuriosidade((c) => (c + 1) % CURIOSIDADES.length), 6000);
    return () => clearInterval(t);
  }, [enviando]);

  const atualizar = (idx: number, parcial: Partial<Ambiente>) =>
    setAmbientes((prev) => prev.map((a, i) => (i === idx ? { ...a, ...parcial } : a)));

  const anexar = (idx: number, arquivo: ArquivoAmbiente) =>
    setAmbientes((prev) =>
      prev.map((a, i) => (i === idx ? { ...a, files: [...a.files.slice(0, 5), arquivo] } : a))
    );

  const removerArquivo = (idx: number, fIdx: number) =>
    setAmbientes((prev) =>
      prev.map((a, i) => (i === idx ? { ...a, files: a.files.filter((_, j) => j !== fIdx) } : a))
    );

  const escolherArquivos = async (idx: number, lista: FileList | null) => {
    if (!lista || lista.length === 0) return;
    setError("");
    for (const file of Array.from(lista)) {
      const sizeMb = Number((file.size / (1024 * 1024)).toFixed(2));
      if (sizeMb > 10) {
        setError(`"${file.name}" tem ${sizeMb} MB. O limite é 10 MB por arquivo.`);
        continue;
      }
      const buffer = new Uint8Array(await file.arrayBuffer());
      const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
      if (isPdf) {
        try {
          const doc = await PDFDocument.load(buffer, { ignoreEncryption: true });
          const pages = doc.getPageCount();
          if (pages > 5) {
            setPdfGrande({ idx, fileName: file.name, pageCount: pages, rawBytes: buffer });
            return;
          }
          anexar(idx, {
            fileName: file.name,
            mimeType: "application/pdf",
            sizeMb,
            pageCount: pages,
            base64Data: uint8ToBase64(buffer),
          });
        } catch {
          setError(`Não conseguimos abrir o PDF "${file.name}".`);
        }
      } else {
        anexar(idx, {
          fileName: file.name,
          mimeType: file.type || "image/jpeg",
          sizeMb,
          base64Data: uint8ToBase64(buffer),
        });
      }
    }
  };

  const enviar = async (sobrescrever?: Ambiente[]) => {
    if (!usuario) return;
    const alvo = sobrescrever ?? ambientes;
    if (alvo.some((a) => a.files.length === 0)) {
      setError("Envie pelo menos uma planta ou imagem 3D em cada ambiente.");
      return;
    }
    setEnviando(true);
    setError("");
    try {
      const payload = {
        userId: usuario.userId,
        obraCep: usuario.cep,
        obraNeighborhood: bairro,
        constructionStage: estagio,
        architectName: arquiteto,
        clientNotes: desejos,
        leadSourceChannel: sessionStorage.getItem("dluxo_lead_channel") || "DIRETO_SITE",
        referringArchitect: sessionStorage.getItem("dluxo_ref_architect") || undefined,
        whatsappHumanEvalOptIn: querAvaliacaoHumana,
        rooms: alvo.map((a) => ({
          roomName: a.roomName,
          roomType: a.roomType,
          userAnchorMeters: a.userAnchorMeters ? Number(a.userAnchorMeters) : undefined,
          files: a.files.map((f) => ({ fileName: f.fileName, mimeType: f.mimeType, base64Data: f.base64Data })),
        })),
      };
      const res = await fetch("/api/insight/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.needsScaleAnchor) {
        setEnviando(false);
        setPerguntaMedida({ idx: data.roomIndex ?? 0, question: data.anchorPromptQuestion, valor: "" });
        return;
      }
      if (!data.ok) throw new Error(data.error || "Não conseguimos analisar o projeto.");
      router.push(`/novo/orcamento/${data.sessionId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao processar.");
      setEnviando(false);
    }
  };

  if (enviando) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-32 text-center sm:px-8">
        <div className="mx-auto h-px w-24 animate-pulse bg-[#A0714F]" />
        <h1 className="mt-10 text-4xl tracking-tight sm:text-5xl" style={serif}>
          Estamos lendo o seu projeto…
        </h1>
        <p className="mx-auto mt-6 max-w-lg leading-relaxed text-[#1E1E1C]/70">
          Conferindo as medidas, separando o que pede marcenaria sob medida e calculando as faixas de
          preço de Salvador. Leva cerca de um minuto.
        </p>
        <p className="mx-auto mt-14 max-w-md border-t border-[#1E1E1C]/10 pt-6 text-sm italic text-[#8A877F]">
          {CURIOSIDADES[curiosidade]}
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-5 pt-16 pb-28 sm:px-8 sm:pt-24">
      {pdfGrande && (
        <PdfPageSelectorModal
          fileName={pdfGrande.fileName}
          pageCount={pdfGrande.pageCount}
          maxPagesAllowed={5}
          rawBytes={pdfGrande.rawBytes}
          onCancel={() => setPdfGrande(null)}
          onConfirmExtracted={(bytes, nome) => {
            anexar(pdfGrande.idx, {
              fileName: nome,
              mimeType: "application/pdf",
              sizeMb: Number((bytes.byteLength / (1024 * 1024)).toFixed(2)),
              pageCount: 5,
              base64Data: uint8ToBase64(bytes),
            });
            setPdfGrande(null);
          }}
        />
      )}

      {perguntaMedida && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1E1C]/60 p-4">
          <div className="w-full max-w-md space-y-6 bg-[#F5F1EA] p-8">
            <h3 className="text-3xl tracking-tight" style={serif}>
              Só uma medida
            </h3>
            <p className="text-sm leading-relaxed text-[#1E1E1C]/80">{perguntaMedida.question}</p>
            <div>
              <label htmlFor="medida" className={rotulo}>
                Medida em metros
              </label>
              <input
                id="medida"
                type="number"
                step="0.05"
                value={perguntaMedida.valor}
                onChange={(e) => setPerguntaMedida({ ...perguntaMedida, valor: e.target.value })}
                placeholder="Ex.: 3,50"
                className={campo}
              />
            </div>
            <button
              type="button"
              disabled={!perguntaMedida.valor}
              onClick={() => {
                const novos = ambientes.map((a, i) =>
                  i === perguntaMedida.idx ? { ...a, userAnchorMeters: perguntaMedida.valor } : a
                );
                setAmbientes(novos);
                setPerguntaMedida(null);
                enviar(novos);
              }}
              className={`${botaoPrincipal} w-full`}
            >
              Confirmar e ver meu orçamento
            </button>
          </div>
        </div>
      )}

      <p className="text-xs uppercase tracking-[0.2em] text-[#8A877F]">
        Orçamento grátis · passo 2 de 2 · {usuario?.city || "Salvador"}
      </p>
      <h1 className="mt-6 text-5xl leading-[1.04] tracking-tight sm:text-6xl" style={serif}>
        {usuario?.name ? `${usuario.name.split(" ")[0]}, agora` : "Agora"} mostre o{" "}
        <em className="text-[#A0714F]">seu projeto</em>.
      </h1>
      <p className="mt-8 max-w-xl text-lg leading-relaxed text-[#1E1E1C]/75">
        Envie a planta baixa ou as imagens 3D de até 4 ambientes. PDF ou imagem, até 10 MB cada.
      </p>

      {/* SOBRE A OBRA */}
      <section className="mt-16 grid grid-cols-1 gap-10 border-t border-[#1E1E1C]/10 pt-10 sm:grid-cols-2">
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
          <div key={idx} className="border-t border-[#1E1E1C]/20 pt-8">
            <div className="flex items-baseline justify-between gap-4">
              <div className="text-sm text-[#A0714F]">
                Ambiente {String(idx + 1).padStart(2, "0")}
              </div>
              {ambientes.length > 1 && (
                <button
                  type="button"
                  onClick={() => setAmbientes(ambientes.filter((_, i) => i !== idx))}
                  className="text-sm text-[#8A877F] underline-offset-4 hover:text-[#1E1E1C] hover:underline"
                >
                  Remover
                </button>
              )}
            </div>
            <div className="mt-6 grid grid-cols-1 gap-10 sm:grid-cols-3">
              <div>
                <label htmlFor={`nome-${idx}`} className={rotulo}>
                  Nome
                </label>
                <input
                  id={`nome-${idx}`}
                  value={a.roomName}
                  onChange={(e) => atualizar(idx, { roomName: e.target.value })}
                  className={campo}
                />
              </div>
              <div>
                <label htmlFor={`tipo-${idx}`} className={rotulo}>
                  Tipo
                </label>
                <select
                  id={`tipo-${idx}`}
                  value={a.roomType}
                  onChange={(e) => atualizar(idx, { roomType: e.target.value })}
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
                <label htmlFor={`medida-${idx}`} className={rotulo}>
                  Maior parede, em metros (opcional)
                </label>
                <input
                  id={`medida-${idx}`}
                  type="number"
                  step="0.05"
                  value={a.userAnchorMeters}
                  onChange={(e) => atualizar(idx, { userAnchorMeters: e.target.value })}
                  placeholder="Ex.: 3,80"
                  className={campo}
                />
              </div>
            </div>

            <label className="mt-8 flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-[#1E1E1C]/30 bg-[#EFE9DF]/60 px-6 py-10 text-center transition hover:border-[#A0714F]">
              <span className="text-xl" style={serif}>
                Escolher planta ou 3D
              </span>
              <span className="text-sm text-[#8A877F]">
                PDF ou imagem. Se o PDF tiver mais de 5 páginas, você escolhe só as deste ambiente.
              </span>
              <input
                type="file"
                multiple
                accept=".pdf,image/*"
                onChange={(e) => {
                  escolherArquivos(idx, e.target.files);
                  e.target.value = "";
                }}
                className="sr-only"
              />
            </label>

            {a.files.length > 0 && (
              <ul className="mt-4 divide-y divide-[#1E1E1C]/10 border-y border-[#1E1E1C]/10">
                {a.files.map((f, fIdx) => (
                  <li key={fIdx} className="flex items-center justify-between gap-4 py-3 text-sm">
                    <span className="truncate">
                      {f.fileName}
                      <span className="text-[#8A877F]">
                        {" "}
                        · {f.sizeMb} MB{f.pageCount ? ` · ${f.pageCount} pág.` : ""}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => removerArquivo(idx, fIdx)}
                      className="shrink-0 text-[#8A877F] hover:text-[#1E1E1C]"
                      aria-label={`Remover ${f.fileName}`}
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}

        {ambientes.length < 4 && (
          <button
            type="button"
            onClick={() => setAmbientes([...ambientes, novoAmbiente(ambientes.length + 1)])}
            className={botaoSecundario}
          >
            + Adicionar outro ambiente ({ambientes.length}/4)
          </button>
        )}
      </section>

      {/* ENVIO */}
      <section className="mt-20 space-y-8 border-t border-[#1E1E1C]/10 pt-10">
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-[#1E1E1C]/80">
          <input
            type="checkbox"
            checked={querAvaliacaoHumana}
            onChange={(e) => setQuerAvaliacaoHumana(e.target.checked)}
            className="mt-1 h-4 w-4 accent-[#A0714F]"
          />
          <span>
            Opcional: quero que alguém da dLuxo também olhe o meu projeto e me chame no WhatsApp.
          </span>
        </label>

        {error && <div className={avisoErro}>{error}</div>}

        <button type="button" onClick={() => enviar()} className={`${botaoPrincipal} w-full sm:w-auto`}>
          Ver meu orçamento grátis <span aria-hidden>→</span>
        </button>
      </section>
    </main>
  );
}
