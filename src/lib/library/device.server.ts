import { createHash, randomUUID } from "node:crypto";
import { getCookie, getRequest, setCookie } from "@tanstack/react-start/server";
import type { Sql } from "@/lib/db";

/** Chỉ chạy trên server (đuôi .server) — đọc cookie thiết bị và IP của request. */
const DEVICE_COOKIE = "wed_device";
const TEN_YEARS = 60 * 60 * 24 * 365 * 10;
const ID_PATTERN = /^[a-zA-Z0-9-]{16,64}$/;

function salt(): string {
  return process.env.BETTER_AUTH_SECRET || process.env.PASSWORD_VAULT_KEY || "wed-device-salt";
}

function hash(kind: string, value: string): string {
  return createHash("sha256").update(`${kind}|${salt()}|${value}`).digest("hex");
}

/** IPv6: điện thoại đổi địa chỉ liên tục trong cùng /64, nên chỉ lấy 4 nhóm đầu. */
function normalizeIp(raw: string): string {
  const ip = raw.trim().toLowerCase().replace(/^::ffff:/, "");
  if (!ip.includes(":")) return ip;
  const [head] = ip.split("::");
  const groups = head.split(":").filter(Boolean);
  while (groups.length < 4 && ip.includes("::")) groups.push("0");
  return groups.slice(0, 4).join(":");
}

export function requestIp(): string {
  const headers = getRequest().headers;
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0] ?? "";
  const raw = forwarded || headers.get("x-real-ip") || "";
  return raw ? normalizeIp(raw) : "";
}

/** Gắn cookie thiết bị (10 năm). Nếu trình duyệt đã gửi sẵn id cũ trong localStorage thì dùng lại để không mất dấu. */
export function ensureDeviceId(clientId?: string): string {
  const fromCookie = getCookie(DEVICE_COOKIE) ?? "";
  const fromClient = clientId && ID_PATTERN.test(clientId) ? clientId : "";
  const id = ID_PATTERN.test(fromCookie) ? fromCookie : fromClient || randomUUID();
  if (id !== fromCookie) {
    setCookie(DEVICE_COOKIE, id, {
      maxAge: TEN_YEARS,
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
  }
  return id;
}

/** Mọi id thiết bị mà request này mang theo (cookie + localStorage) dưới dạng băm. */
export function deviceHashes(clientId?: string): string[] {
  const ids = new Set<string>();
  const fromCookie = getCookie(DEVICE_COOKIE) ?? "";
  if (ID_PATTERN.test(fromCookie)) ids.add(fromCookie);
  if (clientId && ID_PATTERN.test(clientId)) ids.add(clientId);
  return [...ids].map((id) => hash("device", id));
}

export function ipHash(): string {
  const ip = requestIp();
  return ip ? hash("ip", ip) : "";
}

/** Có bị chặn tạo tài khoản không (theo thiết bị hoặc mạng)? */
export async function isSignupBanned(sql: Sql, clientId?: string): Promise<boolean> {
  for (const device of deviceHashes(clientId)) {
    const rows = await sql`select 1 from device_bans where kind = 'device' and value_hash = ${device}`;
    if (rows.length > 0) return true;
  }
  const ip = ipHash();
  if (ip) {
    const rows = await sql`select 1 from device_bans where kind = 'ip' and value_hash = ${ip}`;
    if (rows.length > 0) return true;
  }
  return false;
}

/** Ghi nhớ tài khoản này đang dùng thiết bị + mạng nào. */
export async function recordDevice(sql: Sql, userId: string, clientId?: string): Promise<void> {
  const ip = ipHash();
  for (const device of deviceHashes(clientId)) {
    await sql`
      insert into account_devices (user_id, device_hash, ip_hash) values (${userId}, ${device}, ${ip})
      on conflict (user_id, device_hash, ip_hash) do update set last_seen = now()
    `;
  }
}
