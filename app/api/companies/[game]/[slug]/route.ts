import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import {
  getCompanyDetailPublicCached,
  getCompanyDriverContributionCached,
} from "@/lib/companyReputationServer";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ game: string; slug: string }> }
) {
  try {
    const { game, slug } = await context.params;
    const gNorm = String(game || "").toLowerCase();
    const gameId = gNorm === "ats" || gNorm === "2" ? "2" : "1";
    const brandSlug = String(slug || "").trim().toLowerCase();

    const [detail, session] = await Promise.all([
      getCompanyDetailPublicCached(gameId, brandSlug),
      getServerSession(authOptions).catch(() => null),
    ]);

    if (!detail) {
      return NextResponse.json(
        { success: false, error: "Perusahaan mitra tidak ditemukan." },
        { status: 404 }
      );
    }

    const discordId = session?.user?.discordId ? String(session.user.discordId) : "";
    const myContribution = discordId
      ? await getCompanyDriverContributionCached(gameId, brandSlug, discordId)
      : null;

    return NextResponse.json(
      {
        success: true,
        ...detail,
        myContribution,
      },
      {
        headers: discordId
          ? { "Cache-Control": "private, max-age=15" }
          : { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" },
      }
    );
  } catch (err) {
    console.error("[GET /api/companies/[game]/[slug]] Error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memuat detail perusahaan mitra." },
      { status: 500 }
    );
  }
}
