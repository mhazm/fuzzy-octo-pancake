"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { Building2, Check, ChevronDown, Search, X, Edit3 } from "lucide-react";
import { COMPANY_TIERS, getCompanyTierStyle } from "@/lib/companyReputation";

export interface SelectedCompanyValue {
  companyName: string;
  companyBrandSlug: string;
  companyAliases: string[];
  companyLogoUrl: string;
  score?: number;
  tier?: number;
  tierLabel?: string;
}

interface CompanyOption {
  brandSlug: string;
  name: string;
  logoUrl: string;
  gameId: string;
  score: number;
  tier: number;
  tierLabel: string;
  cityCount: number;
  aliases: string[];
}

interface Props {
  gameId: string;
  value: SelectedCompanyValue;
  onChange: (next: SelectedCompanyValue) => void;
}

export default function CompanySingleSelect({ gameId, value, onChange }: Props) {
  const [options, setOptions] = useState<CompanyOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState<number>(0);
  const [manualMode, setManualMode] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/companies/options?game=${gameId === "2" ? "2" : "1"}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (data?.success && Array.isArray(data.companies)) {
          setOptions(data.companies);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [gameId]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const selectedOption = useMemo(() => {
    if (!options.length) return null;
    if (value.companyBrandSlug) {
      const bySlug = options.find((o) => o.brandSlug === value.companyBrandSlug);
      if (bySlug) return bySlug;
    }
    if (value.companyName) {
      const norm = value.companyName.trim().toLowerCase();
      return options.find((o) => o.name.toLowerCase() === norm) || null;
    }
    return null;
  }, [options, value.companyBrandSlug, value.companyName]);

  const filteredOptions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return options.filter((opt) => {
      if (tierFilter > 0 && opt.tier !== tierFilter) return false;
      if (!q) return true;
      return (
        opt.name.toLowerCase().includes(q) ||
        opt.brandSlug.toLowerCase().includes(q) ||
        opt.aliases.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [options, search, tierFilter]);

  if (manualMode) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-amber-500 font-semibold">
            Mode Input Manual (untuk perusahaan mod atau di luar daftar resmi)
          </span>
          <button
            type="button"
            onClick={() => setManualMode(false)}
            className="text-xs font-bold text-primary hover:underline cursor-pointer"
          >
            Kembali ke Daftar Resmi
          </button>
        </div>
        <input
          type="text"
          value={value.companyName}
          onChange={(e) =>
            onChange({
              companyName: e.target.value,
              companyBrandSlug: "",
              companyAliases: [],
              companyLogoUrl: "",
            })
          }
          placeholder="Ketik nama perusahaan persis seperti di dalam game..."
          className="w-full px-4 py-3 rounded-xl bg-background/70 border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative space-y-2">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-background/70 border border-border hover:border-primary/50 text-left transition-all cursor-pointer"
      >
        {selectedOption ? (
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-9 px-2.5 rounded-lg bg-slate-900 border border-white/10 flex items-center justify-center shrink-0">
              {selectedOption.logoUrl ? (
                <img
                  src={selectedOption.logoUrl}
                  alt={selectedOption.name}
                  className="h-5 max-w-[84px] w-auto object-contain"
                />
              ) : (
                <Building2 className="w-4 h-4 text-slate-400" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-foreground truncate">
                {selectedOption.name}
              </div>
              <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                <span className={getCompanyTierStyle(selectedOption.score).accentTextClass}>
                  {selectedOption.tierLabel} ({selectedOption.score.toFixed(1)}%)
                </span>
                <span>&bull;</span>
                <span>{selectedOption.cityCount} kota</span>
              </div>
            </div>
          </div>
        ) : value.companyName ? (
          <div className="flex items-center gap-2.5 min-w-0">
            <Building2 className="w-4 h-4 text-amber-500 shrink-0" />
            <div className="min-w-0">
              <div className="text-sm font-bold text-foreground truncate">{value.companyName}</div>
              <div className="text-[11px] text-amber-500">Nama kustom (tidak ada di daftar resmi)</div>
            </div>
          </div>
        ) : (
          <span className="text-sm text-muted-foreground">
            {loading
              ? "Memuat daftar perusahaan resmi..."
              : `Pilih perusahaan resmi ${gameId === "2" ? "ATS" : "ETS2"} (${options.length} mitra)...`}
          </span>
        )}
        <ChevronDown
          className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Panel */}
      {open && (
        <div className="absolute z-40 mt-1 w-full rounded-2xl bg-card border border-border shadow-2xl overflow-hidden">
          {/* Search + Tier Filter */}
          <div className="p-3 border-b border-border/60 space-y-2.5 bg-background/80">
            <div className="relative">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama perusahaan..."
                className="w-full pl-9 pr-8 py-2 rounded-xl bg-background border border-border/70 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setTierFilter(0)}
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border cursor-pointer ${
                  tierFilter === 0
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background text-muted-foreground border-border/60"
                }`}
              >
                Semua
              </button>
              {COMPANY_TIERS.map((t) => (
                <button
                  key={t.tier}
                  type="button"
                  onClick={() => setTierFilter(t.tier)}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border cursor-pointer ${
                    tierFilter === t.tier
                      ? t.badgeClass
                      : "bg-background text-muted-foreground border-border/60"
                  }`}
                >
                  T{t.tier} {t.bonusPct > 0 ? `+${t.bonusPct}%` : ""}
                </button>
              ))}
            </div>
          </div>

          {/* Options List */}
          <div className="max-h-72 overflow-y-auto divide-y divide-border/40">
            {filteredOptions.length === 0 ? (
              <div className="p-6 text-center text-xs text-muted-foreground">
                Tidak ada perusahaan yang cocok dengan pencarian.
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = selectedOption?.brandSlug === opt.brandSlug;
                const tierStyle = getCompanyTierStyle(opt.score);
                return (
                  <button
                    key={opt.brandSlug}
                    type="button"
                    onClick={() => {
                      onChange({
                        companyName: opt.name,
                        companyBrandSlug: opt.brandSlug,
                        companyAliases: opt.aliases,
                        companyLogoUrl: opt.logoUrl,
                        score: opt.score,
                        tier: opt.tier,
                        tierLabel: opt.tierLabel,
                      });
                      setOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-left hover:bg-muted/60 transition-colors cursor-pointer ${
                      isSelected ? "bg-primary/10" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-8 w-20 px-1.5 rounded-lg bg-slate-900 border border-white/10 flex items-center justify-center shrink-0">
                        {opt.logoUrl ? (
                          <img
                            src={opt.logoUrl}
                            alt={opt.name}
                            loading="lazy"
                            className="h-5 max-w-[70px] w-auto object-contain"
                          />
                        ) : (
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-foreground truncate">{opt.name}</p>
                        <p className="text-[10px] text-muted-foreground tabular-nums">
                          {opt.cityCount} kota &bull; {opt.score.toFixed(1)}%
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${tierStyle.badgeClass}`}
                      >
                        {opt.tierLabel}
                      </span>
                      {isSelected && <Check className="w-4 h-4 text-primary" />}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Manual Fallback Footer */}
          <div className="p-2.5 border-t border-border/60 bg-muted/30 flex items-center justify-between">
            <span className="text-[10px] text-muted-foreground">
              Menampilkan {filteredOptions.length} perusahaan resmi
            </span>
            <button
              type="button"
              onClick={() => {
                setManualMode(true);
                setOpen(false);
              }}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline cursor-pointer"
            >
              <Edit3 className="w-3 h-3" />
              Input nama manual
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
