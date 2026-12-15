"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { FileWarning, CheckSquare, Square, Scissors, X } from "lucide-react";

interface PdfPageSelectorModalProps {
  fileName: string;
  pageCount: number;
  maxPagesAllowed: number;
  rawBytes: Uint8Array;
  onConfirmExtracted: (newBytes: Uint8Array, newName: string) => void;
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
      onConfirmExtracted(newBytes, `${cleanBase}_pags_${labelPages}.pdf`);
    } finally {
      setExtracting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="glass-panel rounded-3xl max-w-2xl w-full p-7 space-y-6 border-dluxo-bronze shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <FileWarning className="w-7 h-7 text-amber-400 shrink-0" />
            <div>
              <h3 className="font-serif text-2xl text-dluxo-sand">
                PDF com {pageCount} páginas detectado
              </h3>
              <p className="text-xs text-dluxo-stone mt-0.5">
                Para manter a análise rápida e precisa, selecione apenas as páginas da planta baixa e
                vistas deste ambiente (máx. {maxPagesAllowed} páginas).
              </p>
            </div>
          </div>
          <button onClick={onCancel} className="text-dluxo-stone hover:text-dluxo-sand">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-64 overflow-y-auto grid grid-cols-4 sm:grid-cols-6 gap-2.5 p-2 rounded-xl bg-dluxo-obsidian border border-white/10">
          {Array.from({ length: pageCount }).map((_, idx) => {
            const isChecked = selected.includes(idx);
            const disabled = !isChecked && selected.length >= maxPagesAllowed;
            return (
              <button
                key={idx}
                type="button"
                disabled={disabled}
                onClick={() => togglePage(idx)}
                className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition ${
                  isChecked
                    ? "bg-dluxo-bronze text-dluxo-obsidian border-dluxo-bronze"
                    : disabled
                    ? "opacity-35 border-white/5 text-dluxo-stone cursor-not-allowed"
                    : "bg-dluxo-charcoal border-white/10 text-dluxo-sand hover:border-dluxo-bronze/50"
                }`}
              >
                {isChecked ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                <span>Pág. {idx + 1}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-dluxo-bronzeLight font-semibold">
            {selected.length} de {maxPagesAllowed} páginas selecionadas
          </span>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2.5 rounded-xl border border-white/15 text-xs text-dluxo-stone hover:text-dluxo-sand"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={selected.length === 0 || extracting}
              onClick={handleExtract}
              className="px-5 py-2.5 rounded-xl bg-dluxo-bronze text-dluxo-obsidian font-bold text-xs uppercase tracking-wider inline-flex items-center gap-2 disabled:opacity-40"
            >
              <Scissors className="w-4 h-4" />
              {extracting ? "Recortando Páginas..." : "Usar Apenas Páginas Selecionadas"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
