"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Plus } from "lucide-react";

interface CalibrationProps {
  initialConfig: {
    m2MarcenariaSimples: number;
    m2MarcenariaMedia: number;
    m2DluxoAltoPadrao: number;
    m2LojaModuladoPadrao: number;
    m2LojaModuladoAltoPadrao: number;
    maxFileSizeMb: number;
    maxPdfPagesPerRoom: number;
    whatsappOfficialNumber: string;
    instagramHandle: string;
  };
  suppliers: Array<{
    id: string;
    category: string;
    brand: string;
    modelName: string;
    tier: string;
  }>;
  competitors: Array<{
    id: string;
    name: string;
    marketCategory: string;
    typicalPriceDeltaPct: number;
  }>;
  regions: Array<{
    id: string;
    label: string;
    cepStart: string;
    cepEnd: string;
  }>;
}

export function CalibrationClientForms({
  initialConfig,
  suppliers,
  competitors,
  regions,
}: CalibrationProps) {
  const router = useRouter();
  const [cfg, setCfg] = useState(initialConfig);
  const [savedMsg, setSavedMsg] = useState("");

  const [newSup, setNewSup] = useState({
    category: "CORREDICA",
    brand: "",
    modelName: "",
    tier: "UPGRADE_PREMIUM",
    technicalSummary: "",
    applicationHint: "",
  });

  const [newComp, setNewComp] = useState({
    name: "",
    marketCategory: "MODULADO_LUXO",
    neighborhood: "Caminho das Árvores",
    strengths: "",
    limitationsVsDluxo: "",
    typicalPriceDeltaPct: "30",
  });

  const handleSavePricing = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/calibration", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "UPDATE_PRICING", ...cfg }),
    });
    if (res.ok) {
      setSavedMsg("Parâmetros de Salvador salvos com sucesso!");
      router.refresh();
      setTimeout(() => setSavedMsg(""), 3000);
    }
  };

  const handleAddSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/calibration", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "ADD_SUPPLIER", ...newSup }),
    });
    if (res.ok) {
      setNewSup({
        category: "CORREDICA",
        brand: "",
        modelName: "",
        tier: "UPGRADE_PREMIUM",
        technicalSummary: "",
        applicationHint: "",
      });
      router.refresh();
    }
  };

  const handleAddCompetitor = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/calibration", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "ADD_COMPETITOR", ...newComp }),
    });
    if (res.ok) {
      setNewComp({
        name: "",
        marketCategory: "MODULADO_LUXO",
        neighborhood: "Caminho das Árvores",
        strengths: "",
        limitationsVsDluxo: "",
        typicalPriceDeltaPct: "30",
      });
      router.refresh();
    }
  };

  return (
    <div className="space-y-12">
      {/* 1. CALIBRAGEM DAS 5 FAIXAS EM R$/M² E TRAVAS DE UPLOAD */}
      <form
        onSubmit={handleSavePricing}
        className="rounded-3xl border border-dluxo-bronze/35 bg-dluxo-charcoal p-7 space-y-6"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl text-dluxo-sand">
              1. Calibragem Regional (R$ / m² Equivalente) &amp; Limites de Upload
            </h2>
            <p className="text-xs text-dluxo-stone">
              Estes valores calibram instantaneamente as 5 faixas exibidas no DLUXO Insight.
            </p>
          </div>
          {savedMsg && (
            <span className="text-xs text-emerald-300 font-semibold">{savedMsg}</span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-[11px] uppercase text-dluxo-stone mb-1">
              1. Marcenaria Simples
            </label>
            <input
              type="number"
              value={cfg.m2MarcenariaSimples}
              onChange={(e) =>
                setCfg({ ...cfg, m2MarcenariaSimples: Number(e.target.value) })
              }
              className="w-full px-3 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase text-dluxo-stone mb-1">
              2. Marcenaria Média
            </label>
            <input
              type="number"
              value={cfg.m2MarcenariaMedia}
              onChange={(e) =>
                setCfg({ ...cfg, m2MarcenariaMedia: Number(e.target.value) })
              }
              className="w-full px-3 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase text-dluxo-bronze font-bold mb-1">
              3. Alto Padrão DLUXO (18mm)
            </label>
            <input
              type="number"
              value={cfg.m2DluxoAltoPadrao}
              onChange={(e) =>
                setCfg({ ...cfg, m2DluxoAltoPadrao: Number(e.target.value) })
              }
              className="w-full px-3 py-2.5 rounded-xl bg-dluxo-obsidian border-2 border-dluxo-bronze text-sm text-dluxo-bronzeLight font-bold"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase text-dluxo-stone mb-1">
              4. Loja Modulado Padrão
            </label>
            <input
              type="number"
              value={cfg.m2LojaModuladoPadrao}
              onChange={(e) =>
                setCfg({ ...cfg, m2LojaModuladoPadrao: Number(e.target.value) })
              }
              className="w-full px-3 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase text-dluxo-stone mb-1">
              5. Franquia Modulado Luxo
            </label>
            <input
              type="number"
              value={cfg.m2LojaModuladoAltoPadrao}
              onChange={(e) =>
                setCfg({ ...cfg, m2LojaModuladoAltoPadrao: Number(e.target.value) })
              }
              className="w-full px-3 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2">
          <div>
            <label className="block text-[11px] uppercase text-dluxo-stone mb-1">
              Limite Peso Arquivo (MB)
            </label>
            <input
              type="number"
              value={cfg.maxFileSizeMb}
              onChange={(e) =>
                setCfg({ ...cfg, maxFileSizeMb: Number(e.target.value) })
              }
              className="w-full px-3 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase text-dluxo-stone mb-1">
              Máx. Páginas PDF / Ambiente
            </label>
            <input
              type="number"
              value={cfg.maxPdfPagesPerRoom}
              onChange={(e) =>
                setCfg({ ...cfg, maxPdfPagesPerRoom: Number(e.target.value) })
              }
              className="w-full px-3 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase text-dluxo-stone mb-1">
              WhatsApp Oficial DLUXO
            </label>
            <input
              value={cfg.whatsappOfficialNumber}
              onChange={(e) =>
                setCfg({ ...cfg, whatsappOfficialNumber: e.target.value })
              }
              className="w-full px-3 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase text-dluxo-stone mb-1">
              @ Instagram Oficial
            </label>
            <input
              value={cfg.instagramHandle}
              onChange={(e) => setCfg({ ...cfg, instagramHandle: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand"
            />
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold uppercase tracking-wider"
        >
          <Save className="w-4 h-4" />
          Salvar Calibragem Econômica &amp; Travas
        </button>
      </form>

      {/* 2. ADICIONAR NOVOS FORNECEDORES AO CATÁLOGO DE AUTONOMIA DA IA */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <form
          onSubmit={handleAddSupplier}
          className="rounded-3xl border border-white/10 bg-dluxo-charcoal p-7 space-y-4"
        >
          <h3 className="font-serif text-2xl text-dluxo-sand">
            2. Catálogo de Fornecedores Homologados DLUXO ({suppliers.length} ativos)
          </h3>
          <p className="text-xs text-dluxo-stone">
            Tudo o que você cadastrar aqui entra imediatamente no repertório livre do
            consultor de IA para sugerir economias ou upgrades reais aos clientes.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <select
              value={newSup.category}
              onChange={(e) => setNewSup({ ...newSup, category: e.target.value })}
              className="px-3 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-xs text-dluxo-sand"
            >
              <option value="CHAPA_MDF">Chapa MDF / Painel</option>
              <option value="SUBSTRATO_NAVAL">Substrato Naval / WFP</option>
              <option value="CORREDICA">Corrediça / Gaveta</option>
              <option value="DOBRADICA">Dobradiça</option>
              <option value="DESLIZANTE">Sistema de Correr / Coplanar</option>
              <option value="ARTICULADOR">Articulador Basculante</option>
              <option value="ACESSORIO">Acessório / Aramado / LED</option>
            </select>
            <select
              value={newSup.tier}
              onChange={(e) => setNewSup({ ...newSup, tier: e.target.value })}
              className="px-3 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-xs text-dluxo-sand"
            >
              <option value="RACIONALIZACAO">Economia Inteligente</option>
              <option value="PADRAO_ALTO">Padrão Alto DLUXO</option>
              <option value="UPGRADE_PREMIUM">Upgrade Diferenciado</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input
              required
              placeholder="Marca (ex.: Blum, Hafele, FGVTN...)"
              value={newSup.brand}
              onChange={(e) => setNewSup({ ...newSup, brand: e.target.value })}
              className="px-3 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-xs text-dluxo-sand"
            />
            <input
              required
              placeholder="Linha / Modelo Técnico"
              value={newSup.modelName}
              onChange={(e) => setNewSup({ ...newSup, modelName: e.target.value })}
              className="px-3 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-xs text-dluxo-sand"
            />
          </div>

          <input
            required
            placeholder="Resumo técnico e benefício para o cliente"
            value={newSup.technicalSummary}
            onChange={(e) =>
              setNewSup({ ...newSup, technicalSummary: e.target.value })
            }
            className="w-full px-3 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-xs text-dluxo-sand"
          />
          <input
            required
            placeholder="Quando a IA deve recomendar este item?"
            value={newSup.applicationHint}
            onChange={(e) =>
              setNewSup({ ...newSup, applicationHint: e.target.value })
            }
            className="w-full px-3 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-xs text-dluxo-sand"
          />

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold uppercase tracking-wider"
          >
            <Plus className="w-4 h-4" /> Adicionar ao Catálogo DLUXO
          </button>
        </form>

        {/* 3. ADICIONAR FICHAS DE CONCORRENTES DE SALVADOR */}
        <form
          onSubmit={handleAddCompetitor}
          className="rounded-3xl border border-white/10 bg-dluxo-charcoal p-7 space-y-4"
        >
          <h3 className="font-serif text-2xl text-dluxo-sand">
            3. Inteligência de Concorrentes de Salvador ({competitors.length} perfis)
          </h3>
          <p className="text-xs text-dluxo-stone">
            Alimente especificidades dos concorrentes locais para o motor argumentar com
            propriedade sem citá-los depreciativamente.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <input
              required
              placeholder="Empresa / Grupo de Referência"
              value={newComp.name}
              onChange={(e) => setNewComp({ ...newComp, name: e.target.value })}
              className="px-3 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-xs text-dluxo-sand"
            />
            <select
              value={newComp.marketCategory}
              onChange={(e) =>
                setNewComp({ ...newComp, marketCategory: e.target.value })
              }
              className="px-3 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-xs text-dluxo-sand"
            >
              <option value="MODULADO_LUXO">Franquia Modulado Alto Padrão</option>
              <option value="MODULADO_PADRAO">Loja Modulado Padrão</option>
              <option value="MEDIA">Marcenaria Média Local</option>
              <option value="SIMPLES">Marcenaria Simples</option>
            </select>
          </div>

          <input
            required
            placeholder="Onde são fortes?"
            value={newComp.strengths}
            onChange={(e) => setNewComp({ ...newComp, strengths: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-xs text-dluxo-sand"
          />
          <input
            required
            placeholder="Limitações frente à engenharia DLUXO"
            value={newComp.limitationsVsDluxo}
            onChange={(e) =>
              setNewComp({ ...newComp, limitationsVsDluxo: e.target.value })
            }
            className="w-full px-3 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-xs text-dluxo-sand"
          />

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold uppercase tracking-wider"
          >
            <Plus className="w-4 h-4" /> Cadastrar Ficha Competitiva
          </button>
        </form>
      </div>

      {/* FAIXAS DE CEP ATIVAS */}
      <div className="rounded-3xl border border-white/10 bg-dluxo-charcoal p-7 space-y-3">
        <h3 className="font-serif text-xl text-dluxo-sand">
          Faixas de CEP Ativas (Filtro Anti-Gasto Fora da Área)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {regions.map((r) => (
            <div
              key={r.id}
              className="p-4 rounded-2xl bg-dluxo-obsidian border border-white/10 text-xs"
            >
              <div className="font-semibold text-dluxo-bronzeLight">{r.label}</div>
              <div className="text-dluxo-stone mt-1">
                CEPs: {r.cepStart} até {r.cepEnd}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
