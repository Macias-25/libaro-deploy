// Prueba de modalidades múltiples: producto con ambas + categorías por sección
const BASE = process.env.BASE || "http://127.0.0.1:3200";

function gc(res) {
  const a = res;
  return (typeof a.getSetCookie === "function" ? a.getSetCookie() : res.headers.getSetCookie?.() || [])
    .map((c) => c.split(";")[0]);
}

async function main() {
  let res = await fetch(`${BASE}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@libaro.co", password: "libaro2026" }),
  });
  const ck = gc(res).filter((c) => c.startsWith("libaro_admin"));
  const H = { "Content-Type": "application/json", cookie: ck.join("; ") };

  // 1. categorías: deben traer modalities
  res = await fetch(`${BASE}/api/admin/bootstrap`, { headers: H });
  const boot = await res.json();
  console.log("categorías con modalities:");
  boot.categories.forEach((c) => console.log(`  ${c.name}: ${c.modalities}`));

  // 2. PUT producto 5 (Juego de sala) -> ambas modalidades
  const p5 = boot.products.find((p) => p.id === 5);
  res = await fetch(`${BASE}/api/admin/products/5`, {
    method: "PUT", headers: H,
    body: JSON.stringify({ ...p5, modality: "RENOVACION,FABRICADO" }),
  });
  console.log("\nPUT producto 5 ambas modalidades:", res.status, (await res.json()).modality);

  // 3. PUT categoría "Aparadores" -> solo FABRICADO
  const cat = boot.categories.find((c) => c.name === "Aparadores");
  if (cat) {
    res = await fetch(`${BASE}/api/admin/categories`, {
      method: "PUT", headers: H,
      body: JSON.stringify({ id: cat.id, modalities: "FABRICADO" }),
    });
    console.log("PUT categoría Aparadores solo Fabricado:", res.status, (await res.json()).modalities);
  }

  // 4. verificar catálogo público: producto 5 debe aparecer en ambas secciones
  res = await fetch(`${BASE}/`);
  const html = await res.text();
  const m = html.match(/"products":\[.*?\],"categories"/s);
  const prods = m ? JSON.parse(m[0].slice(0, -14) + "]") : [];
  const p5pub = prods.find((p) => p.id === 5);
  console.log("catálogo público producto 5 modality:", p5pub?.modality);

  // 5. restaurar
  res = await fetch(`${BASE}/api/admin/products/5`, {
    method: "PUT", headers: H, body: JSON.stringify({ ...p5, modality: "RENOVACION" }),
  });
  console.log("\nrestaurar producto 5:", res.status, (await res.json()).modality);
  if (cat) {
    res = await fetch(`${BASE}/api/admin/categories`, {
      method: "PUT", headers: H,
      body: JSON.stringify({ id: cat.id, modalities: "RENOVACION,FABRICADO" }),
    });
    console.log("restaurar categoría:", res.status);
  }
}

main().catch((e) => { console.error("ERROR:", e); process.exit(1); });
