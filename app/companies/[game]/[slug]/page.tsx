import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import {
  getActiveTruckContractsMapCached,
  getCompanyDetailPublicCached,
  getCompanyDriverContributionCached,
  matchActiveContractForCompany,
} from "@/lib/companyReputationServer";
import {
  ArrowLeft,
  Building2,
  Trophy,
  Truck,
  Users,
  MapPin,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Minus,
  Award,
} from "lucide-react";
import {
  getCompanyTierStyle,
  isDecayWarning,
  getDaysSinceDelivery,
  formatRelativeDelivery,
} from "@/lib/companyReputation";

export const dynamic = "force-dynamic";

const resolveGameId = (game: string) => {
  const g = String(game || "").toLowerCase();
  return g === "ats" || g === "2" ? "2" : "1";
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ game: string; slug: string }>;
}): Promise<Metadata> {
  const { game, slug } = await params;
  const gameId = resolveGameId(game);
  const detail = await getCompanyDetailPublicCached(gameId, slug.toLowerCase());

  if (!detail?.company) {
    return { title: "Perusahaan Tidak Ditemukan | Nismara Transport" };
  }

  const company = detail.company;
  const gameLabel = gameId === "2" ? "ATS" : "ETS2";
  return {
    title: `${company.name} (${gameLabel}) | Mitra Perusahaan Nismara Transport`,
    description: `Status kemitraan Nismara Transport dengan ${company.name} di ${gameLabel}: ${company.tierLabel} (${Number(company.score || 0).toFixed(2)}%).`,
  };
}

