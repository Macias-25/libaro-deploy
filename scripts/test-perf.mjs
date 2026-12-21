// Prueba de rendimiento y flujo contra un servidor local standalone
const BASE = process.env.BASE || "http://127.0.0.1:3200";

function gc(res) {
  const a = res;
  return (typeof a.getSetCookie === "function" ? a.getSetCookie() : res.headers.getSetCookie?.() || [])
    .map((c) => c.split(";")[0]);
}

// foto "real" de prueba: JPEG de ~4MB con datos aleatorios comprimibles
function makeJpeg(sizeMB) {
  const w = 2000, h = Math.ceil((sizeMB * 1024 * 1024) / (w * 3));
  // usar sharp para crear un JPEG válido grande
  return null; // se genera con sharp en main()
}

async function main() {
  const sharp = (await import("sharp")).default;
  // generar una foto grande válida con ruido (como una foto real de celular, ~4MB)
  const w = 3000, h = 3000;
  const noise = Buffer.alloc(w * h * 3);
  for (let i = 0; i < noise.length; i++) noise[i] = (i * 7919) % 256;
  const big = await sharp(noise, { raw: { width: w, height: h, channels: 3 } })
    .jpeg({ quality: 92 }).toBuffer();
  console.log(`foto de prueba: ${(big.length / 1048576).toFixed(2)} MB`);

  let t0 = Date.now();
  let res = await fetch(`${BASE}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@libaro.co", password: "libaro2026" }),
  });
  const cookies = gc(res).filter((c) => c.startsWith("libaro_admin"));
  console.log(`login: ${res.status} (${Date.now() - t0}ms)`);

  // bootstrap (antes 6 peticiones)
  t0 = Date.now();
  res = await fetch(`${BASE}/api/admin/bootstrap`, { headers: { cookie: cookies.join("; ") } });
  const boot = await res.json();
  console.log(`bootstrap: ${res.status} (${Date.now() - t0}ms) — products:${boot.products.length} settings:${Object.keys(boot.settings).length}`);

  // upload multipart
  t0 = Date.now();
  const fd = new FormData();
  fd.append("file", new Blob([big], { type: "image/jpeg" }), "foto.jpg");
  res = await fetch(`${BASE}/api/admin/upload`, {
    method: "POST",
    headers: { cookie: cookies.join("; ") },
    body: fd,
  });
  const up = await res.json();
  console.log(`upload multipart ${(big.length / 1048576).toFixed(1)}MB: ${res.status} (${Date.now() - t0}ms) → ${up.url}`);

  // miniatura (se genera en segundo plano; esperar un momento y reintentar)
  await new Promise((r) => setTimeout(r, 1500));
  t0 = Date.now();
  res = await fetch(`${BASE}${up.thumbUrl}`);
  const thumbBuf = Buffer.from(await res.arrayBuffer());
  console.log(`miniatura: ${res.status} type=${res.headers.get("content-type")} ${(thumbBuf.length / 1024).toFixed(0)}KB (${Date.now() - t0}ms)`);

  // original byte a byte
  res = await fetch(`${BASE}${up.url}`);
  const orig = Buffer.from(await res.arrayBuffer());
  console.log(`original: ${res.status} ${(orig.length / 1048576).toFixed(2)}MB idéntico: ${orig.equals(big)}`);

  // PUT producto
  const p2 = boot.products.find((p) => p.id === 2);
  t0 = Date.now();
  res = await fetch(`${BASE}/api/admin/products/2`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", cookie: cookies.join("; ") },
    body: JSON.stringify({ ...p2, imageUrl: up.url }),
  });
  console.log(`PUT producto: ${res.status} (${Date.now() - t0}ms) imageUrl=${(await res.json()).imageUrl}`);

  // PUT settings
  t0 = Date.now();
  res = await fetch(`${BASE}/api/admin/settings`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", cookie: cookies.join("; ") },
    body: JSON.stringify({ footerNote: "test-perf" }),
  });
  console.log(`PUT settings: ${res.status} (${Date.now() - t0}ms)`);
}

main().catch((e) => { console.error("ERROR:", e); process.exit(1); });
