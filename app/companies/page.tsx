import type { Metadata } from "next";
import { Building2 } from "lucide-react";
import { getCompanyDirectoryCached } from "@/lib/companyReputationServer";
import CompaniesDirectoryClient from "./CompaniesDirectoryClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mitra Perusahaan | Nismara Transport",
  description:
    "Daftar reputasi perusahaan mitra resmi Euro Truck Simulator 2 dan American Truck Simulator yang dilayani armada Nismara Transport.",
  openGraph: {
    title: "Mitra Perusahaan | Nismara Transport",
    description:
      "Pantau reputasi kemitraan Nismara Transport di seluruh perusahaan ETS2 dan ATS serta bonus pengiriman hingga +20% NC dan XP.",
  },
};

export default async function CompaniesDirectoryPage() {
  const initialData = await getCompanyDirectoryCached({
    game: "all",
    tier: 0,
    sort: "score_desc",
    page: 1,
    limit: 24,
  });

  return (
    <main className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Hero Header */}
      <div className="mb-10 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/25 text-primary text-xs font-bold mb-4">
          <Building2 className="w-3.5 h-3.5" />
          Direktori Mitra Resmi
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-foreground">
          Reputasi Mitra Perusahaan
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-3 leading-relaxed">
          Setiap pengiriman kargo yang tiba dengan aman membangun kepercayaan perusahaan mitra ETS2 dan ATS kepada Nismara Transport. Semakin tinggi reputasi mitra, semakin besar bonus NC dan XP untuk seluruh pengemudi.
        </p>
      </div>

      <CompaniesDirectoryClient
        initialOverview={initialData.overview}
        initialCompanies={initialData.companies}
        initialPagination={initialData.pagination}
      />
    </main>
  );
}
