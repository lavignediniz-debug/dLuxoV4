"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { botaoPrincipal, botaoSecundario } from "@/components/novo/estilo";

interface PdfPageSelectorModalProps {
  fileName: string;
  pageCount: number;
  maxPagesAllowed: number;
  rawBytes: Uint8Array;
  onConfirmExtracted: (newBytes: Uint8Array, newName: string, pageCount: number) => void;
  onCancel: () => void;
}

export function PdfPageSelectorModal({
  fileName,
  pageCount,
  maxPagesAllowed,
  rawBytes,
  onConfirmExtracted,
  onCancel,
}: PdfPageSelectorModalProps) {
  const [selected, setSelected] = useState<number[]>([0]);
  const [extracting, setExtracting] = useState(false);

  const togglePage = (idx: number) => {
    if (selected.includes(idx)) {
      setSelected(selected.filter((p) => p !== idx));
    } else {
      if (selected.length >= maxPagesAllowed) return;
      setSelected([...selected, idx].sort((a, b) => a - b));
    }
  };

  const handleExtract = async () => {
    if (selected.length === 0) return;
    setExtracting(true);
    try {
      const src = await PDFDocument.load(rawBytes, { ignoreEncryption: true });
      const out = await PDFDocument.create();
      const pages = await out.copyPages(src, selected);
      pages.forEach((p) => out.addPage(p));
      const newBytes = await out.save();
      const labelPages = selected.map((i) => i + 1).join("-");
      const cleanBase = fileName.replace(/\.pdf$/i, "");
      onConfirmExtracted(newBytes, `${cleanBase}_pags_${labelPages}.pdf`, selected.length);
    } finally {
      setExtracting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e0e0f]/60 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-paginas"
        className="max-h-[90svh] w-full max-w-2xl space-y-6 overflow-y-auto bg-white p-7 text-[#0e0e0f]"
      >
        <div>
          <h2 id="titulo-paginas" className="text-3xl font-light tracking-tight">
            Quais páginas são deste ambiente?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#5b5a5c]">
            <span className="break-all">{fileName}</span> tem {pageCount} páginas. Escolha até {maxPagesAllowed}: a
            planta e as vistas bastam.
          </p>
        </div>

        <div className="grid max-h-72 grid-cols-4 gap-1 overflow-y-auto sm:grid-cols-8">
          {Array.from({ length: pageCount }, (_, idx) => {
            const marcada = selected.includes(idx);
            return (
              <button
                key={idx}
                type="button"
                aria-pressed={marcada}
                aria-label={`Página ${idx + 1}`}
                disabled={!marcada && selected.length >= maxPagesAllowed}
                onClick={() => togglePage(idx)}
                className={`min-h-12 transition disabled:opacity-35 ${
                  marcada ? "bg-[#0e0e0f] text-white" : "bg-[#dddcdd] enabled:hover:bg-[#a9a7a9]"
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="text-sm text-[#5b5a5c]" aria-live="polite">
            {selected.length} de {maxPagesAllowed} escolhidas
          </span>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onCancel} className={botaoSecundario}>
              Não usar este PDF
            </button>
            <button
              type="button"
              disabled={selected.length === 0 || extracting}
              onClick={handleExtract}
              className={botaoPrincipal}
            >
              {extracting ? "Separando…" : "Usar estas páginas"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
