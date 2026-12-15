"use client";

import { useState } from "react";
import { AdminNav } from "@/components/admin/AdminNav";
import { Plus, CheckCircle2 } from "lucide-react";

export default function AdminConteudoPage() {
  const [section, setSection] = useState("PORTFOLIO");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [category, setCategory] = useState("Cozinhas & Gourmet");
  const [locationOrTime, setLocationOrTime] = useState("Horto Florestal — Salvador/BA");
  const [highlightsText, setHighlightsText] = useState("");
  const [okMsg, setOkMsg] = useState("");

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    const lines = highlightsText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    const meta =
      section === "PORTFOLIO"
        ? { area: "Sob Medida", location: locationOrTime, highlights: lines }
        : { readTime: locationOrTime || "4 min", takeaways: lines };

    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section, title, subtitle, category, meta }),
    });

    if (res.ok) {
      setTitle("");
      setSubtitle("");
      setHighlightsText("");
      setOkMsg("Conteúdo publicado ao vivo no Portal DLUXO Signature!");
      setTimeout(() => setOkMsg(""), 3500);
    }
  };

  return (
    <div>
      <AdminNav />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <form
          onSubmit={handlePublish}
          className="rounded-3xl border border-white/10 bg-dluxo-charcoal p-7 sm:p-8 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-dluxo-sand">
              Publicar Obra no Portfólio ou Artigo em Dicas DLUXO
            </h2>
            {okMsg && (
              <span className="text-xs text-emerald-300 inline-flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> {okMsg}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase text-dluxo-stone mb-1.5">
                Destino no Site
              </label>
              <select
                value={section}
                onChange={(e) => setSection(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand"
              >
                <option value="PORTFOLIO">Portfólio de Projetos (/projetos)</option>
                <option value="BLOG_POST">Dicas &amp; Notícias (/dicas-e-noticias)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs uppercase text-dluxo-stone mb-1.5">
                Categoria
              </label>
              <input
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase text-dluxo-stone mb-1.5">
              Título Principal
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex.: Cozinha Gourmet em Placa WFP — Alphaville Salvador"
              className="w-full px-3.5 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand"
            />
          </div>

          <div>
            <label className="block text-xs uppercase text-dluxo-stone mb-1.5">
              Resumo / Subtítulo
            </label>
            <textarea
              required
              rows={2}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand"
            />
          </div>

          <div>
            <label className="block text-xs uppercase text-dluxo-stone mb-1.5">
              {section === "PORTFOLIO"
                ? "Bairro / Localização em Salvador"
                : "Tempo Estimado de Leitura (ex.: 4 min)"}
            </label>
            <input
              value={locationOrTime}
              onChange={(e) => setLocationOrTime(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand"
            />
          </div>

          <div>
            <label className="block text-xs uppercase text-dluxo-stone mb-1.5">
              Destaques Técnicos / Pontos-Chave (1 por linha)
            </label>
            <textarea
              rows={4}
              value={highlightsText}
              onChange={(e) => setHighlightsText(e.target.value)}
              placeholder={"Vedação nos 4 topos + ABS 1mm\nDobradiças Inox 304\nMedição a laser na pré-pintura"}
              className="w-full px-3.5 py-2.5 rounded-xl bg-dluxo-obsidian border border-white/15 text-sm text-dluxo-sand"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-dluxo-bronze text-dluxo-obsidian text-xs font-bold uppercase tracking-wider"
          >
            <Plus className="w-4 h-4" /> Publicar no Site DLUXO
          </button>
        </form>
      </div>
    </div>
  );
}