export default async function CompanyDetailPage({
  params,
}: {
  params: Promise<{ game: string; slug: string }>;
}) {
  const { game, slug } = await params;
  const gameId = resolveGameId(game);
  const brandSlug = String(slug || "").trim().toLowerCase();

  const [detail, session, activeContractsMap] = await Promise.all([
    getCompanyDetailPublicCached(gameId, brandSlug),
    getServerSession(authOptions).catch(() => null),
    getActiveTruckContractsMapCached(),
  ]);

  if (!detail?.company) {
    notFound();
  }

  const { company, topContributors, worstContributors, recentLogs } = detail;
  const activeContract = matchActiveContractForCompany(
    activeContractsMap,
    gameId,
    brandSlug,
    String(company.name || "")
  );
  const myDiscordId = session?.user?.discordId ? String(session.user.discordId) : "";
  const myContribution = myDiscordId
    ? await getCompanyDriverContributionCached(gameId, brandSlug, myDiscordId)
    : null;

  const uniqueDrivers30d = Number(company.uniqueDrivers30d || 0);

  const score = Number(company.score || 0);
  const tierStyle = getCompanyTierStyle(score);
  const isAts = gameId === "2";
  const decayWarn = isDecayWarning(score, company.lastDeliveredAt);
  const daysSince = getDaysSinceDelivery(company.lastDeliveredAt);

  // Group cities by country for clean browsing
  const citiesByCountry = new Map<string, string[]>();
  for (const c of company.cities || []) {
    const country = String(c.countryName || "Lainnya");
    const city = String(c.cityName || "");
    if (!city) continue;
    if (!citiesByCountry.has(country)) citiesByCountry.set(country, []);
    const arr = citiesByCountry.get(country)!;
    if (!arr.includes(city)) arr.push(city);
  }
  const sortedCountries = Array.from(citiesByCountry.entries()).sort((a, b) =>
    a[0].localeCompare(b[0])
  );

  const stats = company.stats || {};
  const totalJobs = Number(stats.totalJobs || 0);
  const perfectJobs = Number(stats.perfectJobs || 0);
  const totalDistanceKm = Number(stats.totalDistanceKm || 0);
  const totalBonusNcPaid = Number(stats.totalBonusNcPaid || 0);

  return (
    <main className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-8">
      {/* Back Link */}
      <div>
        <Link
          href="/companies"
          className="inline-flex items-center gap-2 text-xs font-bold text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Daftar Mitra Perusahaan
        </Link>
      </div>

      {/* Hero Header Card */}
      <section className={`rounded-3xl bg-card/90 border ${tierStyle.borderClass} p-6 sm:p-8 space-y-6`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="h-20 px-5 rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-center shrink-0 self-start">
              {company.logoUrl ? (
                <img
                  src={company.logoUrl}
                  alt={company.name}
                  className="h-11 max-w-[180px] w-auto object-contain"
                />
              ) : (
                <Building2 className="w-8 h-8 text-slate-400" />
              )}
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider border ${
                    isAts
                      ? "bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/30"
                      : "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30"
                  }`}
                >
                  {isAts ? "American Truck Simulator" : "Euro Truck Simulator 2"}
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${tierStyle.badgeClass}`}>
                  Tier {tierStyle.tier}: {tierStyle.label}
                </span>
                {tierStyle.bonusPct > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                    Bonus +{tierStyle.bonusPct}% NC &amp; XP
                  </span>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl font-black text-foreground tracking-tight">
                {company.name}
              </h1>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  {Number(company.cityCount || 0)} Kota &bull; {Number(company.branchCount || 1)} Depot
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  Terakhir dilayani: {formatRelativeDelivery(company.lastDeliveredAt)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:items-end justify-center shrink-0">
            <span className="text-xs font-semibold text-muted-foreground">Skor Reputasi VTC</span>
            <div className={`text-4xl sm:text-5xl font-black tabular-nums ${tierStyle.accentTextClass}`}>
              {score.toFixed(2)}%
            </div>
            <span className="text-xs text-muted-foreground mt-1">
              {tierStyle.tier < 5
                ? `Target Tier ${tierStyle.tier + 1}: ${tierStyle.nextScore}%`
                : "Tingkat kemitraan tertinggi"}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="h-3 w-full rounded-full bg-muted overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${tierStyle.barClass}`}
              style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] font-semibold text-muted-foreground tabular-nums">
            <span>0% Baru</span>
            <span>20% (+5%)</span>
            <span>45% (+10%)</span>
            <span>70% (+15%)</span>
            <span>90% (+20%)</span>
            <span>100%</span>
          </div>
        </div>

        {decayWarn && (
          <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 px-4 py-3 flex items-center gap-3 text-xs text-amber-700 dark:text-amber-300">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              Perusahaan ini sudah <strong>{daysSince} hari</strong> tidak menerima pengiriman. Ambil muatan dari atau menuju {company.name} agar reputasi tidak turun otomatis setelah 7 hari.
            </span>
          </div>
        )}

        {/* Quick Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="rounded-2xl bg-muted/40 border border-border/50 p-4">
            <div className="text-xs text-muted-foreground">Total Pengiriman</div>
            <div className="text-xl font-black text-foreground tabular-nums mt-0.5">
              {totalJobs.toLocaleString("id-ID")}
            </div>
            <div className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-0.5">
              {perfectJobs.toLocaleString("id-ID")} kargo mulus (&le;3%)
            </div>
          </div>

          <div className="rounded-2xl bg-muted/40 border border-border/50 p-4">
            <div className="text-xs text-muted-foreground">Total Jarak Layani</div>
            <div className="text-xl font-black text-foreground tabular-nums mt-0.5">
              {totalDistanceKm.toLocaleString("id-ID")} <span className="text-xs font-bold">km</span>
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">
              Akumulasi seluruh pengemudi
            </div>
          </div>

          <div className="rounded-2xl bg-muted/40 border border-border/50 p-4">
            <div className="text-xs text-muted-foreground">Driver Aktif (30 Hari)</div>
            <div className="text-xl font-black text-foreground tabular-nums mt-0.5">
              {uniqueDrivers30d} <span className="text-xs font-bold text-muted-foreground">/ 5</span>
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">
              {uniqueDrivers30d >= 5
                ? "Syarat Mitra Strategis terpenuhi"
                : `Butuh ${5 - uniqueDrivers30d} driver lagi untuk 90%+`}
            </div>
          </div>

          <div className="rounded-2xl bg-muted/40 border border-border/50 p-4">
            <div className="text-xs text-muted-foreground">Bonus Mitra Dibayar</div>
            <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5">
              {totalBonusNcPaid.toLocaleString("id-ID")} <span className="text-xs font-bold">NC</span>
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">
              Bonus pengantaran ke driver
            </div>
          </div>
        </div>
      </section>

      {/* Active Special Contract Banner (if this company is currently a Special Contract target) */}
      {activeContract && (
        <section className="rounded-3xl bg-gradient-to-r from-rose-500/15 via-amber-500/10 to-card border border-amber-500/35 p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-500 shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-500/20 text-rose-500 border border-rose-500/40">
                    Special Contract Aktif &bull; 2x NC
                  </span>
                  {activeContract.reputationBoostMultiplier > 1 && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/40">
                      Boost Reputasi {activeContract.reputationBoostMultiplier}x
                    </span>
                  )}
                </div>
                <h2 className="text-lg font-extrabold text-foreground">
                  {activeContract.contractName}
                </h2>
                <p className="text-xs text-muted-foreground">
                  Ambil pengiriman kargo dari atau menuju {company.name} untuk meraih 2x Base NC
                  {activeContract.reputationBoostMultiplier > 1
                    ? ` sekaligus kenaikan reputasi ${activeContract.reputationBoostMultiplier}x lebih cepat.`
                    : "."}
                </p>
              </div>
            </div>

            <Link
              href={`/special-contracts/${activeContract.slug}`}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black transition-colors shrink-0"
            >
              Lihat Special Contract
            </Link>
          </div>
        </section>
      )}

      {/* Personal Contribution Card (Shown automatically when logged in) */}
      {session?.user && (
        <section className="rounded-3xl bg-primary/5 border border-primary/25 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-foreground">Kontribusi Kamu</h2>
                <p className="text-xs text-muted-foreground">
                  {myContribution &&
                  (Number(myContribution.totalJobs || 0) > 0 ||
                    Number(myContribution.canceledJobs || 0) > 0)
                    ? `Catatan pengiriman pribadimu untuk ${company.name}`
                    : `Kamu belum memiliki pengiriman ke atau dari ${company.name}`}
                </p>
              </div>
            </div>

            {myContribution &&
            (Number(myContribution.totalJobs || 0) > 0 ||
              Number(myContribution.canceledJobs || 0) > 0) ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center tabular-nums">
                <div className="rounded-xl bg-card/80 border border-border/60 px-3.5 py-2">
                  <div className="text-[11px] text-muted-foreground">Pengiriman</div>
                  <div className="text-sm font-black text-foreground">
                    {Number(myContribution.totalJobs || 0)}
                  </div>
                </div>
                <div className="rounded-xl bg-card/80 border border-border/60 px-3.5 py-2">
                  <div className="text-[11px] text-muted-foreground">Kargo Mulus</div>
                  <div className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                    {Number(myContribution.perfectJobs || 0)}
                  </div>
                </div>
                <div className="rounded-xl bg-card/80 border border-border/60 px-3.5 py-2">
                  <div className="text-[11px] text-muted-foreground">Total Jarak</div>
                  <div className="text-sm font-black text-foreground">
                    {Number(myContribution.totalDistanceKm || 0).toLocaleString("id-ID")} km
                  </div>
                </div>
                <div className="rounded-xl bg-card/80 border border-border/60 px-3.5 py-2">
                  <div className="text-[11px] text-muted-foreground">Kontribusi</div>
                  <div
                    className={`text-sm font-black ${
                      Number(myContribution.netContribution || 0) >= 0
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-rose-500"
                    }`}
                  >
                    {Number(myContribution.netContribution || 0) >= 0 ? "+" : ""}
                    {Number(myContribution.netContribution || 0).toFixed(2)}%
                  </div>
                </div>
              </div>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary">
                <Sparkles className="w-4 h-4" />
                Ambil muatan dari atau menuju {company.name} untuk mulai berkontribusi
              </span>
            )}
          </div>
        </section>
      )}

      {/* Two-Column Grid: Kontributor Terbaik & Kontributor Terburuk */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Contributors */}
        <section className="rounded-3xl bg-card/80 border border-border/60 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Trophy className="w-5 h-5 text-amber-500" />
              <h2 className="text-lg font-extrabold text-foreground">Kontributor Terbaik</h2>
            </div>
            <span className="text-xs text-muted-foreground">Top 10 Driver</span>
          </div>

          {topContributors.length === 0 ? (
            <div className="rounded-2xl bg-muted/30 border border-dashed border-border/60 p-8 text-center">
              <Users className="w-8 h-8 text-muted-foreground/50 mx-auto mb-2" />
              <p className="text-sm font-bold text-foreground">Belum ada kontributor</p>
              <p className="text-xs text-muted-foreground mt-1">
                Jadilah driver pertama yang mengantarkan kargo untuk {company.name}.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {topContributors.map((driver, idx) => (
                <div
                  key={`${driver.discordId}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-background/60 border border-border/50 px-4 py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                        idx === 0
                          ? "bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/40"
                          : idx === 1
                          ? "bg-slate-400/20 text-slate-600 dark:text-slate-300 border border-slate-400/40"
                          : idx === 2
                          ? "bg-orange-500/20 text-orange-600 dark:text-orange-300 border border-orange-500/40"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    {driver.driverAvatar ? (
                      <img
                        src={driver.driverAvatar}
                        alt={driver.driverName}
                        className="w-8 h-8 rounded-full object-cover border border-border/60 shrink-0"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-primary/15 text-primary flex items-center justify-center text-xs font-black shrink-0">
                        {String(driver.driverName || "D").slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-foreground truncate">
                        {driver.driverName || "Driver Nismara"}
                      </p>
                      <p className="text-[11px] text-muted-foreground tabular-nums">
                        {Number(driver.totalJobs || 0)} job &bull;{" "}
                        {Number(driver.perfectJobs || 0)} mulus &bull;{" "}
                        {Number(driver.totalDistanceKm || 0).toLocaleString("id-ID")} km
                      </p>
                    </div>
                  </div>

                  <div className="text-sm font-black tabular-nums shrink-0 text-emerald-600 dark:text-emerald-400">
                    +{Number(driver.netContribution || 0).toFixed(2)}%
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Worst Contributors */}
        <section className="rounded-3xl bg-card/80 border border-rose-500/20 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <TrendingDown className="w-5 h-5 text-rose-500" />
              <h2 className="text-lg font-extrabold text-foreground">Kontributor Terburuk</h2>
            </div>
            <span className="text-xs text-muted-foreground">Penurun Reputasi</span>
          </div>

          {worstContributors.length === 0 ? (
            <div className="rounded-2xl bg-muted/30 border border-dashed border-border/60 p-8 text-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-500/60 mx-auto mb-2" />
              <p className="text-sm font-bold text-foreground">Belum ada penurun reputasi</p>
              <p className="text-xs text-muted-foreground mt-1">
                Seluruh pengiriman untuk {company.name} terjaga dengan baik.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {worstContributors.map((driver, idx) => {
                const canceled = Number(driver.canceledJobs || 0);
                const damaged = Number(driver.damagedJobs || 0);
                const jobs = Number(driver.totalJobs || 0);
                const detailParts: string[] = [];
                if (canceled > 0) detailParts.push(`${canceled} batal`);
                if (damaged > 0) detailParts.push(`${damaged} kargo rusak`);
                if (jobs > 0) detailParts.push(`${jobs} selesai`);

                return (
                  <div
                    key={`${driver.discordId}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-background/60 border border-rose-500/15 px-4 py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                          idx === 0
                            ? "bg-rose-500/20 text-rose-600 dark:text-rose-300 border border-rose-500/40"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      {driver.driverAvatar ? (
                        <img
                          src={driver.driverAvatar}
                          alt={driver.driverName}
                          className="w-8 h-8 rounded-full object-cover border border-border/60 shrink-0"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-rose-500/15 text-rose-500 flex items-center justify-center text-xs font-black shrink-0">
                          {String(driver.driverName || "D").slice(0, 1).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-foreground truncate">
                          {driver.driverName || "Driver Nismara"}
                        </p>
                        <p className="text-[11px] text-muted-foreground tabular-nums">
                          {detailParts.length > 0 ? detailParts.join(" • ") : "Penurunan reputasi"}
                        </p>
                      </div>
                    </div>

                    <div className="text-sm font-black tabular-nums shrink-0 text-rose-500">
                      {Number(driver.netContribution || 0).toFixed(2)}%
                    </div>
                  </div>
                );
              })}
              <p className="text-[11px] text-muted-foreground pt-1">
                Selesaikan pengiriman mulus untuk memulihkan kontribusi dan keluar dari daftar ini.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Operating Cities & Branches */}
      {sortedCountries.length > 0 && (
        <section className="rounded-3xl bg-card/80 border border-border/60 p-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-extrabold text-foreground">
                Lokasi Kota &amp; Cabang ({Number(company.cityCount || 0)} Kota)
              </h2>
            </div>
            <span className="text-xs text-muted-foreground">
              Tersebar di {sortedCountries.length} wilayah
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedCountries.map(([country, cities]) => (
              <div
                key={country}
                className="rounded-2xl bg-background/60 border border-border/50 p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-foreground">{country}</span>
                  <span className="text-[11px] font-semibold text-muted-foreground">
                    {cities.length} kota
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {cities.sort().map((city) => (
                    <span
                      key={city}
                      className="px-2 py-0.5 rounded-md bg-muted/70 text-[11px] text-foreground/90"
                    >
                      {city}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recent Reputation Activity (Bottom Full-Width Section) */}
      <section className="rounded-3xl bg-card/80 border border-border/60 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Truck className="w-5 h-5 text-sky-500" />
            <h2 className="text-lg font-extrabold text-foreground">Aktivitas Terbaru</h2>
          </div>
          <span className="text-xs text-muted-foreground">20 Riwayat Terakhir</span>
        </div>

        {recentLogs.length === 0 ? (
          <div className="rounded-2xl bg-muted/30 border border-dashed border-border/60 p-8 text-center">
            <Clock className="w-8 h-8 text-muted-foreground/50 mx-auto mb-2" />
            <p className="text-sm font-bold text-foreground">Belum ada aktivitas</p>
            <p className="text-xs text-muted-foreground mt-1">
              Riwayat kenaikan atau perubahan reputasi akan tampil otomatis setelah ada pengiriman.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {recentLogs.map((log, idx) => {
              const delta = Number(log.delta || 0);
              const isUp = delta > 0;
              const isDown = delta < 0;
              const roleLabel =
                log.role === "source"
                  ? "Pengirim"
                  : log.role === "destination"
                  ? "Penerima"
                  : "Sistem";

              return (
                <div
                  key={`${log.jobId || "sys"}-${idx}`}
                  className="rounded-2xl bg-background/60 border border-border/50 px-4 py-3 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        isUp
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          : isDown
                          ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {isUp ? (
                        <TrendingUp className="w-3.5 h-3.5" />
                      ) : isDown ? (
                        <TrendingDown className="w-3.5 h-3.5" />
                      ) : (
                        <Minus className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="font-bold text-foreground">
                          {log.driverName || "Sistem"}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-muted text-[10px] font-semibold text-muted-foreground">
                          {roleLabel}
                        </span>
                        {log.jobId && (
                          <Link
                            href={`/jobs/${log.jobId}`}
                            className="text-[11px] font-bold text-primary hover:underline"
                          >
                            #{log.jobId}
                          </Link>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {log.reason || "Pembaruan reputasi"}
                      </p>
                      <p className="text-[10px] text-muted-foreground/80 mt-1">
                        {formatRelativeDelivery(log.createdAt)} &bull; Skor{" "}
                        {Number(log.scoreBefore || 0).toFixed(2)}% &rarr;{" "}
                        {Number(log.scoreAfter || 0).toFixed(2)}%
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-xs font-black tabular-nums shrink-0 ${
                      isUp
                        ? "text-emerald-600 dark:text-emerald-400"
                        : isDown
                        ? "text-rose-500"
                        : "text-muted-foreground"
                    }`}
                  >
                    {isUp ? "+" : ""}
                    {delta.toFixed(2)}%
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
