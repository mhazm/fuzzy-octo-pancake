"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import {
  Building2,
  Search,
  Trophy,
  Truck,
  Users,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Clock,
  Sparkles,
  Info,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import {
  COMPANY_TIERS,
  getCompanyTierStyle,
  isDecayWarning,
  formatRelativeDelivery,
} from "@/lib/companyReputation";

export interface CompanyDirectoryItem {
  gameId: string;
  game: string;
  brandSlug: string;
  name: string;
  logoUrl: string;
  branchCount: number;
  cityCount: number;
  score: number;
  tier: number;
  tierLabel: string;
  uniqueDrivers30d: number;
  lastDeliveredAt: string | null;
  activeContract?: {
    contractName: string;
    slug: string;
    reputationBoostMultiplier: number;
    endAt: string | null;
  } | null;
  stats: {
    totalJobs: number;
    perfectJobs: number;
    damagedJobs: number;
    canceledJobs: number;
    totalDistanceKm: number;
    totalBonusNcPaid: number;
  };
}

export interface CompanyDirectoryOverview {
  totalCompanies: number;
  ets2Companies: number;
  atsCompanies: number;
  servedCompanies: number;
  tier4Count: number;
  tier5Count: number;
  totalJobs: number;
  totalDistanceKm: number;
  totalBonusNcPaid: number;
  averageScore: number;
}

