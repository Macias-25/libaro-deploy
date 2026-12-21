// Probar límites de tamaño del upload a través del proxy/CDN
const BASE = "https://libaro-muebles-eca9.zai-ai.site";

function getSetCookies(res) {
  const anyRes = res;
  if (typeof anyRes.getSetCookie === "function") {
    return anyRes.getSetCookie().map((c) => c.split(";")[0]);
  }
  return (res.headers.getSetCookie?.() || []).map((c) => c.split(";")[0]);
}

async function main() {
  let res = await fetch(`${BASE}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@libaro.co", password: "libaro2026" }),
  });
  const cookies = getSetCookies(res).filter((c) => c.startsWith("libaro_admin"));

  for (const mb of [1, 3, 6, 7.5]) {
    const size = Math.floor(mb * 1024 * 1024);
    const buf = Buffer.alloc(size, 7);
    const t0 = Date.now();
    try {
      const r = await fetch(`${BASE}/api/admin/upload`, {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: cookies.join("; ") },
        body: JSON.stringify({ data: `data:image/jpeg;base64,${buf.toString("base64")}`, mime: "image/jpeg" }),
      });
      const j = await r.json().catch(() => ({}));
      console.log(`${mb} MB -> status ${r.status} en ${Date.now() - t0}ms | ${j.url || j.error || "?"}`);
    } catch (e) {
      console.log(`${mb} MB -> EXCEPCIÓN: ${e.message} (${Date.now() - t0}ms)`);
    }
  }
}

main().catch((e) => { console.error("ERROR:", e.message); process.exit(1); });
