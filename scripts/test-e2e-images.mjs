// Prueba end-to-end del flujo de imágenes contra el sitio publicado
const BASE = "https://libaro-muebles-eca9.zai-ai.site";

function getSetCookies(res) {
  const anyRes = res;
  if (typeof anyRes.getSetCookie === "function") {
    return anyRes.getSetCookie().map((c) => c.split(";")[0]);
  }
  const raw = res.headers.getSetCookie?.() || [];
  return raw.map((c) => c.split(";")[0]);
}

async function main() {
  // 1. login
  let res = await fetch(`${BASE}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@libaro.co", password: "libaro2026" }),
  });
  console.log("login:", res.status);
  const cookies = getSetCookies(res).filter((c) => c.startsWith("libaro_admin"));
  console.log("cookies:", cookies.length);

  // 2. estado actual de productos en la nube
  res = await fetch(`${BASE}/api/admin/products`, { headers: { cookie: cookies.join("; ") } });
  const products = await res.json();
  console.log("\nproductos en la nube:");
  products.forEach((p) => console.log(` ${p.id} | ${p.name.slice(0, 30).padEnd(30)} | img=${p.imageUrl}`));

  // 3. subir imagen de prueba (PNG 200x200 generado en memoria, bytes originales)
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAMgAAADICAYAAACtKL6+AAAAKUlEQVR4nO3BAQ0AAADCoPdMbQ8HFAAAAAAAAAAAAAAAAAAAAAAAAAAA4FskTgEAAAE//+3kAAAA" +
    "AAAASUVORK5CYII=",
    "base64"
  );
  res = await fetch(`${BASE}/api/admin/upload`, {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: cookies.join("; ") },
    body: JSON.stringify({ data: `data:image/png;base64,${png.toString("base64")}`, mime: "image/png" }),
  });
  const up = await res.json();
  console.log("\nupload:", res.status, JSON.stringify(up));
  if (!up.url) { console.log("FALLO el upload, abortando"); return; }

  // 4. PUT producto 2 con la nueva imagen
  const p2 = products.find((p) => p.id === 2);
  res = await fetch(`${BASE}/api/admin/products/2`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", cookie: cookies.join("; ") },
    body: JSON.stringify({ ...p2, imageUrl: up.url }),
  });
  const saved = await res.json();
  console.log("PUT producto 2:", res.status, "imageUrl=", saved.imageUrl);

  // 5. verificar persistencia (re-GET)
  res = await fetch(`${BASE}/api/admin/products`, { headers: { cookie: cookies.join("; ") } });
  const again = await res.json();
  console.log("re-GET producto 2 imageUrl:", again.find((p) => p.id === 2).imageUrl);

  // 6. verificar que la imagen se sirve byte a byte (calidad original)
  res = await fetch(`${BASE}${up.url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  console.log("media GET:", res.status, "content-type:", res.headers.get("content-type"),
    "bytes:", buf.length, "originales:", png.length, "idénticos:", buf.equals(png));

  // 7. verificar que el catálogo (HTML público) muestra la imagen
  res = await fetch(`${BASE}/`);
  const html = await res.text();
  console.log("homepage status:", res.status, "incluye img nueva:", html.includes(up.url));
}

main().catch((e) => { console.error("ERROR:", e.message); process.exit(1); });
