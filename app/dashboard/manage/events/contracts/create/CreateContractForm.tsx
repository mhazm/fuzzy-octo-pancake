"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Briefcase,
  Truck,
  Bus,
  Upload,
  Sparkles,
  Trophy,
  Calendar,
  Clock,
  Loader2,
  RotateCcw,
  Save,
  Building2,
  CheckCircle2,
  Flame,
} from "lucide-react";
import { createContractAction } from "@/app/actions/contractActions";
import { compressImageToWebP } from "@/lib/imageUtils";
import { formatWIBDateTimeLocal } from "@/lib/utils";
import { showAlert, showConfirm } from "@/lib/dialog";
import CityMultiSelect from "@/components/contracts/CityMultiSelect";
import CompanySingleSelect, {
  type SelectedCompanyValue,
} from "@/components/contracts/CompanySingleSelect";

const DRAFT_STORAGE_KEY = "nismara_special_contract_draft_v1";

type MilestoneMetric = "jobs" | "distance" | "both";

interface MilestoneTierDraft {
  label: string;
  targetJobs: number;
  targetDistanceKm: number;
  bonusPct: number;
}

const DEFAULT_MILESTONE_TIERS: MilestoneTierDraft[] = [
  { label: "Bronze", targetJobs: 15, targetDistanceKm: 10000, bonusPct: 2 },
  { label: "Silver", targetJobs: 35, targetDistanceKm: 25000, bonusPct: 4 },
  { label: "Gold", targetJobs: 60, targetDistanceKm: 50000, bonusPct: 7 },
];

const REP_BOOST_OPTIONS = [
  { value: 1, label: "1,0x Normal", desc: "Kenaikan reputasi standar tanpa tambahan pengali" },
  { value: 1.5, label: "1,5x Rekomendasi", desc: "Kenaikan reputasi 50% lebih cepat selama kontrak" },
  { value: 2, label: "2,0x Event Besar", desc: "Kenaikan reputasi 2 kali lipat untuk event khusus" },
] as const;

function getInitialEndDate() {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  d.setHours(23, 59, 0, 0);
  return formatWIBDateTimeLocal(d);
}

function getInitialStartDate() {
  const d = new Date();
  d.setHours(d.getHours() + 1, 0, 0, 0);
  return formatWIBDateTimeLocal(d);
}

interface Props {
  managerDiscordId: string;
  guildId: string;
  isNismaraPlus: boolean;
}

