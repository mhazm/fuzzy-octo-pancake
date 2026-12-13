/**
 * Trucky Vehicle ID dipakai sebagai segmen URL (/dashboard/garage/fleet/[id]),
 * jadi hanya angka 0-9 yang diizinkan. Simbol seperti # atau ! akan merusak link.
 */
export const FLEET_ID_PATTERN = /^\d+$/;

export const FLEET_ID_ERROR_MESSAGE =
  "ID Truk hanya boleh berisi angka 0-9, tanpa simbol seperti # atau !";

export function normalizeFleetId(raw: unknown): string | null {
  const value = String(raw ?? "").trim();
  if (!value || !FLEET_ID_PATTERN.test(value)) return null;
  return value;
}

export function isValidFleetId(raw: unknown): boolean {
  return normalizeFleetId(raw) !== null;
}
