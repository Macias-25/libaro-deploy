"use client";

import { useCallback, useEffect, useState } from "react";

type Product = {
  id: number; name: string; description: string; modality: string;
  services: string; category: string; imageUrl: string | null; order: number; active: boolean;
};
type Category = { id: number; name: string; order: number; active: boolean; modalities: string };
type Color = { id: number; name: string; family: string; tone: string; hex: string; order: number; active: boolean };
type Faq = { id: number; question: string; answer: string; order: number; active: boolean };
type Page = { slug: string; title: string; body: string; updatedAt: string };
type BeforeAfter = { id: number; name: string; beforeImageUrl: string; afterImageUrl: string; order: number; active: boolean };

const TABS = [
  ["productos", "Productos"],
  ["antesdespues", "Antes y después"],
  ["imagenes", "Imágenes del sitio"],
  ["info", "Información del sitio"],
  ["colores", "Colores de pintura"],
  ["categorias", "Categorías"],
  ["faq", "Preguntas frecuentes"],
  ["legal", "Páginas legales"],
  ["clave", "Cambiar clave"],
] as const;

const SERVICES = [
  ["PINTURA", "Pintura"],
  ["TAPIZADO", "Tapizado"],
  ["PINTURA_Y_TAPIZADO", "Pintura y tapizado"],
];

const MODALITIES = [
  ["RENOVACION", "Renovación"],
  ["FABRICADO", "Fabricado desde cero"],
] as const;

function modalityList(v: string | null | undefined): string[] {
  return String(v || "").split(",").map((x) => x.trim()).filter(Boolean);
}

function modalityLabel(v: string | null | undefined): string {
  const mods = modalityList(v);
  return mods.map((m) => MODALITIES.find((x) => x[0] === m)?.[1] || m).join(" · ") || "Renovación";
}

const SETTING_FIELDS: [string, string, boolean][] = [
  ["brand", "Marca", false],
  ["brandSub", "Subtítulo de marca", false],
  ["heroKickerLeft", "Hero · texto izquierda", false],
  ["heroKickerRight", "Hero · texto derecha", false],
  ["heroTitle", "Hero · título", false],
  ["heroSubtitle", "Hero · subtítulo", false],
  ["heroBtn1", "Hero · botón 1", false],
  ["heroBtn2", "Hero · botón 2", false],
  ["coverageHeading", "Banner de cobertura · título", false],
  ["coverageText", "Banner de cobertura · texto", true],
  ["waNumber", "WhatsApp (solo dígitos, p. ej. 573008427337)", false],
  ["whatsappDisplay", "WhatsApp (texto visible)", false],
  ["email", "Correo", false],
  ["horario", "Horario", true],
  ["catalogTitle", "Catálogo · etiqueta", false],
  ["catalogHeading", "Catálogo · encabezado", false],
  ["beforeAfterTitle", "Antes y después · etiqueta", false],
  ["beforeAfterHeading", "Antes y después · encabezado", false],
  ["beforeAfterText", "Antes y después · texto", true],
  ["customizerTitle", "Personaliza · etiqueta", false],
  ["customizerHeading", "Personaliza · encabezado", false],
  ["processTitle", "Proceso · etiqueta", false],
  ["processHeading", "Proceso · encabezado", false],
  ["domTitle", "Domicilio · etiqueta", false],
  ["domHeading", "Domicilio · encabezado", false],
  ["domText", "Domicilio · texto descriptivo", true],
  ["contactTitle", "Contacto · etiqueta", false],
  ["contactHeading", "Contacto · encabezado", false],
  ["telaNota", "Nota de tapizado", true],
  ["lastUpdate", "Última actualización (legal)", false],
  ["footerNote", "Nota del pie de página", true],
  ["footerCopyright", "Copyright del pie", false],
];

const EMPTY_PRODUCT: Partial<Product> = {
  name: "", description: "", modality: "RENOVACION", services: "PINTURA,TAPIZADO,PINTURA_Y_TAPIZADO",
  category: "", imageUrl: null, order: 99, active: true,
};

