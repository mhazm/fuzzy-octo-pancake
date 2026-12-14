import { getWebConfig } from "@/lib/webConfig";

const DISCORD_BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;
const GUILD_ID = process.env.DISCORD_GUILD_ID || process.env.GUILD_ID || "863959415702028318";

/**
 * Membuat text channel baru di Discord di bawah kategori tertentu
 */
export async function createDiscordTicketChannel({
  guildId = GUILD_ID,
  categoryId,
  channelName,
  userDiscordId,
  managerRoleId,
}: {
  guildId?: string;
  categoryId: string;
  channelName: string;
  userDiscordId: string;
  managerRoleId?: string;
}): Promise<{ id: string } | null> {
  if (!DISCORD_BOT_TOKEN) {
    console.error("DISCORD_BOT_TOKEN is missing in environment variables");
    return null;
  }

  const resolvedManagerRoleId =
    managerRoleId || (await getWebConfig()).discordRoles.managerRoleId;

  try {
    const res = await fetch(`https://discord.com/api/v10/guilds/${guildId}/channels`, {
      method: "POST",
      headers: {
        Authorization: `Bot ${DISCORD_BOT_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: channelName.substring(0, 100),
        type: 0, // GUILD_TEXT
        parent_id: categoryId,
        permission_overwrites: [
          {
            id: guildId, // @everyone role
            type: 0,
            deny: "1024", // VIEW_CHANNEL
          },
          {
            id: userDiscordId,
            type: 1, // member
            allow: "68608", // VIEW_CHANNEL + SEND_MESSAGES + READ_MESSAGE_HISTORY
          },
          ...(resolvedManagerRoleId
            ? [
                {
                  id: resolvedManagerRoleId,
                  type: 0, // role
                  allow: "68608",
                },
              ]
            : []),
        ],
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error("Failed to create Discord ticket channel:", err);
      return null;
    }

    return await res.json();
  } catch (error) {
    console.error("Error creating Discord ticket channel:", error);
    return null;
  }
}

/**
 * Mengirim pesan / embed ke channel Discord
 */
export async function sendDiscordMessage(channelId: string, content: string, embeds?: any[]) {
  if (!DISCORD_BOT_TOKEN || !channelId) return false;
  try {
    const res = await fetch(`https://discord.com/api/v10/channels/${channelId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bot ${DISCORD_BOT_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        content,
        embeds: embeds || [],
      }),
    });
    return res.ok;
  } catch (error) {
    console.error("Error sending Discord message:", error);
    return false;
  }
}

/**
 * Mengirim pesan DM ke pengguna Discord
 */
export async function sendDiscordDM(discordId: string, content: string, embeds?: any[]) {
  if (!DISCORD_BOT_TOKEN || !discordId) return false;
  try {
    const dmRes = await fetch("https://discord.com/api/v10/users/@me/channels", {
      method: "POST",
      headers: {
        Authorization: `Bot ${DISCORD_BOT_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ recipient_id: discordId }),
    });

    if (!dmRes.ok) {
      console.error("Failed to open Discord DM channel:", await dmRes.text());
      return false;
    }

    const dmChannel = await dmRes.json();
    return await sendDiscordMessage(dmChannel.id, content, embeds);
  } catch (error) {
    console.error("Error sending Discord DM:", error);
    return false;
  }
}

/**
 * Menghapus channel Discord
 */
export async function deleteDiscordChannel(channelId: string) {
  if (!DISCORD_BOT_TOKEN || !channelId) return false;
  try {
    const res = await fetch(`https://discord.com/api/v10/channels/${channelId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bot ${DISCORD_BOT_TOKEN}`,
      },
    });
    return res.ok;
  } catch (error) {
    console.error("Error deleting Discord channel:", error);
    return false;
  }
}

/**
 * Memberikan role Discord ke member di server Nismara Transport
 */
export async function addDiscordMemberRole(
  discordId: string,
  roleId: string,
  guildId: string = GUILD_ID,
): Promise<{ ok: boolean; error?: string }> {
  if (!DISCORD_BOT_TOKEN) {
    console.error("[addDiscordMemberRole] DISCORD_BOT_TOKEN is missing");
    return {
      ok: false,
      error: "Layanan sinkronisasi Discord sedang tidak tersedia. Silakan hubungi pengurus.",
    };
  }
  if (!discordId || !roleId) {
    return {
      ok: false,
      error: "Data akun atau role Discord tidak lengkap.",
    };
  }

  try {
    const res = await fetch(
      `https://discord.com/api/v10/guilds/${encodeURIComponent(guildId)}/members/${encodeURIComponent(discordId)}/roles/${encodeURIComponent(roleId)}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bot ${DISCORD_BOT_TOKEN}`,
          "X-Audit-Log-Reason": "Self-enrollment Beta Tester Nismara Companion via Website",
        },
      },
    );

    if (res.status === 204 || res.ok) {
      return { ok: true };
    }

    const errBody = await res.text().catch(() => "");
    console.error(`[addDiscordMemberRole] Discord returned ${res.status}:`, errBody);

    if (res.status === 404) {
      return {
        ok: false,
        error:
          "Akun Discord Anda tidak ditemukan di server Nismara Transport. Pastikan Anda sudah bergabung di server Discord kami terlebih dahulu.",
      };
    }

    if (res.status === 403) {
      return {
        ok: false,
        error:
          "Bot belum memiliki izin untuk memberikan role ini di Discord. Silakan laporkan ke pengurus.",
      };
    }

    return {
      ok: false,
      error: "Gagal memberikan role Beta Tester di Discord. Silakan coba beberapa saat lagi.",
    };
  } catch (error) {
    console.error("[addDiscordMemberRole] Network error:", error);
    return {
      ok: false,
      error: "Koneksi ke server Discord terganggu. Silakan coba lagi sebentar lagi.",
    };
  }
}
