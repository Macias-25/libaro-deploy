import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const SECRET = process.env.ADMIN_SECRET || "libaro-secret-change-me";
export const COOKIE_NAME = "libaro_admin";

function sign(payload: string) {
  const mac = createHmac("sha256", SECRET).update(payload).digest("hex");
  return `${Buffer.from(payload).toString("base64url")}.${mac}`;
}

function verify(token: string): string | null {
  const [b64, mac] = token.split(".");
  if (!b64 || !mac) return null;
  const payload = Buffer.from(b64, "base64url").toString();
  const expected = createHmac("sha256", SECRET).update(payload).digest("hex");
  try {
    if (!timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return null;
  } catch {
    return null;
  }
  const obj = JSON.parse(payload) as { email: string; exp: number };
  if (Date.now() > obj.exp) return null;
  return obj.email;
}

export function createToken(email: string) {
  return sign(JSON.stringify({ email, exp: Date.now() + 7 * 24 * 3600 * 1000 }));
}

export async function getAdminEmail() {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verify(token);
}