async function api<T>(url: string, opts?: RequestInit): Promise<T> {
  const isForm = typeof FormData !== "undefined" && opts?.body instanceof FormData;
  const res = await fetch(url, {
    ...opts,
    headers: isForm ? undefined : { "Content-Type": "application/json" },
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error || "Error de servidor");
  return j as T;
}

async function uploadImage(file: File): Promise<{ url: string; thumbUrl: string }> {
  // multipart binario: sube más rápido que base64 (sin inflar el cuerpo un 33%)
  const fd = new FormData();
  fd.append("file", file);
  const r = await api<{ url: string; thumbUrl?: string }>("/api/admin/upload", {
    method: "POST",
    body: fd,
  });
  return { url: r.url, thumbUrl: r.thumbUrl || r.url };
}

// miniatura para vistas previas del panel (el archivo original nunca se modifica)
function thumbSrc(url: string | null | undefined): string {
  if (!url) return "";
  return url.startsWith("/api/media/") ? `${url}?t=1` : url;
}

export default function Admin() {
  const [logged, setLogged] = useState<boolean | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [tab, setTab] = useState<string>("productos");
  const [toast, setToast] = useState("");

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [colors, setColors] = useState<Color[]>([]);
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [pages, setPages] = useState<Page[]>([]);
  const [beforeAfters, setBeforeAfters] = useState<BeforeAfter[]>([]);
  const [editingBA, setEditingBA] = useState<Partial<BeforeAfter> | null>(null);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const [curPage, setCurPage] = useState("privacidad");
  const [busy, setBusy] = useState(false);

  const notify = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2600); };

  const loadAll = useCallback(async () => {
    try {
      // una sola petición en lugar de seis (carga del panel mucho más rápida)
      const all = await api<{
        products: Product[]; categories: Category[]; colors: Color[];
        faqs: Faq[]; pages: Page[]; beforeAfters: BeforeAfter[]; settings: Record<string, string>;
      }>("/api/admin/bootstrap");
      setProducts(all.products); setCategories(all.categories); setColors(all.colors);
      setFaqs(all.faqs); setPages(all.pages); setBeforeAfters(all.beforeAfters || []); setSettings(all.settings);
    } catch {
      setLogged(false);
    }
  }, []);

  useEffect(() => {
    api<{ email: string }>("/api/admin/session")
      .then((r) => { setLogged(true); setEmail(r.email); loadAll(); })
      .catch(() => setLogged(false));
  }, [loadAll]);

  async function doLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginErr("");
    try {
      await api("/api/admin/login", { method: "POST", body: JSON.stringify({ email, password }) });
      setLogged(true);
      loadAll();
    } catch (err) {
      setLoginErr((err as Error).message);
    }
  }

  async function doLogout() {
    await api("/api/admin/login", { method: "DELETE" });
    setLogged(false);
  }

  async function saveProduct() {
    if (!editing?.name || !editing?.category) { notify("Completa nombre y categoría"); return; }
    if (!modalityList(editing.modality).length) { notify("Elige al menos una modalidad"); return; }
    setBusy(true);
    try {
      const data = { ...editing, modality: modalityList(editing.modality).join(",") };
      const saved = editing.id
        ? await api<Product>(`/api/admin/products/${editing.id}`, { method: "PUT", body: JSON.stringify(data) })
        : await api<Product>("/api/admin/products", { method: "POST", body: JSON.stringify(data) });
      notify("Producto guardado");
      // actualización local instantánea (sin recargar todo el panel)
      setProducts((prev) => {
        const next = prev.filter((x) => x.id !== saved.id);
        return [...next, saved].sort((a, b) => a.order - b.order || a.id - b.id);
      });
      setEditing(null);
    } catch (err) { notify((err as Error).message); }
    setBusy(false);
  }

  async function delProduct(p: Product) {
    if (!confirm(`¿Eliminar "${p.name}"?`)) return;
    try { await api(`/api/admin/products/${p.id}`, { method: "DELETE" }); notify("Producto eliminado"); setProducts((prev) => prev.filter((x) => x.id !== p.id)); }
    catch (err) { notify((err as Error).message); }
  }

  async function pickImage(p: Partial<Product>, file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try {
      const { url } = await uploadImage(file);
      if (p.id) {
        const saved = await api<Product>(`/api/admin/products/${p.id}`, { method: "PUT", body: JSON.stringify({ ...p, imageUrl: url }) });
        notify("Imagen actualizada");
        setProducts((prev) => prev.map((x) => (x.id === saved.id ? saved : x)));
        // sincronizar el modal: si no se hace, al pulsar "Guardar" se restablece
        // la imageUrl antigua y se pierde la imagen recién subida
        setEditing((e) => (e && e.id === p.id ? { ...e, imageUrl: url } : e));
      } else {
        setEditing({ ...p, imageUrl: url });
        notify("Imagen cargada");
      }
    } catch (err) { notify((err as Error).message); }
    setBusy(false);
  }

  async function saveSettings() {
    setBusy(true);
    try { await api("/api/admin/settings", { method: "PUT", body: JSON.stringify(settings) }); notify("Información guardada"); }
    catch (err) { notify((err as Error).message); }
    setBusy(false);
  }

  async function saveHeroImage(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try {
      const { url } = await uploadImage(file);
      await api("/api/admin/settings", { method: "PUT", body: JSON.stringify({ heroImage: url }) });
      setSettings((s) => ({ ...s, heroImage: url }));
      notify("Imagen de portada actualizada");
    } catch (err) { notify((err as Error).message); }
    setBusy(false);
  }

  async function saveLogoImage(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try {
      const { url } = await uploadImage(file);
      await api("/api/admin/settings", { method: "PUT", body: JSON.stringify({ logoUrl: url }) });
      setSettings((s) => ({ ...s, logoUrl: url }));
      notify("Logo actualizado");
    } catch (err) { notify((err as Error).message); }
    setBusy(false);
  }

  async function savePage() {
    const pg = pages.find((p) => p.slug === curPage);
    if (!pg) return;
    setBusy(true);
    try {
      await api("/api/admin/pages", { method: "PUT", body: JSON.stringify({ slug: pg.slug, title: pg.title, body: pg.body }) });
      notify("Página guardada");
    } catch (err) { notify((err as Error).message); }
    setBusy(false);
  }

  async function saveColor(c: Color) {
    try {
      const saved = await api<Color>("/api/admin/colors", { method: "PUT", body: JSON.stringify(c) });
      notify("Color guardado");
      setColors((prev) => prev.map((x) => (x.id === saved.id ? saved : x)));
    }
    catch (err) { notify((err as Error).message); }
  }

  async function addColor() {
    const name = prompt("Nombre del color:");
    if (!name) return;
    try { await api("/api/admin/colors", { method: "POST", body: JSON.stringify({ name, hex: "#cccccc" }) }); loadAll(); notify("Color añadido"); }
    catch (err) { notify((err as Error).message); }
  }

  async function addCategory() {
    const name = prompt("Nombre de la categoría:");
    if (!name) return;
    try { await api("/api/admin/categories", { method: "POST", body: JSON.stringify({ name }) }); loadAll(); notify("Categoría añadida"); }
    catch (err) { notify((err as Error).message); }
  }

  async function delCategory(c: Category) {
    if (!confirm(`¿Eliminar la categoría "${c.name}"?`)) return;
    try { await api("/api/admin/categories", { method: "DELETE", body: JSON.stringify({ id: c.id }) }); loadAll(); notify("Categoría eliminada"); }
    catch (err) { notify((err as Error).message); }
  }

  async function setCatMods(c: Category, mods: string[]) {
    try {
      const saved = await api<Category>("/api/admin/categories", { method: "PUT", body: JSON.stringify({ id: c.id, modalities: mods.join(",") }) });
      setCategories((prev) => prev.map((x) => (x.id === saved.id ? saved : x)));
      notify("Sección de la categoría actualizada");
    } catch (err) { notify((err as Error).message); }
  }

  async function addFaq() {
    const q = prompt("Pregunta:");
    if (!q) return;
    try { await api("/api/admin/faq", { method: "POST", body: JSON.stringify({ question: q, answer: "..." }) }); loadAll(); notify("Pregunta añadida"); }
    catch (err) { notify((err as Error).message); }
  }

  async function saveFaq(f: Faq) {
    try { await api("/api/admin/faq", { method: "PUT", body: JSON.stringify(f) }); notify("Guardada"); loadAll(); }
    catch (err) { notify((err as Error).message); }
  }

  async function delFaq(f: Faq) {
    if (!confirm("¿Eliminar esta pregunta?")) return;
    try { await api("/api/admin/faq", { method: "DELETE", body: JSON.stringify({ id: f.id }) }); loadAll(); notify("Eliminada"); }
    catch (err) { notify((err as Error).message); }
  }

  const EMPTY_BA: Partial<BeforeAfter> = { name: "", beforeImageUrl: "", afterImageUrl: "", order: 99, active: true };

  async function pickBAImage(field: "beforeImageUrl" | "afterImageUrl", file: File | undefined) {
    if (!file || !editingBA) return;
    setBusy(true);
    try {
      const { url } = await uploadImage(file);
      setEditingBA((prev) => ({ ...(prev || {}), [field]: url }));
      notify(field === "beforeImageUrl" ? "Foto 'Antes' cargada" : "Foto 'Después' cargada");
    } catch (err) { notify((err as Error).message); }
    setBusy(false);
  }

  async function saveBeforeAfter() {
    if (!editingBA?.name || !editingBA?.beforeImageUrl || !editingBA?.afterImageUrl) {
      notify("Completa nombre y las dos fotos (antes y después)");
      return;
    }
    setBusy(true);
    try {
      const saved = editingBA.id
        ? await api<BeforeAfter>(`/api/admin/before-after/${editingBA.id}`, { method: "PUT", body: JSON.stringify(editingBA) })
        : await api<BeforeAfter>("/api/admin/before-after", { method: "POST", body: JSON.stringify(editingBA) });
      notify("Antes y después guardado");
      setBeforeAfters((prev) => {
        const next = prev.filter((x) => x.id !== saved.id);
        return [...next, saved].sort((a, b) => a.order - b.order || a.id - b.id);
      });
      setEditingBA(null);
    } catch (err) { notify((err as Error).message); }
    setBusy(false);
  }

  async function delBeforeAfter(b: BeforeAfter) {
    if (!confirm(`¿Eliminar "${b.name}"?`)) return;
    try {
      await api(`/api/admin/before-after/${b.id}`, { method: "DELETE" });
      notify("Eliminado");
      setBeforeAfters((prev) => prev.filter((x) => x.id !== b.id));
    } catch (err) { notify((err as Error).message); }
  }

  async function changePw(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    try {
      await api("/api/admin/password", {
        method: "POST",
        body: JSON.stringify({ current: fd.get("current"), next: fd.get("next") }),
      });
      notify("Clave actualizada");
      e.currentTarget.reset();
    } catch (err) { notify((err as Error).message); }
  }

  if (logged === null) {
    return <div className="login-wrap"><p>Cargando…</p></div>;
  }

  if (!logged) {
    return (
      <div className="login-wrap">
        <form className="login-card" onSubmit={doLogin}>
          <h1>LÍBARO</h1>
          <p className="sub">Panel de administración · Muebles &amp; Tapicería</p>
          <div className="field">
            <label>Correo</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@libaro.co" />
          </div>
          <div className="field">
            <label>Contraseña</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          {loginErr && <p className="err" style={{ color: "#a33a2a", fontSize: 14, marginBottom: 10 }}>{loginErr}</p>}
          <button className="btn btn-green" style={{ width: "100%" }} type="submit">Entrar</button>
          <p className="admin-note">Entrar para realizar las configuraciones necesarias </p>
        </form>
      </div>
    );
  }

  const curPageObj = pages.find((p) => p.slug === curPage);
  const servicesList = editing?.services ? editing.services.split(",").map((x) => x.trim()) : [];

  return (
    <div className="admin-body">
      <div className="admin-top">
        <a className="nav-logo" href="/admin">
          <span className="mark">L</span>
          <span>
            <span className="word">LÍBARO</span>
            <span className="sub">Panel de administración</span>
          </span>
        </a>
        <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
          <a href="/" style={{ color: "var(--crema)", fontSize: 14 }} target="_blank">Ver sitio ↗</a>
          <button className="mini-btn" style={{ color: "var(--crema)", borderColor: "rgba(242,232,213,0.4)" }} onClick={doLogout}>
            Salir
          </button>
        </div>
      </div>

      <div className="admin-tabs">
        {TABS.map(([k, label]) => (
          <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{label}</button>
        ))}
      </div>

      <main className="admin-main">
        {/* PRODUCTOS */}
        {tab === "productos" && (
          <div className="admin-panel">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h2 style={{ color: "var(--verde-oscuro)" }}>Productos del catálogo</h2>
              <button className="mini-btn primary" onClick={() => setEditing({ ...EMPTY_PRODUCT })}>+ Nuevo producto</button>
            </div>
            {products.map((p) => (
              <div className="admin-row" key={p.id}>
                {p.imageUrl ? <img src={thumbSrc(p.imageUrl)} alt="" loading="lazy" decoding="async" /> : <span className="ph">Sin foto</span>}
                <div className="name">
                  <strong>{p.name} {!p.active && <span style={{ color: "#a33a2a", fontSize: 12 }}>· oculto</span>}</strong>
                  <span>
                    {modalityLabel(p.modality)} · {p.category}
                  </span>
                </div>
                <div className="actions">
                  <button className="mini-btn" onClick={() => setEditing(p)}>Editar</button>
                  <button className="mini-btn danger" onClick={() => delProduct(p)}>Eliminar</button>
                </div>
              </div>
            ))}

            {editing && (
              <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setEditing(null); }}>
                <div className="modal">
                  <h2>{editing.id ? "Editar producto" : "Nuevo producto"}</h2>
                  <div className="img-upload">
                    <span className="thumb">
                      {editing.imageUrl ? <img src={thumbSrc(editing.imageUrl)} alt="" /> : <span>Sin foto</span>}
                    </span>
                    <div>
                      <label className="mini-btn" style={{ display: "inline-block", cursor: "pointer" }}>
                        Subir imagen
                        <input type="file" accept="image/*" hidden onChange={(e) => pickImage(editing, e.target.files?.[0])} />
                      </label>
                      {editing.imageUrl && (
                        <button className="mini-btn danger" style={{ marginLeft: 8 }}
                          onClick={() => setEditing({ ...editing, imageUrl: null })}>Quitar</button>
                      )}
                    </div>
                  </div>
                  <div className="setting-row"><label>Nombre</label>
                    <input value={editing.name || ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
                  <div className="setting-row"><label>Descripción</label>
                    <textarea value={editing.description || ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></div>
                  <div className="setting-row"><label>Modalidad (elige una o ambas)</label>
                    <div className="check-line">
                      {MODALITIES.map(([k, l]) => (
                        <label key={k}>
                          <input
                            type="checkbox"
                            checked={modalityList(editing.modality).includes(k)}
                            onChange={(e) => {
                              const cur = modalityList(editing.modality);
                              const nl = e.target.checked ? [...cur, k] : cur.filter((x) => x !== k);
                              setEditing({ ...editing, modality: nl.join(",") });
                            }}
                          />
                          {l}
                        </label>
                      ))}
                    </div></div>
                  {modalityList(editing.modality).includes("RENOVACION") && (
                    <div className="setting-row"><label>Servicios disponibles</label>
                      <div className="check-line">
                        {SERVICES.map(([k, l]) => (
                          <label key={k}>
                            <input
                              type="checkbox"
                              checked={servicesList.includes(k)}
                              onChange={(e) => {
                                const nl = e.target.checked ? [...servicesList, k] : servicesList.filter((x) => x !== k);
                                setEditing({ ...editing, services: nl.join(",") });
                              }}
                            />
                            {l}
                          </label>
                        ))}
                      </div></div>
                  )}
                  <div className="setting-row"><label>Categoría</label>
                    <select value={editing.category || ""} onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                      style={{ padding: "10px 14px", borderRadius: 10, border: "1px solid rgba(16,45,37,0.25)" }}>
                      <option value="">— elegir —</option>
                      {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                    </select></div>
                  <div className="setting-row"><label>Orden</label>
                    <input type="number" value={editing.order ?? 99} onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })} /></div>
                  <div className="check-line" style={{ marginBottom: 16 }}>
                    <label><input type="checkbox" checked={editing.active !== false}
                      onChange={(e) => setEditing({ ...editing, active: e.target.checked })} /> Visible en el catálogo</label>
                  </div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <button className="mini-btn primary" disabled={busy} onClick={saveProduct}>Guardar</button>
                    <button className="mini-btn" onClick={() => setEditing(null)}>Cancelar</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ANTES Y DESPUÉS */}
        {tab === "antesdespues" && (
          <div className="admin-panel">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, gap: 12, flexWrap: "wrap" }}>
              <div>
                <h2 style={{ color: "var(--verde-oscuro)" }}>Antes y después</h2>
                <p className="admin-note" style={{ marginTop: 6 }}>Sube dos fotos por mueble: la del <strong>antes</strong> y la del <strong>después</strong>. En el sitio se mostrarán en un carrusel que cambia solo.</p>
              </div>
              <button className="mini-btn primary" onClick={() => setEditingBA({ ...EMPTY_BA })}>+ Nuevo antes y después</button>
            </div>

            {beforeAfters.map((b) => (
              <div className="admin-row" key={b.id}>
                <div style={{ display: "flex", gap: 6 }}>
                  {b.beforeImageUrl ? <img src={thumbSrc(b.beforeImageUrl)} alt="Antes" loading="lazy" decoding="async" /> : <span className="ph">Antes</span>}
                  {b.afterImageUrl ? <img src={thumbSrc(b.afterImageUrl)} alt="Después" loading="lazy" decoding="async" /> : <span className="ph">Después</span>}
                </div>
                <div className="name">
                  <strong>{b.name} {!b.active && <span style={{ color: "#a33a2a", fontSize: 12 }}>· oculto</span>}</strong>
                  <span>Orden: {b.order} · 2 fotos</span>
                </div>
                <div className="actions">
                  <button className="mini-btn" onClick={() => setEditingBA(b)}>Editar</button>
                  <button className="mini-btn danger" onClick={() => delBeforeAfter(b)}>Eliminar</button>
                </div>
              </div>
            ))}
            {beforeAfters.length === 0 && (
              <p className="admin-note">Aún no hay transformaciones. Crea la primera con el botón de arriba.</p>
            )}

            {editingBA && (
              <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setEditingBA(null); }}>
                <div className="modal" style={{ maxWidth: 760 }}>
                  <h2>{editingBA.id ? "Editar antes y después" : "Nuevo antes y después"}</h2>
                  <div className="setting-row">
                    <label>Nombre del mueble / trabajo</label>
                    <input value={editingBA.name || ""} onChange={(e) => setEditingBA({ ...editingBA, name: e.target.value })} placeholder="Ej: Juego de sala restaurado" />
                  </div>
                  <div className="ba-admin-pair">
                    <div className="ba-admin-slot">
                      <p className="ba-admin-slot-label">Foto ANTES</p>
                      <div className="ba-admin-thumb">
                        {editingBA.beforeImageUrl ? <img src={thumbSrc(editingBA.beforeImageUrl)} alt="Antes" /> : <span className="ba-admin-empty">Sin foto</span>}
                      </div>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
                        <label className="mini-btn" style={{ display: "inline-block", cursor: "pointer" }}>
                          Subir foto "Antes"
                          <input type="file" accept="image/*" hidden onChange={(e) => { pickBAImage("beforeImageUrl", e.target.files?.[0]); e.currentTarget.value = ""; }} />
                        </label>
                        {editingBA.beforeImageUrl && <button className="mini-btn danger" onClick={() => setEditingBA({ ...editingBA, beforeImageUrl: "" })}>Quitar</button>}
                      </div>
                    </div>
                    <div className="ba-admin-slot">
                      <p className="ba-admin-slot-label">Foto DESPUÉS</p>
                      <div className="ba-admin-thumb">
                        {editingBA.afterImageUrl ? <img src={thumbSrc(editingBA.afterImageUrl)} alt="Después" /> : <span className="ba-admin-empty">Sin foto</span>}
                      </div>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
                        <label className="mini-btn" style={{ display: "inline-block", cursor: "pointer" }}>
                          Subir foto "Después"
                          <input type="file" accept="image/*" hidden onChange={(e) => { pickBAImage("afterImageUrl", e.target.files?.[0]); e.currentTarget.value = ""; }} />
                        </label>
                        {editingBA.afterImageUrl && <button className="mini-btn danger" onClick={() => setEditingBA({ ...editingBA, afterImageUrl: "" })}>Quitar</button>}
                      </div>
                    </div>
                  </div>
                  <div className="setting-row" style={{ marginTop: 16 }}>
                    <label>Orden</label>
                    <input type="number" value={editingBA.order ?? 99} onChange={(e) => setEditingBA({ ...editingBA, order: Number(e.target.value) })} />
                  </div>
                  <div className="check-line" style={{ marginBottom: 16 }}>
                    <label><input type="checkbox" checked={editingBA.active !== false} onChange={(e) => setEditingBA({ ...editingBA, active: e.target.checked })} /> Visible en el sitio</label>
                  </div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <button className="mini-btn primary" disabled={busy} onClick={saveBeforeAfter}>Guardar</button>
                    <button className="mini-btn" onClick={() => setEditingBA(null)}>Cancelar</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* IMÁGENES DEL SITIO */}
        {tab === "imagenes" && (
          <div className="admin-panel">
            <h2 style={{ color: "var(--verde-oscuro)" }}>Imágenes del sitio</h2>
            <p className="admin-note">La imagen de portada ocupa toda la pantalla de inicio.</p>
            <div className="img-upload" style={{ marginTop: 16 }}>
              <span className="thumb" style={{ width: 200, height: 120 }}>
                {settings.heroImage ? <img src={thumbSrc(settings.heroImage)} alt="" loading="lazy" decoding="async" /> : <span>Sin imagen (fondo verde)</span>}
              </span>
              <div>
                <label className="mini-btn" style={{ display: "inline-block", cursor: "pointer" }}>
                  Cambiar imagen de portada
                  <input type="file" accept="image/*" hidden onChange={(e) => saveHeroImage(e.target.files?.[0])} />
                </label>
                {settings.heroImage && (
                  <button className="mini-btn danger" style={{ marginLeft: 8 }}
                    onClick={async () => {
                      await api("/api/admin/settings", { method: "PUT", body: JSON.stringify({ heroImage: "" }) });
                      setSettings((s) => ({ ...s, heroImage: "" }));
                      notify("Imagen de portada quitada");
                    }}>Quitar</button>
                )}
              </div>
            </div>
            <div className="img-upload" style={{ marginTop: 22 }}>
              <span className="thumb" style={{ width: 120, height: 120, borderRadius: "50%", background: "var(--crema)", display: "grid", placeItems: "center", padding: 8 }}>
                <img src={thumbSrc(settings.logoUrl?.trim()) || "/img/logo.png"} alt="Logo" style={{ maxWidth: "100%", maxHeight: "100%" }} />
              </span>
              <div>
                <label className="mini-btn" style={{ display: "inline-block", cursor: "pointer" }}>
                  Cambiar logo
                  <input type="file" accept="image/*" hidden onChange={(e) => saveLogoImage(e.target.files?.[0])} />
                </label>
                {settings.logoUrl?.trim() && settings.logoUrl.trim() !== "/img/logo.png" && (
                  <button className="mini-btn danger" style={{ marginLeft: 8 }}
                    onClick={async () => {
                      await api("/api/admin/settings", { method: "PUT", body: JSON.stringify({ logoUrl: "/img/logo.png" }) });
                      setSettings((s) => ({ ...s, logoUrl: "/img/logo.png" }));
                      notify("Logo restaurado al original");
                    }}>Restaurar original</button>
                )}
                <p className="admin-note" style={{ marginTop: 8 }}>Aparece en el menú superior y en el pie de página. Mejor con fondo transparente (PNG).</p>
              </div>
            </div>
            <p className="admin-note" style={{ marginTop: 22 }}>Las imágenes de los productos se cambian en la pestaña «Productos».</p>
          </div>
        )}

        {/* INFORMACIÓN */}
        {tab === "info" && (
          <div className="admin-panel">
            <h2 style={{ color: "var(--verde-oscuro)" }}>Información del sitio</h2>
            {SETTING_FIELDS.map(([k, label, long]) => (
              <div className="setting-row" key={k}>
                <label>{label}</label>
                {long ? (
                  <textarea value={settings[k] || ""} onChange={(e) => setSettings({ ...settings, [k]: e.target.value })} />
                ) : (
                  <input value={settings[k] || ""} onChange={(e) => setSettings({ ...settings, [k]: e.target.value })} />
                )}
              </div>
            ))}
            <button className="mini-btn primary" disabled={busy} onClick={saveSettings}>Guardar cambios</button>
          </div>
        )}

        {/* COLORES */}
        {tab === "colores" && (
          <div className="admin-panel">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h2 style={{ color: "var(--verde-oscuro)" }}>Colores de pintura ({colors.length})</h2>
              <button className="mini-btn primary" onClick={addColor}>+ Añadir color</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
              {colors.map((c) => (
                <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 10, border: "1px solid rgba(16,45,37,0.12)", borderRadius: 12, padding: "8px 12px" }}>
                  <input type="color" value={c.hex} onChange={(e) => setColors(colors.map((x) => x.id === c.id ? { ...x, hex: e.target.value } : x))}
                    style={{ width: 38, height: 38, borderRadius: "50%", border: "none", background: c.hex, cursor: "pointer" }} />
                  <div style={{ flex: 1 }}>
                    <input value={c.name} onChange={(e) => setColors(colors.map((x) => x.id === c.id ? { ...x, name: e.target.value } : x))}
                      style={{ width: "100%", border: "none", background: "transparent", fontWeight: 600, color: "var(--verde-oscuro)", outline: "none" }} />
                    <span style={{ fontSize: 12, color: "rgba(42,38,32,0.55)" }}>{c.family} · {c.tone}</span>
                  </div>
                  <button className="mini-btn" onClick={() => saveColor(c)}>Guardar</button>
                  <button className="mini-btn danger" onClick={async () => {
                    if (!confirm(`¿Eliminar "${c.name}"?`)) return;
                    await api("/api/admin/colors", { method: "DELETE", body: JSON.stringify({ id: c.id }) });
                    loadAll(); notify("Color eliminado");
                  }}>×</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CATEGORÍAS */}
        {tab === "categorias" && (
          <div className="admin-panel">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h2 style={{ color: "var(--verde-oscuro)" }}>Categorías</h2>
              <button className="mini-btn primary" onClick={addCategory}>+ Añadir categoría</button>
            </div>
            {categories.map((c) => (
              <div className="admin-row" key={c.id}>
                <div className="name">
                  <strong>{c.name}</strong>
                  <span>Orden: {c.order}</span>
                  <div className="check-line" style={{ marginTop: 6 }}>
                    {MODALITIES.map(([k, l]) => (
                      <label key={k}>
                        <input
                          type="checkbox"
                          checked={modalityList(c.modalities).includes(k)}
                          onChange={(e) => {
                            const cur = modalityList(c.modalities);
                            const nl = e.target.checked ? [...cur, k] : cur.filter((x) => x !== k);
                            if (!nl.length) { notify("Debe estar visible en al menos una sección"); return; }
                            setCatMods(c, nl);
                          }}
                        />
                        {l}
                      </label>
                    ))}
                  </div>
                </div>
                <div className="actions">
                  <button className="mini-btn" onClick={async () => {
                    const n = prompt("Nuevo nombre:", c.name);
                    if (!n) return;
                    await api("/api/admin/categories", { method: "PUT", body: JSON.stringify({ id: c.id, name: n }) });
                    loadAll(); notify("Categoría actualizada");
                  }}>Renombrar</button>
                  <button className="mini-btn danger" onClick={() => delCategory(c)}>Eliminar</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* FAQ */}
        {tab === "faq" && (
          <div className="admin-panel">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h2 style={{ color: "var(--verde-oscuro)" }}>Preguntas frecuentes</h2>
              <button className="mini-btn primary" onClick={addFaq}>+ Añadir pregunta</button>
            </div>
            {faqs.map((f) => (
              <div key={f.id} style={{ borderBottom: "1px solid rgba(16,45,37,0.1)", padding: "14px 0" }}>
                <input value={f.question} onChange={(e) => setFaqs(faqs.map((x) => x.id === f.id ? { ...x, question: e.target.value } : x))}
                  style={{ width: "100%", padding: "9px 12px", borderRadius: 10, border: "1px solid rgba(16,45,37,0.2)", marginBottom: 8, fontWeight: 600 }} />
                <textarea value={f.answer} onChange={(e) => setFaqs(faqs.map((x) => x.id === f.id ? { ...x, answer: e.target.value } : x))}
                  style={{ width: "100%", padding: "9px 12px", borderRadius: 10, border: "1px solid rgba(16,45,37,0.2)", minHeight: 60 }} />
                <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                  <button className="mini-btn primary" onClick={() => saveFaq(f)}>Guardar</button>
                  <button className="mini-btn danger" onClick={() => delFaq(f)}>Eliminar</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* LEGALES */}
        {tab === "legal" && (
          <div className="admin-panel">
            <h2 style={{ color: "var(--verde-oscuro)" }}>Páginas informativas y legales</h2>
            <div className="setting-row">
              <label>Página</label>
              <select value={curPage} onChange={(e) => setCurPage(e.target.value)}
                style={{ padding: "10px 14px", borderRadius: 10, border: "1px solid rgba(16,45,37,0.25)" }}>
                {pages.map((p) => <option key={p.slug} value={p.slug}>{p.title}</option>)}
              </select>
            </div>
            {curPageObj && (
              <>
                {curPage === "faq" && (
                  <p className="admin-note">Las preguntas frecuentes se editan en su propia pestaña.</p>
                )}
                <div className="setting-row"><label>Título</label>
                  <input value={curPageObj.title} onChange={(e) => setPages(pages.map((p) => p.slug === curPage ? { ...p, title: e.target.value } : p))} /></div>
                <div className="setting-row">
                  <label>Contenido (usa «## » al inicio de línea para cada subtítulo; deja una línea en blanco entre párrafos)</label>
                  <textarea value={curPageObj.body} style={{ minHeight: 340, fontFamily: "monospace", fontSize: 13.5 }}
                    onChange={(e) => setPages(pages.map((p) => p.slug === curPage ? { ...p, body: e.target.value } : p))} />
                </div>
                <button className="mini-btn primary" disabled={busy} onClick={savePage}>Guardar página</button>
              </>
            )}
          </div>
        )}

        {/* CLAVE */}
        {tab === "clave" && (
          <div className="admin-panel" style={{ maxWidth: 460 }}>
            <h2 style={{ color: "var(--verde-oscuro)" }}>Cambiar contraseña</h2>
            <form onSubmit={changePw}>
              <div className="setting-row"><label>Contraseña actual</label>
                <input type="password" name="current" required /></div>
              <div className="setting-row"><label>Nueva contraseña (mínimo 6 caracteres)</label>
                <input type="password" name="next" required minLength={6} /></div>
              <button className="mini-btn primary" type="submit">Actualizar</button>
            </form>
            <p className="admin-note">Sesión iniciada como {email}.</p>
          </div>
        )}
      </main>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
