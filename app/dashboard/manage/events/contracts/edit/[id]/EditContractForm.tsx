"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateContractAction } from "@/app/actions/contractActions";
import Link from "next/link";
import { Briefcase, Save, ArrowLeft, Loader2, Truck, Bus, Sparkles, Trophy, Lock } from "lucide-react";
import { formatWIBDateTimeLocal } from "@/lib/utils";
import { showAlert } from "@/lib/dialog";
import CityMultiSelect from "@/components/contracts/CityMultiSelect";
import CompanySingleSelect from "@/components/contracts/CompanySingleSelect";

export default function EditContractForm({ contract }: { contract: any }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const initialDate = formatWIBDateTimeLocal(contract.endAt);
  const initialStartDate = formatWIBDateTimeLocal(contract.startDate);

  const [formData, setFormData] = useState({
    contractName: contract.contractName || "",
    contractCategory: (contract.contractCategory === "coach" ? "coach" : "truck") as
      | "truck"
      | "coach",
    companyName: contract.companyName || "",
    companyBrandSlug: contract.companyBrandSlug || "",
    companyAliases: Array.isArray(contract.companyAliases) ? contract.companyAliases : ([] as string[]),
    companyLogoUrl: contract.companyLogoUrl || "",
    targetCities: Array.isArray(contract.targetCities) ? contract.targetCities : ([] as string[]),
    coachMarketFilter: (
      contract.coachMarketFilter === "company" || contract.coachMarketFilter === "tourist"
        ? contract.coachMarketFilter
        : "all"
    ) as "all" | "company" | "tourist",
    minPassengers: Number(contract.minPassengers || 0),
    dsBonusEnabled:
      contract.drivingScoreBonus?.enabled !== undefined
        ? Boolean(contract.drivingScoreBonus.enabled)
        : true,
    gradeABonusPct: String(
      Math.round(Number(contract.drivingScoreBonus?.gradeABonus ?? 0.1) * 100)
    ),
    gradeSBonusPct: String(
      Math.round(Number(contract.drivingScoreBonus?.gradeSBonus ?? 0.2) * 100)
    ),
    requireRealMiles:
      contract.drivingScoreBonus?.requireRealMiles !== undefined
        ? Boolean(contract.drivingScoreBonus.requireRealMiles)
        : true,
    imageUrl: contract.imageUrl || "",
    gameId: contract.gameId || "1",
    endAt: initialDate,
    isScheduled: contract.isScheduled === true,
    startDate: initialStartDate,
  });

  const [milestoneEnabled, setMilestoneEnabled] = useState<boolean>(
    Boolean(contract.milestoneBonus?.enabled)
  );
  const [milestoneMetric, setMilestoneMetric] = useState<"jobs" | "distance" | "both">(
    contract.milestoneBonus?.metric === "distance" || contract.milestoneBonus?.metric === "both"
      ? contract.milestoneBonus.metric
      : "jobs"
  );
  const [milestoneTiers, setMilestoneTiers] = useState<
    Array<{ label: string; targetJobs: number; targetDistanceKm: number; bonusPct: number }>
  >(
    Array.isArray(contract.milestoneBonus?.tiers) && contract.milestoneBonus.tiers.length > 0
      ? contract.milestoneBonus.tiers
      : [
          { label: "Bronze", targetJobs: 15, targetDistanceKm: 10000, bonusPct: 2 },
          { label: "Silver", targetJobs: 35, targetDistanceKm: 25000, bonusPct: 4 },
          { label: "Gold", targetJobs: 60, targetDistanceKm: 50000, bonusPct: 7 },
        ]
  );
  const milestoneApplied = Boolean(contract.milestoneBonus?.applied);
  const lockedRepBoost = Number(contract.reputationBoostMultiplier || 1);

  const isCoach = formData.contractCategory === "coach";

  return (
    <div className="glass-panel p-6 md:p-10 rounded-3xl border-border/50 shadow-2xl relative">
      <div className="absolute top-0 right-0 p-10 opacity-5 rotate-12 pointer-events-none">
        <Briefcase size={180} className="text-primary" />
      </div>

      <form
        action={async (data) => {
          if (isCoach && formData.targetCities.length === 0) {
            await showAlert("Pilih minimal 1 kota target untuk Special Contract Coaches.");
            return;
          }
          setLoading(true);
          try {
            data.set("contractCategory", formData.contractCategory);
            data.set("companyName", formData.companyName);
            data.set("companyBrandSlug", formData.companyBrandSlug);
            data.set("companyAliases", JSON.stringify(formData.companyAliases || []));
            data.set("companyLogoUrl", formData.companyLogoUrl);
            data.set(
              "milestoneBonusJson",
              JSON.stringify({
                enabled: milestoneEnabled,
                metric: milestoneMetric,
                tiers: milestoneTiers,
              })
            );
            data.set("targetCities", JSON.stringify(formData.targetCities));
            data.set("coachMarketFilter", formData.coachMarketFilter);
            data.set("minPassengers", String(formData.minPassengers));
            data.set("dsBonusEnabled", String(formData.dsBonusEnabled));
            data.set("gradeABonusPct", String(formData.gradeABonusPct));
            data.set("gradeSBonusPct", String(formData.gradeSBonusPct));
            data.set("requireRealMiles", String(formData.requireRealMiles));
            const res = await updateContractAction(contract._id, data);
            if (!res?.success) {
              await showAlert(res?.error || "Gagal memperbarui data kontrak.");
              setLoading(false);
              return;
            }
            router.push("/dashboard/manage/events/contracts");
            router.refresh();
          } catch (err: any) {
            await showAlert(err?.message || "Gagal memperbarui data kontrak.");
            setLoading(false);
          }
        }}
        className="relative z-10 space-y-6"
      >
        {/* Kategori Kontrak */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground block">
            Kategori Kontrak
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, contractCategory: "truck" })}
              className={`min-h-[56px] p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                !isCoach
                  ? "bg-sky-500/15 border-sky-500 text-sky-400"
                  : "bg-background/60 border-border text-muted-foreground hover:border-foreground/30"
              }`}
            >
              <Truck size={18} />
              <div>
                <p className="text-sm font-semibold">Truck (Logistik)</p>
                <p className="text-xs opacity-75">Berdasarkan perusahaan</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setFormData({ ...formData, contractCategory: "coach" })}
              className={`min-h-[56px] p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                isCoach
                  ? "bg-emerald-500/15 border-emerald-500 text-emerald-400"
                  : "bg-background/60 border-border text-muted-foreground hover:border-foreground/30"
              }`}
            >
              <Bus size={18} />
              <div>
                <p className="text-sm font-semibold">Coaches (Bus)</p>
                <p className="text-xs opacity-75">Berdasarkan kota & layanan</p>
              </div>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground block">
              Target Game
            </label>
            <select
              name="gameId"
              value={formData.gameId}
              onChange={(e) =>
                setFormData({ ...formData, gameId: e.target.value })
              }
              className="w-full min-h-[44px] bg-background border border-input rounded-xl px-3.5 py-2.5 text-foreground font-medium text-sm outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="1" className="bg-card">
                Euro Truck Simulator 2
              </option>
              <option value="2" className="bg-card">
                American Truck Simulator
              </option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground block">
              Deadline Kontrak (WIB)
            </label>
            <input
              type="datetime-local"
              name="endAt"
              required
              value={formData.endAt}
              onChange={(e) =>
                setFormData({ ...formData, endAt: e.target.value })
              }
              className="w-full min-h-[44px] bg-background border border-input rounded-xl px-3.5 py-2.5 text-foreground text-sm outline-none focus:ring-2 focus:ring-ring [color-scheme:dark]"
            />
          </div>
        </div>

        <div className="space-y-5 bg-muted/30 p-5 rounded-2xl border border-border">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground block">
              Nama Kontrak
            </label>
            <input
              name="contractName"
              required
              value={formData.contractName}
              onChange={(e) =>
                setFormData({ ...formData, contractName: e.target.value })
              }
              className="w-full min-h-[44px] bg-background border border-input rounded-xl px-3.5 py-2.5 text-foreground text-sm outline-none focus:ring-2 focus:ring-ring"
              placeholder="Contoh: Mudik Lebaran 2026"
            />
          </div>

          {!isCoach ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground block">
                  Perusahaan Mitra Target
                </label>
                <CompanySingleSelect
                  gameId={formData.gameId}
                  value={{
                    companyName: formData.companyName,
                    companyBrandSlug: formData.companyBrandSlug,
                    companyAliases: formData.companyAliases,
                    companyLogoUrl: formData.companyLogoUrl,
                  }}
                  onChange={(next) =>
                    setFormData({
                      ...formData,
                      companyName: next.companyName,
                      companyBrandSlug: next.companyBrandSlug,
                      companyAliases: next.companyAliases,
                      companyLogoUrl: next.companyLogoUrl,
                    })
                  }
                />
              </div>

              {/* Read-only Reputation Boost (locked from creation) */}
              <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-foreground">
                  <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>
                    Boost Reputasi Kontrak: <strong>{lockedRepBoost}x</strong>
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
                  <Lock className="w-3 h-3" />
                  Terkunci sejak dibuat
                </span>
              </div>

              {/* Milestone Bonus (Editable only if not yet applied) */}
              <div className="rounded-xl bg-background/60 border border-border p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-amber-500" />
                    <span className="text-xs font-bold text-foreground">
                      Bonus Milestone Penutupan Kontrak
                    </span>
                  </div>
                  {milestoneApplied ? (
                    <span className="text-[11px] font-bold text-emerald-500">
                      Sudah dicairkan ({contract.milestoneBonus?.achievedTierLabel || "Tercapai"})
                    </span>
                  ) : (
                    <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={milestoneEnabled}
                        onChange={(e) => setMilestoneEnabled(e.target.checked)}
                        className="w-4 h-4 accent-amber-500"
                      />
                      {milestoneEnabled ? "Aktif" : "Nonaktif"}
                    </label>
                  )}
                </div>

                {milestoneEnabled && !milestoneApplied && (
                  <div className="space-y-3 pt-1">
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: "jobs", label: "Total Job" },
                          { id: "distance", label: "Total KM" },
                          { id: "both", label: "Job & KM" },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setMilestoneMetric(m.id)}
                          className={`py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                            milestoneMetric === m.id
                              ? "bg-primary/15 border-primary text-primary"
                              : "bg-card border-border text-muted-foreground"
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                    <div className="space-y-2">
                      {milestoneTiers.map((t, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-2.5 rounded-xl bg-card border border-border/60"
                        >
                          <input
                            type="text"
                            value={t.label}
                            onChange={(e) =>
                              setMilestoneTiers((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, label: e.target.value } : it))
                              )
                            }
                            placeholder="Label"
                            className="px-2.5 py-1.5 rounded-lg bg-background border border-border text-xs font-bold"
                          />
                          {(milestoneMetric === "jobs" || milestoneMetric === "both") && (
                            <input
                              type="number"
                              min={1}
                              value={t.targetJobs}
                              onChange={(e) =>
                                setMilestoneTiers((prev) =>
                                  prev.map((it, i) =>
                                    i === idx ? { ...it, targetJobs: Math.max(0, Number(e.target.value || 0)) } : it
                                  )
                                )
                              }
                              placeholder="Job"
                              className="px-2.5 py-1.5 rounded-lg bg-background border border-border text-xs font-bold tabular-nums"
                            />
                          )}
                          {(milestoneMetric === "distance" || milestoneMetric === "both") && (
                            <input
                              type="number"
                              min={100}
                              step={500}
                              value={t.targetDistanceKm}
                              onChange={(e) =>
                                setMilestoneTiers((prev) =>
                                  prev.map((it, i) =>
                                    i === idx
                                      ? { ...it, targetDistanceKm: Math.max(0, Number(e.target.value || 0)) }
                                      : it
                                  )
                                )
                              }
                              placeholder="KM"
                              className="px-2.5 py-1.5 rounded-lg bg-background border border-border text-xs font-bold tabular-nums"
                            />
                          )}
                          <input
                            type="number"
                            min={0.5}
                            max={10}
                            step={0.5}
                            value={t.bonusPct}
                            onChange={(e) =>
                              setMilestoneTiers((prev) =>
                                prev.map((it, i) =>
                                  i === idx
                                    ? { ...it, bonusPct: Math.max(0, Math.min(10, Number(e.target.value || 0))) }
                                    : it
                                )
                              )
                            }
                            placeholder="+%"
                            className="px-2.5 py-1.5 rounded-lg bg-background border border-emerald-500/30 text-xs font-black text-emerald-500 tabular-nums"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground block">
                  Kota Target (Asal / Tujuan / Transit)
                </label>
                <CityMultiSelect
                  gameId={formData.gameId}
                  value={formData.targetCities}
                  onChange={(cities) =>
                    setFormData({ ...formData, targetCities: cities })
                  }
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground block">
                    Filter Jenis Layanan Bus
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        ["all", "Semua"],
                        ["company", "Company"],
                        ["tourist", "Tourist"],
                      ] as const
                    ).map(([val, lbl]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() =>
                          setFormData({ ...formData, coachMarketFilter: val })
                        }
                        className={`min-h-[42px] rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                          formData.coachMarketFilter === val
                            ? "bg-emerald-500/15 border-emerald-500 text-emerald-400"
                            : "bg-background border-border text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground block">
                    Minimal Penumpang (Opsional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={200}
                    value={formData.minPassengers}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        minPassengers: Math.max(0, Number(e.target.value || 0)),
                      })
                    }
                    className="w-full min-h-[42px] bg-background border border-input rounded-xl px-3.5 py-2 text-foreground text-sm font-mono tabular-nums outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Bonus Driving Score (Grade A & S) */}
        <div className="space-y-4 bg-muted/30 p-5 rounded-2xl border border-border">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-foreground">
                Bonus Driving Score (Grade A &amp; S)
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Tambahan bonus di atas 2x Base NC untuk driver berstatus Driving Score Aktif.
              </p>
            </div>
            <input
              type="checkbox"
              checked={formData.dsBonusEnabled}
              onChange={(e) =>
                setFormData({ ...formData, dsBonusEnabled: e.target.checked })
              }
              className="w-5 h-5 accent-primary rounded-md cursor-pointer"
            />
          </div>

          {formData.dsBonusEnabled && (
            <div className="space-y-3 pt-3 border-t border-border">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground block">
                    Extra Grade A (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={5}
                    value={formData.gradeABonusPct}
                    onChange={(e) =>
                      setFormData({ ...formData, gradeABonusPct: e.target.value })
                    }
                    className="w-full min-h-[42px] bg-background border border-input rounded-xl px-3.5 py-2 text-foreground text-sm font-mono tabular-nums outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground block">
                    Extra Grade S (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={150}
                    step={5}
                    value={formData.gradeSBonusPct}
                    onChange={(e) =>
                      setFormData({ ...formData, gradeSBonusPct: e.target.value })
                    }
                    className="w-full min-h-[42px] bg-background border border-input rounded-xl px-3.5 py-2 text-foreground text-sm font-mono tabular-nums outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>

              <label className="flex items-center gap-3 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={formData.requireRealMiles}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      requireRealMiles: e.target.checked,
                    })
                  }
                  className="w-4 h-4 accent-primary rounded"
                />
                <span className="text-xs text-muted-foreground">
                  Wajib Real Miles (pengiriman Race Miles tetap dapat 2x Base NC, tetapi bonus Grade A/S tidak berlaku)
                </span>
              </label>
            </div>
          )}
        </div>

        <div className="space-y-3 bg-muted/30 p-5 rounded-2xl border border-border">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              name="isScheduled"
              value="true"
              className="w-5 h-5 accent-primary rounded-md"
              checked={formData.isScheduled}
              onChange={(e) =>
                setFormData({ ...formData, isScheduled: e.target.checked })
              }
            />
            <span className="text-sm font-medium text-foreground">
              Jadwalkan Kontrak (Scheduled Contract)
            </span>
          </label>

          {formData.isScheduled && (
            <div className="space-y-2 mt-3">
              <label className="text-sm font-medium text-foreground block">
                Waktu Mulai (WIB)
              </label>
              <input
                type="datetime-local"
                name="startDate"
                required={formData.isScheduled}
                value={formData.startDate}
                onChange={(e) =>
                  setFormData({ ...formData, startDate: e.target.value })
                }
                className="w-full min-h-[44px] bg-background border border-input rounded-xl px-3.5 py-2.5 text-foreground text-sm outline-none focus:ring-2 focus:ring-ring [color-scheme:dark]"
              />
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground block">
            Cover Image URL
          </label>
          <input
            name="imageUrl"
            value={formData.imageUrl}
            onChange={(e) =>
              setFormData({ ...formData, imageUrl: e.target.value })
            }
            className="w-full min-h-[44px] bg-background border border-input rounded-xl px-3.5 py-2.5 text-foreground text-sm outline-none focus:ring-2 focus:ring-ring"
            placeholder="Link gambar (opsional)"
          />
          {formData.imageUrl && (
            <div className="mt-3 w-full h-40 rounded-xl overflow-hidden border border-border">
              <img
                src={formData.imageUrl}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 pt-4 border-t border-border">
          <Link
            href="/dashboard/manage/events/contracts"
            className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 bg-background border border-border hover:bg-accent text-foreground rounded-xl font-medium text-sm transition-colors flex items-center justify-center gap-2"
          >
            <ArrowLeft size={16} /> Batal
          </Link>
          <button
            disabled={loading}
            type="submit"
            className="w-full sm:flex-1 min-h-[44px] bg-primary text-primary-foreground py-2.5 px-6 rounded-xl font-medium text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Save size={16} />
            )}
            {loading ? "Menyimpan perubahan..." : "Simpan perubahan"}
          </button>
        </div>
      </form>
    </div>
  );
}