export default function CreateContractForm({
  managerDiscordId,
  guildId,
  isNismaraPlus,
}: Props) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [draftRestored, setDraftRestored] = useState(false);

  const [contractName, setContractName] = useState("");
  const [contractCategory, setContractCategory] = useState<"truck" | "coach">("truck");
  const [gameId, setGameId] = useState<"1" | "2">("1");
  const [selectedCompany, setSelectedCompany] = useState<SelectedCompanyValue>({
    companyName: "",
    companyBrandSlug: "",
    companyAliases: [],
    companyLogoUrl: "",
  });
  const [targetCities, setTargetCities] = useState<string[]>([]);
  const [coachMarketFilter, setCoachMarketFilter] = useState<"all" | "company" | "tourist">("all");
  const [minPassengers, setMinPassengers] = useState<number>(0);

  // Reputation Boost (3 fixed options at creation only, default 1.5x)
  const [reputationBoostMultiplier, setReputationBoostMultiplier] = useState<1 | 1.5 | 2>(1.5);

  // Tiered Milestone Bonus
  const [milestoneEnabled, setMilestoneEnabled] = useState<boolean>(true);
  const [milestoneMetric, setMilestoneMetric] = useState<MilestoneMetric>("jobs");
  const [milestoneTiers, setMilestoneTiers] = useState<MilestoneTierDraft[]>(DEFAULT_MILESTONE_TIERS);

  // Driving Score Bonus
  const [dsBonusEnabled, setDsBonusEnabled] = useState(true);
  const [gradeABonusPct, setGradeABonusPct] = useState("10");
  const [gradeSBonusPct, setGradeSBonusPct] = useState("20");
  const [requireRealMiles, setRequireRealMiles] = useState(true);

  // Schedule & Banner
  const [isScheduled, setIsScheduled] = useState(false);
  const [startDate, setStartDate] = useState(getInitialStartDate);
  const [endAt, setEndAt] = useState(getInitialEndDate);
  const [imageUrl, setImageUrl] = useState("");

  // Restore saved browser draft on mount
  useEffect(() => {
    setMounted(true);
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d && typeof d === "object") {
        if (d.contractName) setContractName(String(d.contractName));
        if (d.contractCategory === "coach" || d.contractCategory === "truck") {
          setContractCategory(d.contractCategory);
        }
        if (d.gameId === "1" || d.gameId === "2") setGameId(d.gameId);
        if (d.selectedCompany) setSelectedCompany(d.selectedCompany);
        if (Array.isArray(d.targetCities)) setTargetCities(d.targetCities);
        if (d.coachMarketFilter) setCoachMarketFilter(d.coachMarketFilter);
        if (typeof d.minPassengers === "number") setMinPassengers(d.minPassengers);
        if (d.reputationBoostMultiplier === 1 || d.reputationBoostMultiplier === 1.5 || d.reputationBoostMultiplier === 2) {
          setReputationBoostMultiplier(d.reputationBoostMultiplier);
        }
        if (typeof d.milestoneEnabled === "boolean") setMilestoneEnabled(d.milestoneEnabled);
        if (d.milestoneMetric) setMilestoneMetric(d.milestoneMetric);
        if (Array.isArray(d.milestoneTiers) && d.milestoneTiers.length === 3) {
          setMilestoneTiers(d.milestoneTiers);
        }
        if (typeof d.dsBonusEnabled === "boolean") setDsBonusEnabled(d.dsBonusEnabled);
        if (d.gradeABonusPct !== undefined) setGradeABonusPct(String(d.gradeABonusPct));
        if (d.gradeSBonusPct !== undefined) setGradeSBonusPct(String(d.gradeSBonusPct));
        if (typeof d.requireRealMiles === "boolean") setRequireRealMiles(d.requireRealMiles);
        if (typeof d.isScheduled === "boolean") setIsScheduled(d.isScheduled);
        if (d.startDate) setStartDate(String(d.startDate));
        if (d.endAt) setEndAt(String(d.endAt));
        if (d.imageUrl) setImageUrl(String(d.imageUrl));
        setDraftRestored(true);
      }
    } catch {
      // Ignore malformed draft
    }
  }, []);

  // Auto-save draft to localStorage
  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          contractName,
          contractCategory,
          gameId,
          selectedCompany,
          targetCities,
          coachMarketFilter,
          minPassengers,
          reputationBoostMultiplier,
          milestoneEnabled,
          milestoneMetric,
          milestoneTiers,
          dsBonusEnabled,
          gradeABonusPct,
          gradeSBonusPct,
          requireRealMiles,
          isScheduled,
          startDate,
          endAt,
          imageUrl,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    mounted,
    contractName,
    contractCategory,
    gameId,
    selectedCompany,
    targetCities,
    coachMarketFilter,
    minPassengers,
    reputationBoostMultiplier,
    milestoneEnabled,
    milestoneMetric,
    milestoneTiers,
    dsBonusEnabled,
    gradeABonusPct,
    gradeSBonusPct,
    requireRealMiles,
    isScheduled,
    startDate,
    endAt,
    imageUrl,
  ]);

  const isCoach = contractCategory === "coach";

  const handleResetDraft = async () => {
    const ok = await showConfirm("Reset seluruh isian form pembuatan kontrak ini?");
    if (!ok) return;
    localStorage.removeItem(DRAFT_STORAGE_KEY);
    setContractName("");
    setContractCategory("truck");
    setGameId("1");
    setSelectedCompany({ companyName: "", companyBrandSlug: "", companyAliases: [], companyLogoUrl: "" });
    setTargetCities([]);
    setCoachMarketFilter("all");
    setMinPassengers(0);
    setReputationBoostMultiplier(1.5);
    setMilestoneEnabled(true);
    setMilestoneMetric("jobs");
    setMilestoneTiers(DEFAULT_MILESTONE_TIERS);
    setDsBonusEnabled(true);
    setGradeABonusPct("10");
    setGradeSBonusPct("20");
    setRequireRealMiles(true);
    setIsScheduled(false);
    setStartDate(getInitialStartDate());
    setEndAt(getInitialEndDate());
    setImageUrl("");
    setImageFile(null);
    setPreviewUrl("");
    setDraftRestored(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showAlert("Format tidak didukung! Harap unggah file gambar (PNG, JPG, WebP, GIF).");
      return;
    }
    if (!isNismaraPlus && file.type === "image/gif") {
      showAlert("Hanya member Nismara+ yang diizinkan mengunggah cover GIF.");
      return;
    }
    const maxSizeMB = isNismaraPlus ? 5 : 3;
    if (file.size > maxSizeMB * 1024 * 1024) {
      showAlert(`Maksimal ukuran file adalah ${maxSizeMB}MB.`);
      return;
    }
    setPreviewUrl(URL.createObjectURL(file));
    setImageFile(file);
  };

  const updateTierField = (
    idx: number,
    field: keyof MilestoneTierDraft,
    val: string | number
  ) => {
    setMilestoneTiers((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: val } : item))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contractName.trim() || !endAt) {
      showAlert("Harap lengkapi nama kontrak dan deadline.");
      return;
    }
    if (isCoach && targetCities.length === 0) {
      showAlert("Harap pilih minimal 1 kota target untuk kontrak Coaches.");
      return;
    }
    if (!isCoach && !selectedCompany.companyName.trim()) {
      showAlert("Harap pilih atau ketik perusahaan mitra target.");
      return;
    }
    if (isScheduled && !startDate) {
      showAlert("Harap tentukan tanggal mulai untuk kontrak yang dijadwalkan.");
      return;
    }
    if (isScheduled && startDate && endAt && new Date(endAt) <= new Date(startDate)) {
      showAlert("Deadline kontrak harus lebih lama daripada waktu mulai.");
      return;
    }

    setLoading(true);
    try {
      let finalImageUrl = imageUrl;

      if (imageFile) {
        setIsUploading(true);
        const compressed = await compressImageToWebP(imageFile, isNismaraPlus ? 5 : 3, 1920);
        const resUpload = await fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileName: compressed.name,
            fileType: compressed.type,
            fileSize: compressed.size,
            folder: "events/contracts",
          }),
        });
        const uploadData = await resUpload.json();
        if (!resUpload.ok || !uploadData?.uploadUrl) {
          throw new Error(uploadData?.error || "Gagal mendapatkan URL unggah gambar.");
        }
        const putRes = await fetch(uploadData.uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": compressed.type },
          body: compressed,
        });
        if (!putRes.ok) {
          throw new Error("Gagal mengunggah gambar banner kontrak.");
        }
        finalImageUrl = uploadData.publicUrl || uploadData.fileUrl || "";
        setIsUploading(false);
      }

      const gradeANum = Math.max(0, Math.min(100, Number(gradeABonusPct) || 0));
      const gradeSNum = Math.max(0, Math.min(100, Number(gradeSBonusPct) || 0));

      await createContractAction({
        contractName: contractName.trim(),
        contractCategory,
        companyName: isCoach ? "" : selectedCompany.companyName.trim(),
        companyBrandSlug: isCoach ? "" : selectedCompany.companyBrandSlug,
        companyAliases: isCoach ? [] : selectedCompany.companyAliases,
        companyLogoUrl: isCoach ? "" : selectedCompany.companyLogoUrl,
        reputationBoostMultiplier: isCoach ? 1 : reputationBoostMultiplier,
        milestoneBonus: isCoach
          ? { enabled: false, metric: "jobs", tiers: [] }
          : {
              enabled: milestoneEnabled,
              metric: milestoneMetric,
              tiers: milestoneTiers.map((t) => ({
                label: String(t.label || "Milestone").trim(),
                targetJobs: Math.max(0, Math.floor(Number(t.targetJobs || 0))),
                targetDistanceKm: Math.max(0, Math.floor(Number(t.targetDistanceKm || 0))),
                bonusPct: Math.max(0, Math.min(10, Number(t.bonusPct || 0))),
              })),
            },
        targetCities: isCoach ? targetCities : [],
        coachMarketFilter,
        minPassengers: isCoach ? minPassengers : 0,
        drivingScoreBonus: {
          enabled: dsBonusEnabled,
          gradeABonus: gradeANum / 100,
          gradeSBonus: gradeSNum / 100,
          requireRealMiles,
        },
        imageUrl: finalImageUrl || (!isCoach ? selectedCompany.companyLogoUrl : ""),
        gameId,
        endAt,
        setBy: managerDiscordId,
        guildId,
        isScheduled,
        startDate,
      });

      localStorage.removeItem(DRAFT_STORAGE_KEY);
      router.push("/dashboard/manage/events/contracts");
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal membuat kontrak baru.";
      await showAlert(msg);
      setIsUploading(false);
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/dashboard/manage/events/contracts"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Manajemen Kontrak
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-foreground flex items-center gap-2.5">
            <Briefcase className="w-7 h-7 text-primary" />
            Buat Special Contract Baru
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Draft formulir tersimpan otomatis di browser agar tidak hilang saat berpindah tab.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          {draftRestored && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
              Draft dipulihkan
            </span>
          )}
          <button
            type="button"
            onClick={handleResetDraft}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-card hover:bg-muted text-xs font-bold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Form
          </button>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left: Form Sections (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* 1. Identitas & Kategori Kontrak */}
          <section className="rounded-3xl bg-card/90 border border-border/60 p-6 space-y-5">
            <h2 className="text-base font-extrabold text-foreground">1. Informasi Dasar Kontrak</h2>

            {/* Category */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Kategori Kontrak
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setContractCategory("truck")}
                  className={`p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                    !isCoach
                      ? "bg-sky-500/15 border-sky-500 text-sky-500"
                      : "bg-background/60 border-border text-muted-foreground hover:border-foreground/30"
                  }`}
                >
                  <Truck className="w-5 h-5 shrink-0" />
                  <div>
                    <p className="text-sm font-bold">Truck (Logistik)</p>
                    <p className="text-[11px] opacity-80">Terhubung ke Reputasi Mitra</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setContractCategory("coach");
                    setGameId("1");
                  }}
                  className={`p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                    isCoach
                      ? "bg-emerald-500/15 border-emerald-500 text-emerald-500"
                      : "bg-background/60 border-border text-muted-foreground hover:border-foreground/30"
                  }`}
                >
                  <Bus className="w-5 h-5 shrink-0" />
                  <div>
                    <p className="text-sm font-bold">Coaches (Bus)</p>
                    <p className="text-[11px] opacity-80">Berdasarkan target kota</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Game & Contract Name */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Target Game
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (gameId !== "1") {
                        setGameId("1");
                        setSelectedCompany({ companyName: "", companyBrandSlug: "", companyAliases: [], companyLogoUrl: "" });
                      }
                    }}
                    className={`py-2.5 rounded-xl border text-xs font-black cursor-pointer ${
                      gameId === "1"
                        ? "bg-blue-500/15 border-blue-500 text-blue-500"
                        : "bg-background/60 border-border text-muted-foreground"
                    }`}
                  >
                    ETS2
                  </button>
                  <button
                    type="button"
                    disabled={isCoach}
                    onClick={() => {
                      if (gameId !== "2") {
                        setGameId("2");
                        setSelectedCompany({ companyName: "", companyBrandSlug: "", companyAliases: [], companyLogoUrl: "" });
                      }
                    }}
                    className={`py-2.5 rounded-xl border text-xs font-black cursor-pointer disabled:opacity-40 ${
                      gameId === "2"
                        ? "bg-orange-500/15 border-orange-500 text-orange-500"
                        : "bg-background/60 border-border text-muted-foreground"
                    }`}
                  >
                    ATS
                  </button>
                </div>
              </div>

              <div className="sm:col-span-2 space-y-2">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Nama Special Contract *
                </label>
                <input
                  type="text"
                  required
                  value={contractName}
                  onChange={(e) => setContractName(e.target.value)}
                  placeholder="Contoh: Operasi Logistik Musim Dingin Kaarfor"
                  className="w-full px-4 py-2.5 rounded-xl bg-background/70 border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>

            {/* Target Company (Truck) or Target Cities (Coach) */}
            {!isCoach ? (
              <div className="space-y-2">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Perusahaan Mitra Target ({gameId === "2" ? "ATS" : "ETS2"}) *
                </label>
                <CompanySingleSelect
                  gameId={gameId}
                  value={selectedCompany}
                  onChange={setSelectedCompany}
                />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    Kota Target Coaches (Asal / Tujuan / Transit) *
                  </label>
                  <CityMultiSelect
                    gameId={gameId}
                    value={targetCities}
                    onChange={setTargetCities}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                      Filter Layanan Bus
                    </label>
                    <select
                      value={coachMarketFilter}
                      onChange={(e) => setCoachMarketFilter(e.target.value as "all" | "company" | "tourist")}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-background/70 border border-border text-sm text-foreground"
                    >
                      <option value="all">Semua Layanan Bus</option>
                      <option value="company">Bus Company Job</option>
                      <option value="tourist">Bus Tourist Job</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                      Minimal Penumpang (Opsional)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={minPassengers}
                      onChange={(e) => setMinPassengers(Math.max(0, Number(e.target.value || 0)))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-background/70 border border-border text-sm text-foreground"
                    />
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* 2. Sinergi Reputasi Mitra (Khusus Truck) */}
          {!isCoach && (
            <section className="rounded-3xl bg-card/90 border border-amber-500/25 p-6 space-y-6">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-foreground">
                    2. Sinergi Reputasi Mitra Perusahaan
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Atur pengali kenaikan reputasi selama kontrak dan hadiah milestone penutupan kontrak.
                  </p>
                </div>
              </div>

              {/* 3 Fixed Boost Choices */}
              <div className="space-y-2.5">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Boost Kenaikan Reputasi Selama Kontrak (Terkunci Setelah Dibuat)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {REP_BOOST_OPTIONS.map((opt) => {
                    const active = reputationBoostMultiplier === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setReputationBoostMultiplier(opt.value)}
                        className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                          active
                            ? "bg-amber-500/15 border-amber-500 text-foreground ring-2 ring-amber-500/20"
                            : "bg-background/60 border-border text-muted-foreground hover:border-foreground/30"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-black">{opt.label}</span>
                          {active && <CheckCircle2 className="w-4 h-4 text-amber-500" />}
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-1 leading-snug">
                          {opt.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Boost hanya mengalikan kenaikan positif perusahaan target dan tidak menggandakan penalti.
                </p>
              </div>

              {/* Tiered Milestone Bonus */}
              <div className="pt-4 border-t border-border/50 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-foreground flex items-center gap-1.5">
                      <Trophy className="w-4 h-4 text-amber-500" />
                      Bonus Milestone Penutupan Kontrak (Berjenjang)
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Tambahan reputasi otomatis saat kontrak berakhir sesuai tier tertinggi yang dicapai tim.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={milestoneEnabled}
                      onChange={(e) => setMilestoneEnabled(e.target.checked)}
                      className="w-4 h-4 accent-amber-500"
                    />
                    <span className="text-xs font-bold text-foreground">
                      {milestoneEnabled ? "Aktif" : "Nonaktif"}
                    </span>
                  </label>
                </div>

                {milestoneEnabled && (
                  <div className="space-y-4">
                    {/* Metric selector */}
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: "jobs", label: "Total Pengiriman (Job)" },
                          { id: "distance", label: "Total Jarak (KM)" },
                          { id: "both", label: "Kombinasi Job & KM" },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setMilestoneMetric(m.id)}
                          className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                            milestoneMetric === m.id
                              ? "bg-primary/15 border-primary text-primary"
                              : "bg-background/60 border-border text-muted-foreground"
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>

                    {/* 3 Tiers Table */}
                    <div className="space-y-2.5">
                      {milestoneTiers.map((tier, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-2xl bg-background/60 border border-border/60 items-end"
                        >
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-muted-foreground uppercase">
                              Tier {idx + 1}
                            </label>
                            <input
                              type="text"
                              value={tier.label}
                              onChange={(e) => updateTierField(idx, "label", e.target.value)}
                              className="w-full px-3 py-1.5 rounded-lg bg-card border border-border text-xs font-bold text-foreground"
                            />
                          </div>

                          {(milestoneMetric === "jobs" || milestoneMetric === "both") && (
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-muted-foreground uppercase">
                                Target Job
                              </label>
                              <input
                                type="number"
                                min={1}
                                value={tier.targetJobs}
                                onChange={(e) =>
                                  updateTierField(idx, "targetJobs", Math.max(0, Number(e.target.value || 0)))
                                }
                                className="w-full px-3 py-1.5 rounded-lg bg-card border border-border text-xs font-bold text-foreground tabular-nums"
                              />
                            </div>
                          )}

                          {(milestoneMetric === "distance" || milestoneMetric === "both") && (
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-muted-foreground uppercase">
                                Target Jarak (KM)
                              </label>
                              <input
                                type="number"
                                min={100}
                                step={500}
                                value={tier.targetDistanceKm}
                                onChange={(e) =>
                                  updateTierField(
                                    idx,
                                    "targetDistanceKm",
                                    Math.max(0, Number(e.target.value || 0))
                                  )
                                }
                                className="w-full px-3 py-1.5 rounded-lg bg-card border border-border text-xs font-bold text-foreground tabular-nums"
                              />
                            </div>
                          )}

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                              Bonus Reputasi (%)
                            </label>
                            <input
                              type="number"
                              min={0.5}
                              max={10}
                              step={0.5}
                              value={tier.bonusPct}
                              onChange={(e) =>
                                updateTierField(
                                  idx,
                                  "bonusPct",
                                  Math.max(0, Math.min(10, Number(e.target.value || 0)))
                                )
                              }
                              className="w-full px-3 py-1.5 rounded-lg bg-card border border-emerald-500/30 text-xs font-black text-emerald-600 dark:text-emerald-400 tabular-nums"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* 3. Bonus Driving Score & Jadwal */}
          <section className="rounded-3xl bg-card/90 border border-border/60 p-6 space-y-5">
            <h2 className="text-base font-extrabold text-foreground">
              {isCoach ? "2" : "3"}. Bonus Driving Score, Jadwal &amp; Banner
            </h2>

            {/* Driving Score Bonus */}
            <div className="rounded-2xl bg-background/60 border border-border/60 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-emerald-500" />
                  Bonus Driving Score Grade A / S
                </span>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dsBonusEnabled}
                    onChange={(e) => setDsBonusEnabled(e.target.checked)}
                    className="w-4 h-4 accent-emerald-500"
                  />
                  <span className="text-xs font-bold">{dsBonusEnabled ? "Aktif" : "Nonaktif"}</span>
                </label>
              </div>
              {dsBonusEnabled && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div className="space-y-1">
                    <label className="text-[11px] text-muted-foreground">Grade A (+%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={gradeABonusPct}
                      onChange={(e) => setGradeABonusPct(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-card border border-border text-xs font-bold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-muted-foreground">Grade S (+%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={gradeSBonusPct}
                      onChange={(e) => setGradeSBonusPct(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-card border border-border text-xs font-bold"
                    />
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="inline-flex items-center gap-2 text-xs text-foreground cursor-pointer">
                      <input
                        type="checkbox"
                        checked={requireRealMiles}
                        onChange={(e) => setRequireRealMiles(e.target.checked)}
                        className="w-4 h-4 accent-primary"
                      />
                      Wajib Real Miles
                    </label>
                  </div>
                </div>
              )}
            </div>

            {/* Schedule */}
            <div className="space-y-3">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={isScheduled}
                  onChange={(e) => setIsScheduled(e.target.checked)}
                  className="w-4 h-4 accent-primary"
                />
                Jadwalkan untuk waktu mendatang (Scheduled)
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {isScheduled && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      Waktu Mulai (WIB) *
                    </label>
                    <input
                      type="datetime-local"
                      required={isScheduled}
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-background/70 border border-border text-sm text-foreground"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    Deadline Berakhir (WIB) *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={endAt}
                    onChange={(e) => setEndAt(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-background/70 border border-border text-sm text-foreground"
                  />
                </div>
              </div>
            </div>

            {/* Banner Image Upload */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Banner Kontrak (Opsional)
              </label>
              <label className="flex items-center justify-center gap-2.5 px-4 py-5 rounded-2xl border-2 border-dashed border-border hover:border-primary/50 bg-background/40 cursor-pointer transition-colors">
                <Upload className="w-5 h-5 text-primary" />
                <span className="text-xs font-bold text-foreground">
                  {imageFile
                    ? `Dipilih: ${imageFile.name}`
                    : "Klik untuk unggah banner (PNG/JPG/WebP) atau kosongkan untuk memakai logo perusahaan"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          </section>
        </div>

        {/* Right: Sticky Live Preview & Submit */}
        <aside className="lg:sticky lg:top-24 space-y-4">
          <div className="rounded-3xl bg-card/90 border border-border/60 p-5 space-y-4">
            <p className="text-xs font-black uppercase tracking-wider text-primary">
              Pratinjau Kontrak
            </p>

            {/* Banner / Logo Preview */}
            <div className="h-36 rounded-2xl bg-slate-900 border border-white/10 overflow-hidden flex items-center justify-center">
              {previewUrl || imageUrl ? (
                <img
                  src={previewUrl || imageUrl}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              ) : !isCoach && selectedCompany.companyLogoUrl ? (
                <img
                  src={selectedCompany.companyLogoUrl}
                  alt={selectedCompany.companyName}
                  className="h-14 max-w-[200px] w-auto object-contain"
                />
              ) : (
                <Building2 className="w-10 h-10 text-slate-600" />
              )}
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap gap-1.5">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-primary/15 text-primary border border-primary/30">
                  {gameId === "2" ? "ATS" : "ETS2"}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-sky-500/15 text-sky-500 border border-sky-500/30">
                  {isCoach ? "Coaches" : "Truck"}
                </span>
                {!isCoach && reputationBoostMultiplier > 1 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/15 text-amber-500 border border-amber-500/30">
                    Reputasi {reputationBoostMultiplier}x
                  </span>
                )}
              </div>
              <h3 className="text-base font-extrabold text-foreground pt-1">
                {contractName || "Nama Special Contract"}
              </h3>
              <p className="text-xs text-muted-foreground">
                {isCoach
                  ? targetCities.length > 0
                    ? `Target kota: ${targetCities.join(", ")}`
                    : "Belum memilih kota target"
                  : selectedCompany.companyName
                  ? `Mitra: ${selectedCompany.companyName}`
                  : "Belum memilih perusahaan mitra"}
              </p>
            </div>

            {!isCoach && milestoneEnabled && (
              <div className="rounded-2xl bg-background/60 border border-border/60 p-3 space-y-1.5">
                <p className="text-[11px] font-bold text-foreground">
                  Target Milestone ({milestoneMetric === "jobs" ? "Total Job" : milestoneMetric === "distance" ? "Total KM" : "Job & KM"})
                </p>
                {milestoneTiers.map((t, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between text-[11px] text-muted-foreground tabular-nums"
                  >
                    <span>
                      {t.label}:{" "}
                      {milestoneMetric === "jobs"
                        ? `${t.targetJobs} job`
                        : milestoneMetric === "distance"
                        ? `${Number(t.targetDistanceKm).toLocaleString("id-ID")} km`
                        : `${t.targetJobs} job & ${Number(t.targetDistanceKm).toLocaleString("id-ID")} km`}
                    </span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      +{t.bonusPct}%
                    </span>
                  </div>
                ))}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-extrabold flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {isUploading ? "Mengunggah Banner..." : "Menyimpan Kontrak..."}
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  {isScheduled ? "Jadwalkan Special Contract" : "Terbitkan Special Contract"}
                </>
              )}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
