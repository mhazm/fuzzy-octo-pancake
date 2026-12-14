import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { redis } from "@/lib/redis";

const NISMARA_GUILD_ID =
  process.env.DISCORD_GUILD_ID || "863959415702028318";
const OPTIONS_TTL_SEC = 600; // 10 minutes

export interface CompanyOptionItem {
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

export async function GET(req: NextRequest) {
  try {
    const rawGame = String(req.nextUrl.searchParams.get("game") || "1").toLowerCase();
    const gameId = rawGame === "ats" || rawGame === "2" ? "2" : "1";
    const cacheKey = `cache:web:companies:options:${gameId}`;

    if (process.env.REDIS_URL) {
      try {
        const cached = await redis.get(cacheKey);
        if (cached) {
          const items = JSON.parse(cached);
          return NextResponse.json(
            { success: true, gameId, companies: items },
            {
              headers: {
                "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
              },
            }
          );
        }
      } catch {
        // Fail-open to MongoDB
      }
    }

    const client = await clientPromise;
    const db = client.db();
    const docs = await db
      .collection("companyreputations")
      .find(
        { guildId: NISMARA_GUILD_ID, gameId },
        {
          projection: {
            _id: 0,
            brandSlug: 1,
            name: 1,
            logoUrl: 1,
            gameId: 1,
            score: 1,
            tier: 1,
            tierLabel: 1,
            cityCount: 1,
            aliases: 1,
          },
        }
      )
      .sort({ name: 1 })
      .toArray();

    const companies: CompanyOptionItem[] = docs.map((d) => ({
      brandSlug: String(d.brandSlug || ""),
      name: String(d.name || ""),
      logoUrl: String(d.logoUrl || ""),
      gameId: String(d.gameId || gameId),
      score: Number(d.score || 0),
      tier: Number(d.tier || 1),
      tierLabel: String(d.tierLabel || "Mitra Baru"),
      cityCount: Number(d.cityCount || 0),
      aliases: Array.isArray(d.aliases) ? d.aliases.map(String) : [],
    }));

    if (process.env.REDIS_URL && companies.length > 0) {
      redis.set(cacheKey, JSON.stringify(companies), "EX", OPTIONS_TTL_SEC).catch(() => {});
    }

    return NextResponse.json(
      { success: true, gameId, companies },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  } catch (err) {
    console.error("[GET /api/companies/options] Error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memuat daftar perusahaan." },
      { status: 500 }
    );
  }
}
