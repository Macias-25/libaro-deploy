// Prueba del endpoint de subida de imágenes
const fs = require("fs");

async function main() {
  // login
  const login = await fetch("http://localhost:3000/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@libaro.co", password: "libaro2026" }),
  });
  const cookie = login.headers.get("set-cookie").split(";")[0];

  const buf = fs.readFileSync("/home/z/my-project/libaro/public/img/hero.jpg");
  const data = "data:image/jpeg;base64," + buf.toString("base64");
  const res = await fetch("http://localhost:3000/api/admin/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({ mime: "image/jpeg", data }),
  });
  const j = await res.json();
  console.log("upload:", JSON.stringify(j));
  if (j.url) {
    const img = await fetch("http://localhost:3000" + j.url);
    console.log("served:", img.status, img.headers.get("content-type"),
      img.headers.get("content-length"));
    // asignar la imagen al producto 1 y verificar que el listado la refleja
    const put = await fetch("http://localhost:3000/api/admin/products/1", {
      method: "PUT",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({
        name: "Mecedora clásica de madera",
        description: "Recupera su acabado con pintura, tapizado o ambos servicios.",
        modality: "RENOVACION",
        services: "PINTURA,TAPIZADO,PINTURA_Y_TAPIZADO",
        category: "Mecedoras",
        imageUrl: j.url, order: 1, active: true,
      }),
    });
    console.log("put producto:", put.status);
    const list = await (await fetch("http://localhost:3000/api/admin/products", { headers: { Cookie: cookie } })).json();
    const p1 = (list.products || list).find?.((x) => x.id === 1);
    console.log("imageUrl guardada:", p1 ? p1.imageUrl : "(ver manual)");
  }

  // limpiar: dejar el producto 1 sin imagen de prueba
  await fetch("http://localhost:3000/api/admin/products/1", {
    method: "PUT",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({
      name: "Mecedora clásica de madera",
      description: "Recupera su acabado con pintura, tapizado o ambos servicios.",
      modality: "RENOVACION",
      services: "PINTURA,TAPIZADO,PINTURA_Y_TAPIZADO",
      category: "Mecedoras",
      imageUrl: null, order: 1, active: true,
    }),
  });
  console.log("producto 1 restaurado");
}
main().catch((e) => { console.error(e); process.exit(1); });
