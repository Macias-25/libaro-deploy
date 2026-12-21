"use client";

import { useEffect, useMemo, useState } from "react";
import { Reveal } from "./Reveal";
import {
  SERVICES,
  serviceLabel,
  customizeProduct,
  hasModality,
  type ProductData,
  type CategoryData,
  type SettingsMap,
} from "./shared";

// Categorías que se muestran según el servicio elegido (definido por LÍBARO)
const CATS_BY_SERVICE: Record<string, string[]> = {
  PINTURA: ["Mecedoras", "Juegos de sala", "Juegos de comedor", "Armarios", "Gabinetes", "Juegos de mecedoras"],
  TAPIZADO: ["Mecedoras", "Juegos de sala", "Juegos de comedor", "Juegos de mecedoras"],
  PINTURA_Y_TAPIZADO: ["Mecedoras", "Juegos de sala", "Juegos de comedor", "Juegos de mecedoras"],
};

export default function Catalog({
  s, products, categories,
}: {
  s: SettingsMap;
  products: ProductData[];
  categories: CategoryData[];
}) {
  const [modality, setModality] = useState<"RENOVACION" | "FABRICADO">("RENOVACION");
  const [service, setService] = useState<string>("PINTURA_Y_TAPIZADO");
  const [category, setCategory] = useState<string>("");
  const [zoom, setZoom] = useState<ProductData | null>(null);
  // imágenes cuyo archivo no cargó (p. ej. perdidas tras un reinicio del servidor)
  const [broken, setBroken] = useState<Set<number>>(new Set());

  // cerrar el visor con la tecla Escape
  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setZoom(null); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [zoom]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (!hasModality(p.modality, modality)) return false;
      if (modality === "RENOVACION" && service && !p.services.split(",").map((x) => x.trim()).includes(service)) return false;
      if (category && p.category !== category) return false;
      return true;
    });
  }, [products, modality, service, category]);

  const visibleCategories = useMemo(() => {
    // la categoría debe estar habilitada para la sección elegida
    const enabled = (c: CategoryData) => hasModality(c.modalities, modality);
    if (modality === "RENOVACION" && service) {
      const allowed = CATS_BY_SERVICE[service] || [];
      return categories.filter((c) => enabled(c) && allowed.includes(c.name));
    }
    // en fabricación: categorías habilitadas que tengan al menos un producto
    const names = new Set(
      products.filter((p) => hasModality(p.modality, modality)).map((p) => p.category)
    );
    return categories.filter((c) => enabled(c) && names.has(c.name));
  }, [products, categories, modality, service]);

  const switchModality = (m: "RENOVACION" | "FABRICADO") => {
    setModality(m);
    setCategory("");
    if (m === "FABRICADO") setService("");
    else setService("PINTURA_Y_TAPIZADO");
  };

  return (
    <section className="section section-cream" id="catalogo">
      <div className="container">
        <Reveal>
          <p className="kicker">{s.catalogTitle}</p>
          <h2 className="section-heading">{s.catalogHeading}</h2>
        </Reveal>

        <Reveal>
          <div className="modality-switch" role="tablist">
            <button className={modality === "RENOVACION" ? "on" : ""} onClick={() => switchModality("RENOVACION")}>
              Renovación
            </button>
            <button className={modality === "FABRICADO" ? "on" : ""} onClick={() => switchModality("FABRICADO")}>
              Fabricado desde cero
            </button>
          </div>
        </Reveal>

        {modality === "RENOVACION" && (
          <Reveal>
            <p className="filter-label">Elige el servicio</p>
            <div className="chips">
              {SERVICES.map((sv) => (
                <button
                  key={sv.key}
                  className={`chip ${service === sv.key ? "on" : ""}`}
                  onClick={() => { setService(sv.key); setCategory(""); }}
                >
                  {sv.label}
                </button>
              ))}
            </div>
          </Reveal>
        )}

        <Reveal>
          <p className="filter-label">Elige el tipo de mueble</p>
          <div className="chips">
            <button className={`chip ${category === "" ? "on" : ""}`} onClick={() => setCategory("")}>
              Todos
            </button>
            {visibleCategories.map((c) => (
              <button
                key={c.id}
                className={`chip ${category === c.name ? "on" : ""}`}
                onClick={() => setCategory(c.name)}
              >
                {c.name}
              </button>
            ))}
          </div>
        </Reveal>

        <div className="cards-grid">
          {filtered.map((p) => (
            <article className="card" key={p.id}>
              <div
                className={`card-img ${p.imageUrl && !broken.has(p.id) ? "zoomable" : ""}`}
                onClick={() => p.imageUrl && !broken.has(p.id) && setZoom(p)}
                title={p.imageUrl && !broken.has(p.id) ? "Ver en tamaño completo" : undefined}
              >
                {p.imageUrl && !broken.has(p.id) ? (
                  <img
                    src={p.imageUrl}
                    alt={`${p.name} · tapicería y renovación de muebles en Cartagena`}
                    loading="lazy"
                    onError={() => setBroken((prev) => new Set(prev).add(p.id))}
                  />
                ) : (
                  <div className="card-arch"><span>Foto del mueble</span></div>
                )}
              </div>
              <div className="card-body">
                <span className="card-tag">{serviceLabel(p)}</span>
                <h3 className="card-name">{p.name}</h3>
                <p className="card-desc">{p.description}</p>
                <button className="card-btn" onClick={() => customizeProduct(p.name)}>
                  Personalizar
                </button>
              </div>
            </article>
          ))}
          {filtered.length === 0 && (
            <p style={{ gridColumn: "1/-1", color: "rgba(42,38,32,0.6)" }}>
              No hay muebles para esta combinación. Prueba otro servicio o categoría.
            </p>
          )}
        </div>
      </div>

      {zoom && (
        <div className="lightbox" onClick={() => setZoom(null)} role="dialog" aria-label={zoom.name}>
          <button className="lightbox-close" aria-label="Cerrar">×</button>
          <div className="lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <img src={zoom.imageUrl || ""} alt={zoom.name} />
            <div className="lightbox-caption">
              <strong>{zoom.name}</strong>
              <span>Imagen en su calidad original · clic fuera o Esc para cerrar</span>
              {zoom.imageUrl && (
                <a
                  className="lightbox-original"
                  href={zoom.imageUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                >
                  Abrir imagen original ↗
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
