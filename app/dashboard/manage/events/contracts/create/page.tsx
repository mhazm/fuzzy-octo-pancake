import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import CreateContractForm from "./CreateContractForm";

export const metadata = {
  title: "Buat Special Contract Baru | Manage Contracts",
};

export default async function CreateContractPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "manager") {
    redirect("/dashboard");
  }

  const guildId = process.env.DISCORD_GUILD_ID || "863959415702028318";

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 space-y-6">
      <CreateContractForm
        managerDiscordId={String(session.user.discordId || session.user.id || "")}
        guildId={guildId}
        isNismaraPlus={Boolean((session.user as { nismaraplus?: { status?: boolean } })?.nismaraplus?.status)}
      />
    </div>
  );
}
