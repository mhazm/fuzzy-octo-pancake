import clientPromise from "@/lib/mongodb";
import { redis } from "@/lib/redis";
import type {
  CompanyDirectoryItem,
  CompanyDirectoryOverview,
} from "@/app/companies/CompaniesDirectoryClient";

const NISMARA_GUILD_ID =
  process.env.DISCORD_GUILD_ID || "863959415702028318";

const OVERVIEW_TTL_SEC = 60;
const LIST_TTL_SEC = 30;
const DETAIL_TTL_SEC = 30;
const MY_STAT_TTL_SEC = 20;
const ACTIVE_CONTRACTS_TTL_SEC = 60;

export interface ActiveContractBadgeInfo {
  contractName: string;
  slug: string;
  gameId: string;
  companyName: string;
  companyBrandSlug: string;
  reputationBoostMultiplier: number;
  endAt: string | null;
}

function makeContractSlug(name: string): string {
  return String(name || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");
}

export async function getActiveTruckContractsMapCached(): Promise<
  Record<string, ActiveContractBadgeInfo>
> {
  const cacheKey = "cache:web:companies:active_contracts";
  const cached = await redisGetJson<Record<string, ActiveContractBadgeInfo>>(cacheKey);
  if (cached && typeof cached === "object") {
    return cached;
  }

  const client = await clientPromise;
  const db = client.db();
  const docs = await db
    .collection("contracts")
    .find(
      {
        guildId: NISMARA_GUILD_ID,
        isActive: true,
        $or: [{ contractCategory: "truck" }, { contractCategory: { $exists: false } }],
      },
      {
        projection: {
          contractName: 1,
          gameId: 1,
          companyName: 1,
          companyBrandSlug: 1,
          reputationBoostMultiplier: 1,
          endAt: 1,
        },
      }
    )
    .toArray();

  const map: Record<string, ActiveContractBadgeInfo> = {};
  for (const d of docs) {
    const gId = String(d.gameId || "1");
    const info: ActiveContractBadgeInfo = {
      contractName: String(d.contractName || "Special Contract"),
      slug: makeContractSlug(String(d.contractName || "")),
      gameId: gId,
      companyName: String(d.companyName || ""),
      companyBrandSlug: String(d.companyBrandSlug || "").toLowerCase(),
      reputationBoostMultiplier: Number(d.reputationBoostMultiplier || 1),
      endAt: d.endAt ? new Date(d.endAt).toISOString() : null,
    };
    if (info.companyBrandSlug) {
      map[`${gId}:slug:${info.companyBrandSlug}`] = info;
    }
    if (info.companyName) {
      map[`${gId}:name:${info.companyName.trim().toLowerCase()}`] = info;
    }
  }

  await redisSetJson(cacheKey, map, ACTIVE_CONTRACTS_TTL_SEC);
  return map;
}

export function matchActiveContractForCompany(
  contractsMap: Record<string, ActiveContractBadgeInfo>,
  gameId: string,
  brandSlug: string,
  companyName: string
): ActiveContractBadgeInfo | null {
  const gId = gameId === "2" ? "2" : "1";
  const slugKey = `${gId}:slug:${String(brandSlug || "").toLowerCase()}`;
  if (contractsMap[slugKey]) return contractsMap[slugKey];
  const nameKey = `${gId}:name:${String(companyName || "").trim().toLowerCase()}`;
  if (contractsMap[nameKey]) return contractsMap[nameKey];
  return null;
}

async function redisGetJson<T>(key: string): Promise<T | null> {
  if (!process.env.REDIS_URL) return null;
  try {
    const raw = await redis.get(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

async function redisSetJson(key: string, value: unknown, ttlSec: number): Promise<void> {
  if (!process.env.REDIS_URL) return;
  try {
    await redis.set(key, JSON.stringify(value), "EX", ttlSec);
  } catch {
    // Fail-open when Redis is temporarily unavailable
  }
}

export async function getCompanyOverviewCached(): Promise<CompanyDirectoryOverview> {
  const cacheKey = "cache:company_rep:overview";
  const cached = await redisGetJson<CompanyDirectoryOverview>(cacheKey);
  if (cached && typeof cached.totalCompanies === "number") {
    return cached;
  }

  const client = await clientPromise;
  const db = client.db();
  const docs = await db
    .collection("companyreputations")
    .find(
      { guildId: NISMARA_GUILD_ID },
      {
        projection: {
          gameId: 1,
          score: 1,
          tier: 1,
          "stats.totalJobs": 1,
          "stats.totalDistanceKm": 1,
          "stats.totalBonusNcPaid": 1,
        },
      }
    )
    .toArray();

  const overview: CompanyDirectoryOverview = {
    totalCompanies: docs.length,
    ets2Companies: 0,
    atsCompanies: 0,
    servedCompanies: 0,
    tier4Count: 0,
    tier5Count: 0,
    totalJobs: 0,
    totalDistanceKm: 0,
    totalBonusNcPaid: 0,
    averageScore: 0,
  };

  let scoreSum = 0;
  for (const d of docs) {
    if (String(d.gameId) === "2") overview.atsCompanies += 1;
    else overview.ets2Companies += 1;
    const jobs = Number(d.stats?.totalJobs || 0);
    if (jobs > 0 || Number(d.score || 0) > 0) overview.servedCompanies += 1;
    if (Number(d.tier || 1) === 4) overview.tier4Count += 1;
    if (Number(d.tier || 1) === 5) overview.tier5Count += 1;
    overview.totalJobs += jobs;
    overview.totalDistanceKm += Number(d.stats?.totalDistanceKm || 0);
    overview.totalBonusNcPaid += Number(d.stats?.totalBonusNcPaid || 0);
    scoreSum += Number(d.score || 0);
  }
  overview.averageScore =
    docs.length > 0 ? Number((scoreSum / docs.length).toFixed(2)) : 0;

  await redisSetJson(cacheKey, overview, OVERVIEW_TTL_SEC);
  return overview;
}

export interface CompanyDirectoryResult {
  overview: CompanyDirectoryOverview;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  companies: CompanyDirectoryItem[];
}

export async function getCompanyDirectoryCached(params: {
  game?: string;
  tier?: number;
  search?: string;
  sort?: string;
  page?: number;
  limit?: number;
}): Promise<CompanyDirectoryResult> {
  const gameNorm = String(params.game || "all").toLowerCase();
  const gameKey =
    gameNorm === "ets2" || gameNorm === "1"
      ? "ets2"
      : gameNorm === "ats" || gameNorm === "2"
      ? "ats"
      : "all";
  const tier = Number(params.tier || 0);
  const safeTier = tier >= 1 && tier <= 5 ? tier : 0;
  const search = String(params.search || "").trim();
  const sortKey = ["score_desc", "jobs_desc", "name_asc", "recent"].includes(
    String(params.sort || "")
  )
    ? String(params.sort)
    : "score_desc";
  const page = Math.max(1, Number(params.page || 1));
  const limit = Math.max(1, Math.min(60, Number(params.limit || 24)));

  const listCacheKey =
    !search
      ? `cache:web:companies:list:${gameKey}:${safeTier}:${sortKey}:${page}:${limit}`
      : "";

  if (listCacheKey) {
    const cachedList = await redisGetJson<{
      total: number;
      companies: CompanyDirectoryItem[];
    }>(listCacheKey);
    if (cachedList && Array.isArray(cachedList.companies)) {
      const [overview, activeContractsMap] = await Promise.all([
        getCompanyOverviewCached(),
        getActiveTruckContractsMapCached(),
      ]);
      const enriched = cachedList.companies.map((c) => ({
        ...c,
        activeContract: matchActiveContractForCompany(
          activeContractsMap,
          c.gameId,
          c.brandSlug,
          c.name
        ),
      }));
      return {
        overview,
        pagination: {
          page,
          limit,
          total: cachedList.total,
          totalPages: Math.max(1, Math.ceil(cachedList.total / limit)),
        },
        companies: enriched,
      };
    }
  }

  const filter: Record<string, unknown> = { guildId: NISMARA_GUILD_ID };
  if (gameKey === "ets2") filter.gameId = "1";
  else if (gameKey === "ats") filter.gameId = "2";
  if (safeTier > 0) filter.tier = safeTier;

  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const rx = new RegExp(escaped, "i");
    filter.$or = [
      { name: rx },
      { aliases: rx },
      { "cities.cityName": rx },
      { "cities.countryName": rx },
    ];
  }

  let sortObj: Record<string, 1 | -1> = {
    score: -1,
    "stats.totalJobs": -1,
    name: 1,
  };
  if (sortKey === "jobs_desc") {
    sortObj = { "stats.totalJobs": -1, score: -1, name: 1 };
  } else if (sortKey === "name_asc") {
    sortObj = { name: 1 };
  } else if (sortKey === "recent") {
    sortObj = { lastDeliveredAt: -1, score: -1, name: 1 };
  }

  const client = await clientPromise;
  const db = client.db();
  const col = db.collection("companyreputations");

  const [total, items, overview] = await Promise.all([
    col.countDocuments(filter),
    col
      .find(filter, {
        projection: {
          _id: 0,
          gameId: 1,
          game: 1,
          brandSlug: 1,
          name: 1,
          logoUrl: 1,
          branchCount: 1,
          cityCount: 1,
          score: 1,
          tier: 1,
          tierLabel: 1,
          stats: 1,
          activeDrivers30d: 1,
          lastDeliveredAt: 1,
        },
      })
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray(),
    getCompanyOverviewCached(),
  ]);

  const cutoff30d = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const companies: CompanyDirectoryItem[] = items.map((c) => {
    const uniqueDrivers30d = Array.isArray(c.activeDrivers30d)
      ? c.activeDrivers30d.filter((d: { lastAt?: string | Date }) => {
          const t = d?.lastAt ? new Date(d.lastAt).getTime() : 0;
          return t >= cutoff30d;
        }).length
      : 0;

    return {
      gameId: String(c.gameId || "1"),
      game: String(c.game || (c.gameId === "2" ? "ats" : "ets2")),
      brandSlug: String(c.brandSlug || ""),
      name: String(c.name || ""),
      logoUrl: String(c.logoUrl || ""),
      branchCount: Number(c.branchCount || 1),
      cityCount: Number(c.cityCount || 0),
      score: Number(c.score || 0),
      tier: Number(c.tier || 1),
      tierLabel: String(c.tierLabel || "Mitra Baru"),
      uniqueDrivers30d,
      lastDeliveredAt: c.lastDeliveredAt
        ? new Date(c.lastDeliveredAt).toISOString()
        : null,
      stats: {
        totalJobs: Number(c.stats?.totalJobs || 0),
        perfectJobs: Number(c.stats?.perfectJobs || 0),
        damagedJobs: Number(c.stats?.damagedJobs || 0),
        canceledJobs: Number(c.stats?.canceledJobs || 0),
        totalDistanceKm: Number(c.stats?.totalDistanceKm || 0),
        totalBonusNcPaid: Number(c.stats?.totalBonusNcPaid || 0),
      },
    };
  });

  if (listCacheKey) {
    await redisSetJson(listCacheKey, { total, companies }, LIST_TTL_SEC);
  }

  const activeContractsMap = await getActiveTruckContractsMapCached();
  const enrichedCompanies = companies.map((c) => ({
    ...c,
    activeContract: matchActiveContractForCompany(
      activeContractsMap,
      c.gameId,
      c.brandSlug,
      c.name
    ),
  }));

  return {
    overview,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
    companies: enrichedCompanies,
  };
}

export interface CompanyDetailPublicData {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  company: Record<string, any> & { uniqueDrivers30d: number };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  topContributors: Record<string, any>[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  worstContributors: Record<string, any>[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  recentLogs: Record<string, any>[];
}

export async function getCompanyDetailPublicCached(
  gameId: string,
  brandSlug: string
): Promise<CompanyDetailPublicData | null> {
  const gId = gameId === "2" ? "2" : "1";
  const slug = String(brandSlug || "").trim().toLowerCase();
  if (!slug) return null;

  const cacheKey = `cache:web:companies:detail:${gId}:${slug}`;
  const cached = await redisGetJson<CompanyDetailPublicData>(cacheKey);
  if (cached && cached.company) {
    return cached;
  }

  const client = await clientPromise;
  const db = client.db();

  const company = await db.collection("companyreputations").findOne(
    { guildId: NISMARA_GUILD_ID, gameId: gId, brandSlug: slug },
    { projection: { _id: 0 } }
  );
  if (!company) return null;

  const [topContributors, worstContributors, recentLogs] = await Promise.all([
    db
      .collection("companydriverstats")
      .find(
        { guildId: NISMARA_GUILD_ID, gameId: gId, brandSlug: slug, netContribution: { $gt: 0 } },
        {
          projection: {
            _id: 0,
            discordId: 1,
            driverName: 1,
            driverAvatar: 1,
            netContribution: 1,
            totalJobs: 1,
            perfectJobs: 1,
            damagedJobs: 1,
            canceledJobs: 1,
            totalDistanceKm: 1,
            lastJobAt: 1,
          },
        }
      )
      .sort({ netContribution: -1, totalDistanceKm: -1 })
      .limit(10)
      .toArray(),
    db
      .collection("companydriverstats")
      .find(
        { guildId: NISMARA_GUILD_ID, gameId: gId, brandSlug: slug, netContribution: { $lt: 0 } },
        {
          projection: {
            _id: 0,
            discordId: 1,
            driverName: 1,
            driverAvatar: 1,
            netContribution: 1,
            totalJobs: 1,
            perfectJobs: 1,
            damagedJobs: 1,
            canceledJobs: 1,
            totalDistanceKm: 1,
            lastJobAt: 1,
          },
        }
      )
      .sort({ netContribution: 1, canceledJobs: -1, damagedJobs: -1 })
      .limit(10)
      .toArray(),
    db
      .collection("companyreputationlogs")
      .find(
        { guildId: NISMARA_GUILD_ID, gameId: gId, brandSlug: slug },
        {
          projection: {
            _id: 0,
            jobId: 1,
            driverName: 1,
            role: 1,
            eventType: 1,
            delta: 1,
            scoreBefore: 1,
            scoreAfter: 1,
            distanceKm: 1,
            reason: 1,
            createdAt: 1,
          },
        }
      )
      .sort({ createdAt: -1 })
      .limit(20)
      .toArray(),
  ]);

  const cutoff30d = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const uniqueDrivers30d = Array.isArray(company.activeDrivers30d)
    ? company.activeDrivers30d.filter((d: { lastAt?: string | Date }) => {
        const t = d?.lastAt ? new Date(d.lastAt).getTime() : 0;
        return t >= cutoff30d;
      }).length
    : 0;

  const { activeDrivers30d: _unused, ...cleanCompany } = company;
  void _unused;

  const payload: CompanyDetailPublicData = {
    company: {
      ...cleanCompany,
      lastDeliveredAt: company.lastDeliveredAt
        ? new Date(company.lastDeliveredAt).toISOString()
        : null,
      uniqueDrivers30d,
    },
    topContributors,
    worstContributors,
    recentLogs: recentLogs.map((l) => ({
      ...l,
      createdAt: l.createdAt ? new Date(l.createdAt).toISOString() : null,
    })),
  };

  await redisSetJson(cacheKey, payload, DETAIL_TTL_SEC);
  return payload;
}

export async function getCompanyDriverContributionCached(
  gameId: string,
  brandSlug: string,
  discordId: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<Record<string, any> | null> {
  const id = String(discordId || "").trim();
  if (!id) return null;
  const gId = gameId === "2" ? "2" : "1";
  const slug = String(brandSlug || "").trim().toLowerCase();
  const cacheKey = `cache:web:companies:my:${gId}:${slug}:${id}`;

  const cached = await redisGetJson<{ none?: boolean; data?: Record<string, unknown> }>(
    cacheKey
  );
  if (cached) {
    return cached.none ? null : (cached.data || null);
  }

  const client = await clientPromise;
  const db = client.db();
  const stat = await db.collection("companydriverstats").findOne(
    { guildId: NISMARA_GUILD_ID, gameId: gId, brandSlug: slug, discordId: id },
    {
      projection: {
        _id: 0,
        discordId: 1,
        driverName: 1,
        netContribution: 1,
        totalJobs: 1,
        perfectJobs: 1,
        damagedJobs: 1,
        canceledJobs: 1,
        totalDistanceKm: 1,
        lastJobAt: 1,
      },
    }
  );

  await redisSetJson(
    cacheKey,
    stat ? { none: false, data: stat } : { none: true },
    MY_STAT_TTL_SEC
  );
  return stat || null;
}