interface Props {
  initialOverview: CompanyDirectoryOverview;
  initialCompanies: CompanyDirectoryItem[];
  initialPagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export default function CompaniesDirectoryClient({
  initialOverview,
  initialCompanies,
  initialPagination,
}: Props) {
  const [overview, setOverview] = useState(initialOverview);
  const [companies, setCompanies] = useState<CompanyDirectoryItem[]>(initialCompanies);
  const [pagination, setPagination] = useState(initialPagination);

  const [game, setGame] = useState<"all" | "ets2" | "ats">("all");
  const [tier, setTier] = useState<number>(0);
  const [sort, setSort] = useState<string>("score_desc");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  const isFirstRender = useRef(true);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const fetchDirectory = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (game !== "all") qs.set("game", game);
      if (tier > 0) qs.set("tier", String(tier));
      if (debouncedSearch) qs.set("search", debouncedSearch);
      qs.set("sort", sort);
      qs.set("page", String(page));
      qs.set("limit", "24");

      const res = await fetch(`/api/companies?${qs.toString()}`);
      if (!res.ok) return;
      const data = await res.json();
      if (data.success) {
        setCompanies(data.companies || []);
        setPagination(data.pagination || initialPagination);
        if (data.overview) setOverview(data.overview);
      }
    } catch (err) {
      console.error("Failed loading companies directory:", err);
    } finally {
      setLoading(false);
    }
  }, [game, tier, debouncedSearch, sort, page, initialPagination]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    fetchDirectory();
  }, [fetchDirectory]);

  const handleGameChange = (next: "all" | "ets2" | "ats") => {
    setGame(next);
    setPage(1);
  };

  const handleTierChange = (next: number) => {
    setTier(next);
    setPage(1);
  };

  const handleSortChange = (next: string) => {
    setSort(next);
    setPage(1);
  };

  return (
    <div className="space-y-8">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-card/80 border border-border/60 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted-foreground">Total Perusahaan Mitra</span>
            <Building2 className="w-4 h-4 text-primary" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-foreground tabular-nums">
            {overview.totalCompanies.toLocaleString("id-ID")}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            {overview.ets2Companies} ETS2 &bull; {overview.atsCompanies} ATS
          </div>
        </div>

        <div className="rounded-2xl bg-card/80 border border-border/60 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted-foreground">Mitra Aktif Dilayani</span>
            <Truck className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-foreground tabular-nums">
            {overview.servedCompanies.toLocaleString("id-ID")}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            {overview.totalJobs.toLocaleString("id-ID")} pengiriman tercatat
          </div>
        </div>

        <div className="rounded-2xl bg-card/80 border border-border/60 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted-foreground">Mitra Utama &amp; Strategis</span>
            <Trophy className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-foreground tabular-nums">
            {(overview.tier4Count + overview.tier5Count).toLocaleString("id-ID")}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            {overview.tier5Count} Strategis (+20%) &bull; {overview.tier4Count} Utama (+15%)
          </div>
        </div>

        <div className="rounded-2xl bg-card/80 border border-border/60 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted-foreground">Total Bonus Mitra Dibayar</span>
            <Sparkles className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
            {overview.totalBonusNcPaid.toLocaleString("id-ID")} <span className="text-sm font-bold">NC</span>
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            Rata-rata skor {overview.averageScore.toFixed(1)}%
          </div>
        </div>
      </div>

      {/* Collapsible How It Works Guide */}
      <div className="rounded-2xl bg-card/70 border border-border/60 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowGuide((v) => !v)}
          className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-muted/40 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center text-primary shrink-0">
              <Info className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground">
                Cara Kerja Reputasi &amp; Bonus Mitra Perusahaan
              </p>
              <p className="text-xs text-muted-foreground">
                Pelajari tingkatan bonus hingga +20% NC &amp; XP serta cara menjaga skor perusahaan tetap tinggi
              </p>
            </div>
          </div>
          {showGuide ? (
            <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
          )}
        </button>

        {showGuide && (
          <div className="px-5 pb-5 pt-2 border-t border-border/50 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {COMPANY_TIERS.map((t) => (
                <div
                  key={t.tier}
                  className={`rounded-xl p-3 border bg-background/60 ${t.borderClass}`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-[11px] font-bold text-muted-foreground">
                      Tier {t.tier}
                    </span>
                    <span className={`text-xs font-black ${t.accentTextClass}`}>
                      +{t.bonusPct}%
                    </span>
                  </div>
                  <p className="text-xs font-bold text-foreground">{t.label}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5 tabular-nums">
                    Skor {t.minScore}% - {t.tier === 5 ? "100%" : `${t.nextScore - 0.01}%`}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-muted-foreground leading-relaxed">
              <div className="rounded-xl bg-muted/30 p-3.5 border border-border/40 space-y-1">
                <p className="font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  Adil untuk Rute Jauh
                </p>
                <p>
                  Semakin jauh jarak pengiriman, semakin besar kenaikan reputasi yang didapat. Pengiriman di atas 1.000 km hingga 5.000+ km memberi kontribusi jauh lebih besar dibanding rute pendek.
                </p>
              </div>
              <div className="rounded-xl bg-muted/30 p-3.5 border border-border/40 space-y-1">
                <p className="font-bold text-foreground flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  Syarat Bonus &amp; Kualitas Kargo
                </p>
                <p>
                  Bonus NC dan XP aktif otomatis saat pengiriman berstatus Real Miles dengan kerusakan kargo maksimal 3%. Kerusakan kargo 3,1% sampai 7% masih menaikkan reputasi setengahnya, dan tidak wajib mode Hardcore.
                </p>
              </div>
              <div className="rounded-xl bg-muted/30 p-3.5 border border-border/40 space-y-1">
                <p className="font-bold text-foreground flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-sky-500" />
                  Kerja Sama Tim &amp; Perawatan Mitra
                </p>
                <p>
                  Untuk menembus Tier 5 (Mitra Strategis 90%+), minimal 5 driver berbeda harus melayani perusahaan tersebut dalam 30 hari terakhir. Perusahaan yang lebih dari 7 hari tanpa pengiriman akan turun pelan setiap hari.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Filters & Search Bar */}
      <div className="rounded-2xl bg-card/80 border border-border/60 p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Game Switcher */}
          <div className="inline-flex rounded-xl bg-muted/60 p-1 border border-border/50 self-start">
            {(
              [
                { id: "all", label: `Semua (${overview.totalCompanies})` },
                { id: "ets2", label: `ETS2 (${overview.ets2Companies})` },
                { id: "ats", label: `ATS (${overview.atsCompanies})` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleGameChange(opt.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  game === opt.id
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Search & Sort */}
          <div className="flex flex-col sm:flex-row gap-2.5 flex-1 md:max-w-xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Cari nama perusahaan, kota, atau negara..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-background border border-border/70 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            <select
              value={sort}
              onChange={(e) => handleSortChange(e.target.value)}
              className="px-3 py-2 rounded-xl bg-background border border-border/70 text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="score_desc">Skor Tertinggi</option>
              <option value="jobs_desc">Pengiriman Terbanyak</option>
              <option value="recent">Terbaru Dilayani</option>
              <option value="name_asc">Nama A - Z</option>
            </select>
          </div>
        </div>

        {/* Tier Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleTierChange(0)}
            className={`px-3 py-1 rounded-full text-xs font-bold border transition-all ${
              tier === 0
                ? "bg-foreground text-background border-foreground"
                : "bg-background/60 text-muted-foreground border-border/60 hover:text-foreground"
            }`}
          >
            Semua Tier
          </button>
          {COMPANY_TIERS.map((t) => (
            <button
              key={t.tier}
              type="button"
              onClick={() => handleTierChange(t.tier)}
              className={`px-3 py-1 rounded-full text-xs font-bold border transition-all ${
                tier === t.tier
                  ? `${t.badgeClass} ring-2 ring-primary/30`
                  : "bg-background/60 text-muted-foreground border-border/60 hover:text-foreground"
              }`}
            >
              Tier {t.tier}: {t.label} {t.bonusPct > 0 ? `(+${t.bonusPct}%)` : ""}
            </button>
          ))}
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Menampilkan{" "}
          <strong className="text-foreground">{companies.length}</strong> dari{" "}
          <strong className="text-foreground">{pagination.total.toLocaleString("id-ID")}</strong>{" "}
          perusahaan mitra
        </span>
        {loading && <span className="font-semibold text-primary">Memuat...</span>}
      </div>

      {/* Company Cards Grid */}
      {companies.length === 0 ? (
        <div className="rounded-3xl bg-card/70 border border-dashed border-border/70 p-12 text-center space-y-2">
          <Building2 className="w-10 h-10 text-muted-foreground/50 mx-auto" />
          <h3 className="text-base font-bold text-foreground">
            Perusahaan mitra tidak ditemukan
          </h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            Coba ubah kata kunci pencarian atau reset filter game dan tingkatan reputasi.
          </p>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 transition-opacity ${
            loading ? "opacity-60" : "opacity-100"
          }`}
        >
          {companies.map((c) => {
            const tierStyle = getCompanyTierStyle(c.score);
            const decayWarn = isDecayWarning(c.score, c.lastDeliveredAt);
            const isAts = c.gameId === "2" || c.game === "ats";

            return (
              <Link
                key={`${c.game}-${c.brandSlug}`}
                href={`/companies/${c.game}/${c.brandSlug}`}
                className={`group rounded-2xl bg-card/90 border ${tierStyle.borderClass} hover:border-primary/50 p-5 flex flex-col gap-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg`}
              >
                {/* Top Row: Logo + Game Badge */}
                <div className="flex items-start justify-between gap-3">
                  <div className="h-12 px-3 rounded-xl bg-slate-900/90 border border-white/10 flex items-center justify-center shrink-0 overflow-hidden">
                    {c.logoUrl ? (
                      <img
                        src={c.logoUrl}
                        alt={c.name}
                        loading="lazy"
                        className="h-7 max-w-[128px] w-auto object-contain"
                      />
                    ) : (
                      <Building2 className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                        isAts
                          ? "bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/30"
                          : "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30"
                      }`}
                    >
                      {isAts ? "ATS" : "ETS2"}
                    </span>
                    {c.activeContract && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/35">
                        <Sparkles className="w-3 h-3" />
                        Special Contract 2x
                      </span>
                    )}
                    {decayWarn && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                        <AlertTriangle className="w-3 h-3" />
                        Perlu Pengiriman
                      </span>
                    )}
                  </div>
                </div>

                {/* Company Name + Tier */}
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold text-foreground group-hover:text-primary transition-colors truncate">
                      {c.name}
                    </h3>
                    <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${tierStyle.badgeClass}`}
                    >
                      {tierStyle.label}
                    </span>
                    {tierStyle.bonusPct > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                        +{tierStyle.bonusPct}% NC &amp; XP
                      </span>
                    )}
                  </div>
                </div>

                {/* Score Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="text-muted-foreground font-medium">Skor Reputasi</span>
                    <span className="font-black text-foreground">{c.score.toFixed(2)}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${tierStyle.barClass}`}
                      style={{ width: `${Math.min(100, Math.max(0, c.score))}%` }}
                    />
                  </div>
                </div>

                {/* Footer Stats */}
                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-border/50 text-[11px] text-muted-foreground tabular-nums">
                  <div className="flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-muted-foreground/80 shrink-0" />
                    <span>
                      <strong className="text-foreground">{c.stats.totalJobs}</strong> job
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-muted-foreground/80 shrink-0" />
                    <span>
                      <strong className="text-foreground">{c.cityCount}</strong> kota
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 justify-end">
                    <Users className="w-3.5 h-3.5 text-muted-foreground/80 shrink-0" />
                    <span>
                      <strong className="text-foreground">{c.uniqueDrivers30d}</strong> driver
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground/90">
                  <Clock className="w-3 h-3 shrink-0" />
                  <span>Terakhir dilayani: {formatRelativeDelivery(c.lastDeliveredAt)}</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-border/70 bg-card text-xs font-bold text-foreground disabled:opacity-40 hover:bg-muted/60 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Sebelumnya
          </button>
          <span className="px-3 py-2 text-xs font-bold text-muted-foreground tabular-nums">
            Halaman <strong className="text-foreground">{pagination.page}</strong> dari{" "}
            <strong className="text-foreground">{pagination.totalPages}</strong>
          </span>
          <button
            type="button"
            disabled={page >= pagination.totalPages || loading}
            onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-border/70 bg-card text-xs font-bold text-foreground disabled:opacity-40 hover:bg-muted/60 transition-colors"
          >
            Berikutnya
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
