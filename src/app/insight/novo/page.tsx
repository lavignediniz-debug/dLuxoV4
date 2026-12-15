"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PDFDocument } from "pdf-lib";
import { PdfPageSelectorModal } from "@/components/insight/PdfPageSelectorModal";
import {
  Plus,
  Trash2,
  Upload,
  FileCheck2,
  Sparkles,
  Ruler,
  AlertTriangle,
} from "lucide-react";

interface RoomFileState {
  fileName: string;
  mimeType: string;
  sizeMb: number;
  pageCount?: number;
  base64Data: string;
}

interface RoomDraft {
  roomName: string;
  roomType: string;
  userAnchorMeters: string;
  files: RoomFileState[];
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export default function NovoDiagnosticoPage() {
  const router = useRouter();
  const [userSession, setUserSession] = useState<{
    userId: string;
    name: string;
    cep: string;
    city: string;
  } | null>(null);

  const [obraNeighborhood, setObraNeighborhood] = useState("Caminho das Árvores");
  const [constructionStage, setConstructionStage] = useState("PRE_PINTURA");
  const [architectName, setArchitectName] = useState("");
  const [clientNotes, setClientNotes] = useState("");
  const [whatsappHumanEvalOptIn, setWhatsappHumanEvalOptIn] = useState(false);

  const [rooms, setRooms] = useState<RoomDraft[]>([
    {
      roomName: "Cozinha Gourmet Principal",
      roomType: "COZINHA_GOURMET",
      userAnchorMeters: "3.80",
      files: [],
    },
  ]);

  const [pendingLargePdf, setPendingLargePdf] = useState<{
    roomIdx: number;
    fileName: string;
    pageCount: number;
    rawBytes: Uint8Array;
  } | null>(null);

  const [anchorQuestionModal, setAnchorQuestionModal] = useState<{
    roomIdx: number;
    question: string;
    tempValue: string;
  } | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const raw = sessionStorage.getItem("dluxo_insight_user");
    if (!raw) {
      router.replace("/insight");
      return;
    }
    setUserSession(JSON.parse(raw));
  }, [router]);

  const addRoom = () => {
    if (rooms.length >= 4) return;
    setRooms([
      ...rooms,
      {
        roomName: `Ambiente ${rooms.length + 1}`,
        roomType: "SUITE_CLOSET",
        userAnchorMeters: "3.40",
        files: [],
      },
    ]);
  };

  const removeRoom = (idx: number) => {
    if (rooms.length <= 1) return;
    setRooms(rooms.filter((_, i) => i !== idx));
  };

  const handleFileChange = async (
    roomIdx: number,
    fileList: FileList | null
  ) => {
    if (!fileList || fileList.length === 0) return;
    setError("");

    for (const file of Array.from(fileList)) {
      const sizeMb = Number((file.size / (1024 * 1024)).toFixed(2));
      if (sizeMb > 10) {
        setError(
          `O arquivo "${file.name}" tem ${sizeMb} MB. Limite máximo de 10 MB por arquivo para evitar envio de cadernos pesados.`
        );
        continue;
      }

      const buffer = new Uint8Array(await file.arrayBuffer());
      const isPdf =
        file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

      if (isPdf) {
        try {
          const doc = await PDFDocument.load(buffer, { ignoreEncryption: true });
          const pages = doc.getPageCount();
          if (pages > 5) {
            setPendingLargePdf({
              roomIdx,
              fileName: file.name,
              pageCount: pages,
              rawBytes: buffer,
            });
            return;
          }
          appendValidatedFile(roomIdx, {
            fileName: file.name,
            mimeType: "application/pdf",
            sizeMb,
            pageCount: pages,
            base64Data: uint8ToBase64(buffer),
          });
        } catch {
          setError(`Não foi possível ler o PDF "${file.name}".`);
        }
      } else {
        appendValidatedFile(roomIdx, {
          fileName: file.name,
          mimeType: file.type || "image/jpeg",
          sizeMb,
          base64Data: uint8ToBase64(buffer),
        });
      }
    }
  };

  const appendValidatedFile = (roomIdx: number, newFile: RoomFileState) => {
    setRooms((prev) =>
      prev.map((r, i) =>
        i === roomIdx ? { ...r, files: [...r.files.slice(0, 5), newFile] } : r
      )
    );
  };

  const submitAnalysis = async (overrideRooms?: RoomDraft[]) => {
    if (!userSession) return;
    const targetRooms = overrideRooms ?? rooms;
    setSubmitting(true);
    setError("");

    try {
      const leadSourceChannel =
        sessionStorage.getItem("dluxo_lead_channel") || "DIRETO_SITE";
      const referringArchitect =
        sessionStorage.getItem("dluxo_ref_architect") || undefined;

      const payload = {
        userId: userSession.userId,
        obraCep: userSession.cep,
        obraNeighborhood,
        constructionStage,
        architectName,
        clientNotes,
        leadSourceChannel,
        referringArchitect,
        whatsappHumanEvalOptIn,
        rooms: targetRooms.map((r) => ({
          roomName: r.roomName,
          roomType: r.roomType,
          userAnchorMeters: r.userAnchorMeters ? Number(r.userAnchorMeters) : undefined,
          files: r.files.map((f) => ({
            fileName: f.fileName,
            mimeType: f.mimeType,
            base64Data: f.base64Data,
          })),
        })),
      };

      const res = await fetch("/api/insight/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.needsScaleAnchor) {
        setSubmitting(false);
        setAnchorQuestionModal({
          roomIdx: data.roomIndex ?? 0,
          question: data.anchorPromptQuestion,
          tempValue: "3.50",
        });
        return;
      }

      if (!data.ok) {
        throw new Error(data.error || "Erro ao analisar ambientes.");
      }

      router.push(`/insight/painel/${data.sessionId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha no processamento.");
      setSubmitting(false);
    }
  };

  if (submitting) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-dluxo-bronze/20 border border-dluxo-bronze mx-auto flex items-center justify-center animate-pulse">
          <Sparkles className="w-8 h-8 text-dluxo-bronze" />
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl text-dluxo-sand">
          Engenharia DLUXO Insight analisando seus ambientes...
        </h1>
        <p className="text-sm text-dluxo-stone max-w-xl mx-auto leading-relaxed">
          Verificando referências dimensionais, mapeando pontos que exigem marcenaria
          pura vs. modulado, avaliando zonas úmidas (Hidrófugo / Naval Resinado / WFP) e
          calculando as 5 faixas reais do mercado de Salvador.
        </p>
        <div className="glass-panel rounded-2xl p-5 text-xs text-dluxo-bronzeLight max-w-lg mx-auto">
          Sabia que em Salvador deixar os topos traseiros do armário sem fita é a causa nº 1
          de estufamento e cheiro de mofo? Na DLUXO, vedar todos os 4 topos é obrigatório.
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {pendingLargePdf && (
        <PdfPageSelectorModal
          fileName={pendingLargePdf.fileName}
          pageCount={pendingLargePdf.pageCount}
          maxPagesAllowed={5}
          rawBytes={pendingLargePdf.rawBytes}
          onCancel={() => setPendingLargePdf(null)}
          onConfirmExtracted={(newBytes, newName) => {
            appendValidatedFile(pendingLargePdf.roomIdx, {
              fileName: newName,
              mimeType: "application/pdf",
              sizeMb: Number((newBytes.byteLength / (1024 * 1024)).toFixed(2)),
              pageCount: 5,
              base64Data: uint8ToBase64(newBytes),
            });
            setPendingLargePdf(null);
          }}
        />
      )}

      {anchorQuestionModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="glass-panel rounded-3xl max-w-md w-full p-7 space-y-5">
            <h3 className="font-serif text-2xl text-dluxo-sand">
              Confirmação Rápida de 1 Medida
            </h3>
            <p className="text-xs text-dluxo-sand/85 leading-relaxed">
              {anchorQuestionModal.question}
            </p>
            <input
              type="number"
              step="0.05"
              value={anchorQuestionModal.tempValue}
              onChange={(e) =>
                setAnchorQuestionModal({
                  ...anchorQuestionModal,
                  tempValue: e.target.value,
                })
              }
              className="w-full px-4 py-3 rounded-xl bg-dluxo-obsidian border border-dluxo-bronze text-sm text-dluxo-sand"
            />
            <button
              type="button"
              onClick={() => {
                const updated = rooms.map((r, i) =>
                  i === anchorQuestionModal.roomIdx
                    ? { ...r, userAnchorMeters: anchorQuestionModal.tempValue }
                    : r
                );
                setRooms(updated);
                setAnchorQuestionModal(null);
                submitAnalysis(updated);
              }}
              className="w-full py-3 rounded-xl bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold uppercase tracking-wider"
            >
              Confirmar Medida e Concluir Diagnóstico
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] text-dluxo-bronze font-semibold">
            Obra em {userSession?.city || "Salvador"} · CEP {userSession?.cep}
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-dluxo-sand mt-1">
            Configurar Ambientes do Diagnóstico (Até 4)
          </h1>
        </div>
        <span className="text-xs text-dluxo-stone">
          Máx. 10 MB por arquivo · Máx. 5 páginas de PDF por ambiente
        </span>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/40 text-xs text-rose-200 flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* CONTEXTO GERAL DA OBRA */}
      <div className="rounded-3xl border border-white/10 bg-dluxo-charcoal p-6 sm:p-7 grid grid-cols-1 md:grid-cols-3 gap-5">
        <div>
          <label className="block text-xs uppercase tracking-wider text-dluxo-stone mb-1.5">
            Bairro / Condomínio
          </label>
          <input
            value={obraNeighborhood}
            onChange={(e) => setObraNeighborhood(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-wider text-dluxo-stone mb-1.5">
            Estágio Atual da Obra
          </label>
          <select
            value={constructionStage}
            onChange={(e) => setConstructionStage(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand"
          >
            <option value="PRE_PINTURA">Pré-Pintura / Pedras e Gesso Prontos (Ideal)</option>
            <option value="PRONTA">Obra Pronta / Imóvel Entregue</option>
            <option value="OBRA_BRUTA">Obra Civil Bruta em Andamento</option>
            <option value="PLANTA">Fase de Projeto Arquitetônico</option>
          </select>
        </div>
        <div>
          <label className="block text-xs uppercase tracking-wider text-dluxo-stone mb-1.5">
            Arquiteto / Escritório (Opcional)
          </label>
          <input
            value={architectName}
            onChange={(e) => setArchitectName(e.target.value)}
            placeholder="Nome do profissional autor"
            className="w-full px-3.5 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand"
          />
        </div>
        <div className="md:col-span-3">
          <label className="block text-xs uppercase tracking-wider text-dluxo-stone mb-1.5">
            Prioridades ou Desejos para este Sonho (Opcional)
          </label>
          <input
            value={clientNotes}
            onChange={(e) => setClientNotes(e.target.value)}
            placeholder="Ex.: Apartamento perto da praia, quero máxima durabilidade na cozinha e economizar no quarto de hóspedes..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand"
          />
        </div>
      </div>

      {/* CARDS DOS ATÉ 4 AMBIENTES */}
      <div className="space-y-6">
        {rooms.map((room, idx) => (
          <div
            key={idx}
            className="rounded-3xl border border-dluxo-bronze/30 bg-dluxo-charcoal p-6 sm:p-7 space-y-5"
          >
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-dluxo-bronze/15 text-dluxo-bronzeLight text-xs font-bold">
                Ambiente {idx + 1} de {rooms.length}
              </span>
              {rooms.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeRoom(idx)}
                  className="text-xs text-rose-400 hover:underline inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remover ambiente
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-dluxo-stone mb-1.5">
                  Nome do Ambiente
                </label>
                <input
                  value={room.roomName}
                  onChange={(e) => {
                    const next = [...rooms];
                    next[idx].roomName = e.target.value;
                    setRooms(next);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-dluxo-stone mb-1.5">
                  Tipologia Principal
                </label>
                <select
                  value={room.roomType}
                  onChange={(e) => {
                    const next = [...rooms];
                    next[idx].roomType = e.target.value;
                    setRooms(next);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand"
                >
                  <option value="COZINHA_GOURMET">Cozinha / Espaço Gourmet</option>
                  <option value="LIVING_SALA_HALL">Living / Home TV / Hall / Painéis</option>
                  <option value="SUITE_CLOSET">Suíte Master / Closet / Dormitório</option>
                  <option value="BANHEIRO_LAVABO">Banheiro / Lavabo</option>
                  <option value="LAVANDERIA_SERVICO">Lavanderia / Área Técnica</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-dluxo-stone mb-1.5 flex items-center gap-1">
                  <Ruler className="w-3.5 h-3.5 text-dluxo-bronze" />
                  Medida de Referência (Parede Principal em m)
                </label>
                <input
                  type="number"
                  step="0.05"
                  value={room.userAnchorMeters}
                  onChange={(e) => {
                    const next = [...rooms];
                    next[idx].userAnchorMeters = e.target.value;
                    setRooms(next);
                  }}
                  placeholder="Ex.: 3.80"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-dashed border-dluxo-bronze/40 bg-dluxo-obsidian/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-dluxo-sand">
                  Enviar Planta Baixa (PDF/IMG) + Imagens 3D deste Ambiente
                </div>
                <div className="text-[11px] text-dluxo-stone">
                  Se o PDF do seu arquiteto tiver mais de 5 páginas, nosso seletor abrirá
                  automaticamente para você escolher apenas as pranchas deste ambiente.
                </div>
              </div>
              <label className="cursor-pointer shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-dluxo-graphite border border-dluxo-bronze/40 text-xs font-semibold text-dluxo-bronzeLight hover:border-dluxo-bronze transition">
                <Upload className="w-4 h-4" />
                Selecionar Arquivos
                <input
                  type="file"
                  multiple
                  accept=".pdf,image/*"
                  onChange={(e) => handleFileChange(idx, e.target.files)}
                  className="hidden"
                />
              </label>
            </div>

            {room.files.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {room.files.map((f, fIdx) => (
                  <span
                    key={fIdx}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/40 border border-emerald-500/30 text-emerald-200 text-xs"
                  >
                    <FileCheck2 className="w-3.5 h-3.5 text-emerald-400" />
                    {f.fileName} ({f.sizeMb} MB{f.pageCount ? ` · ${f.pageCount} pág.` : ""})
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}

        {rooms.length < 4 && (
          <button
            type="button"
            onClick={addRoom}
            className="w-full py-3.5 rounded-2xl border border-dashed border-white/20 text-xs font-bold uppercase tracking-wider text-dluxo-sand/80 hover:border-dluxo-bronze hover:text-dluxo-bronzeLight transition flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Adicionar Mais 1 Ambiente ({rooms.length}/4)
          </button>
        )}
      </div>

      {/* PERMISSÃO GENTIL OPCIONAL + DISPARO */}
      <div className="rounded-3xl border border-dluxo-bronze/40 bg-dluxo-graphite p-6 sm:p-8 space-y-5">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={whatsappHumanEvalOptIn}
            onChange={(e) => setWhatsappHumanEvalOptIn(e.target.checked)}
            className="mt-1 accent-[#B89158] w-4 h-4"
          />
          <span className="text-xs sm:text-sm text-dluxo-sand/90 leading-relaxed">
            <strong>Opcional e sem pressão:</strong> Desejo que um engenheiro orçamentista
            da DLUXO também faça uma avaliação humana gratuita deste projeto e me chame no
            WhatsApp.
          </span>
        </label>

        <button
          type="button"
          onClick={() => submitAnalysis()}
          className="w-full py-4 rounded-xl bg-dluxo-bronze text-dluxo-obsidian font-bold text-sm uppercase tracking-wider hover:bg-dluxo-bronzeLight transition shadow-xl shadow-dluxo-bronze/20"
        >
          Gerar Meu Diagnóstico Interativo no Site Agora →
        </button>
      </div>
    </div>
  );
}
