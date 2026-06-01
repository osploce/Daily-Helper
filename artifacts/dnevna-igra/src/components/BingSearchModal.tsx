import { useState } from "react";
import { X, Search, Globe } from "lucide-react";
import { motion } from "framer-motion";

interface Props {
  onSelect: (url: string) => void;
  onClose: () => void;
}

export function BingSearchModal({ onSelect, onClose }: Props) {
  const [query, setQuery] = useState("");
  const [pasteUrl, setPasteUrl] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  function doSearch() {
    if (!query.trim()) return;
    window.open(
      `https://www.bing.com/images/search?q=${encodeURIComponent(query.trim())}&form=HDRSC2`,
      "_blank",
    );
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 px-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-card rounded-3xl p-5 w-full max-w-sm shadow-xl space-y-4"
      >
        <div className="flex items-center justify-between">
          <p className="font-bold text-base flex items-center gap-2">
            <Globe className="w-4 h-4 text-primary" /> Slika s interneta
          </p>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-muted flex items-center justify-center text-muted-foreground hover:bg-muted/80"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          <p className="text-xs text-muted-foreground font-semibold">1. Traži sliku na Bingu</p>
          <div className="flex gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Pretraži slike..."
              onKeyDown={(e) => e.key === "Enter" && doSearch()}
              className="flex-1 border border-input rounded-xl px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              onClick={doSearch}
              className="px-3 py-2 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:opacity-90 transition flex items-center gap-1.5"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs text-muted-foreground font-semibold">
            2. Desni klik na sliku → "Kopiraj adresu slike", zalijepi ovdje
          </p>
          <div className="flex gap-2">
            <input
              value={pasteUrl}
              onChange={(e) => { setPasteUrl(e.target.value); setShowPreview(false); }}
              placeholder="https://..."
              className="flex-1 border border-input rounded-xl px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              onClick={() => pasteUrl.trim() && setShowPreview(true)}
              className="px-3 py-2 rounded-xl bg-muted text-foreground font-bold text-sm hover:bg-muted/80 transition"
              title="Pregled"
            >
              👁
            </button>
          </div>
          {showPreview && pasteUrl.trim() && (
            <div className="flex justify-center">
              <img
                src={pasteUrl.trim()}
                alt="Pregled"
                className="max-h-24 max-w-full rounded-xl object-contain border border-card-border"
                onError={() => setShowPreview(false)}
              />
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-muted text-muted-foreground font-bold text-sm hover:bg-muted/80 transition"
          >
            Odustani
          </button>
          <button
            onClick={() => { if (pasteUrl.trim()) onSelect(pasteUrl.trim()); }}
            disabled={!pasteUrl.trim()}
            className="flex-1 py-2.5 rounded-xl bg-emerald-500 text-white font-bold text-sm hover:bg-emerald-600 transition disabled:opacity-40"
          >
            Odaberi
          </button>
        </div>
      </motion.div>
    </div>
  );
}
