import { NextRequest, NextResponse } from "next/server";
import { getCompanyDirectoryCached } from "@/lib/companyReputationServer";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const data = await getCompanyDirectoryCached({
      game: sp.get("game") || "all",
      tier: Number(sp.get("tier") || 0),
      search: sp.get("search") || "",
      sort: sp.get("sort") || "score_desc",
      page: Number(sp.get("page") || 1),
      limit: Number(sp.get("limit") || 24),
    });

    return NextResponse.json(
      {
        success: true,
        ...data,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
        },
      }
    );
  } catch (err) {
    console.error("[GET /api/companies] Error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memuat daftar perusahaan mitra." },
      { status: 500 }
    );
  }
}
