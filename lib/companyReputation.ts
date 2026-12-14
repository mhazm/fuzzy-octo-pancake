export interface CompanyTierStyle {
  tier: number;
  label: string;
  minScore: number;
  nextScore: number;
  bonusPct: number;
  badgeClass: string;
  barClass: string;
  accentTextClass: string;
  borderClass: string;
}

export const COMPANY_TIERS: CompanyTierStyle[] = [
  {
    tier: 1,
    label: "Mitra Baru",
    minScore: 0,
    nextScore: 20,
    bonusPct: 0,
    badgeClass: "bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30",
    barClass: "bg-slate-400",
    accentTextClass: "text-slate-500 dark:text-slate-400",
    borderClass: "border-border/60",
  },
  {
    tier: 2,
    label: "Mitra Terdaftar",
    minScore: 20,
    nextScore: 45,
    bonusPct: 5,
    badgeClass: "bg-violet-500/15 text-violet-600 dark:text-violet-300 border-violet-500/30",
    barClass: "bg-violet-500",
    accentTextClass: "text-violet-600 dark:text-violet-400",
    borderClass: "border-violet-500/25",
  },
  {
    tier: 3,
    label: "Mitra Dipercaya",
    minScore: 45,
    nextScore: 70,
    bonusPct: 10,
    badgeClass: "bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-500/30",
    barClass: "bg-sky-500",
    accentTextClass: "text-sky-600 dark:text-sky-400",
    borderClass: "border-sky-500/25",
  },
  {
    tier: 4,
    label: "Mitra Utama",
    minScore: 70,
    nextScore: 90,
    bonusPct: 15,
    badgeClass: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30",
    barClass: "bg-emerald-500",
    accentTextClass: "text-emerald-600 dark:text-emerald-400",
    borderClass: "border-emerald-500/30",
  },
  {
    tier: 5,
    label: "Mitra Strategis",
    minScore: 90,
    nextScore: 100,
    bonusPct: 20,
    badgeClass: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40",
    barClass: "bg-gradient-to-r from-amber-500 to-yellow-400",
    accentTextClass: "text-amber-600 dark:text-amber-400",
    borderClass: "border-amber-500/35",
  },
];

export function getCompanyTierStyle(scoreOrTier: number, isTier = false): CompanyTierStyle {
  if (isTier) {
    const idx = Math.max(0, Math.min(COMPANY_TIERS.length - 1, Math.round(scoreOrTier) - 1));
    return COMPANY_TIERS[idx];
  }
  const s = Math.max(0, Math.min(100, Number(scoreOrTier || 0)));
  for (let i = COMPANY_TIERS.length - 1; i >= 0; i--) {
    if (s >= COMPANY_TIERS[i].minScore) return COMPANY_TIERS[i];
  }
  return COMPANY_TIERS[0];
}

export function getDaysSinceDelivery(lastDeliveredAt?: string | Date | null): number | null {
  if (!lastDeliveredAt) return null;
  const ms = new Date(lastDeliveredAt).getTime();
  if (!Number.isFinite(ms)) return null;
  return Math.max(0, Math.floor((Date.now() - ms) / (24 * 60 * 60 * 1000)));
}

export function isDecayWarning(score: number, lastDeliveredAt?: string | Date | null): boolean {
  if (Number(score || 0) <= 0) return false;
  const days = getDaysSinceDelivery(lastDeliveredAt);
  if (days === null) return false;
  return days >= 5;
}

export function formatRelativeDelivery(lastDeliveredAt?: string | Date | null): string {
  if (!lastDeliveredAt) return "Belum ada pengiriman";
  const ms = new Date(lastDeliveredAt).getTime();
  if (!Number.isFinite(ms)) return "Belum ada pengiriman";
  const diffMin = Math.max(0, Math.floor((Date.now() - ms) / 60000));
  if (diffMin < 1) return "Baru saja";
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} jam lalu`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays} hari lalu`;
  return new Date(ms).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
