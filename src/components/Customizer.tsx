"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Reveal } from "./Reveal";
import {
  SERVICES, TONES, FINISHES, DETAILS, MODALITIES,
  waLink, prefillContact, hasModality, modalityList, type ProductData, type ColorData, type SettingsMap,
} from "./shared";

export default function Customizer({
  s, products, colors,
}: {
  s: SettingsMap;
  products: ProductData[];
  colors: ColorData[];
}) {
  const [query, setQuery] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [selIdx, setSelIdx] = useState(0);
  const searchRef = useRef<HTMLDivElement>(null);

  const [product, setProduct] = useState<ProductData | null>(null);
  const [modality, setModality] = useState<"RENOVACION" | "FABRICADO">("RENOVACION");
  const [service, setService] = useState("PINTURA_Y_TAPIZADO");
  const [tone, setTone] = useState("Oscuros");
  const [family, setFamily] = useState("");
  const [color, setColor] = useState<ColorData | null>(null);
  const [finish, setFinish] = useState("");
  const [detail, setDetail] = useState("");
  // si la foto del mueble no carga, se muestra el círculo de color en su lugar
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => { setImgFailed(false); }, [product]);

  // búsqueda con autocompletado — siempre busca en TODOS los muebles;
  // al elegir uno, sus opciones de personalización se ajustan solas
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 8);
  }, [query, products]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setShowResults(false);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // desde el catálogo: preseleccionar mueble
  useEffect(() => {
    const onSelect = (e: Event) => {
      const name = (e as CustomEvent<{ name: string }>).detail?.name;
      const p = products.find((x) => x.name === name);
      if (p) applyProduct(p);
    };
    window.addEventListener("libaro:customize", onSelect);
    return () => window.removeEventListener("libaro:customize", onSelect);
  }, [products]);

  function applyProduct(p: ProductData) {
    setProduct(p);
    setQuery(p.name);
    const mods = modalityList(p.modality);
    // si el mueble no pertenece a la modalidad actual, cambiar a la primera que aplique
    if (!mods.includes(modality)) {
      const m = mods[0] || "RENOVACION";
      setModality(m as "RENOVACION" | "FABRICADO");
      if (m === "RENOVACION") {
        const svcs = p.services.split(",").map((x) => x.trim()).filter(Boolean);
        const pref = ["PINTURA_Y_TAPIZADO", "PINTURA", "TAPIZADO"];
        setService(pref.find((s) => svcs.includes(s)) || svcs[0] || "");
      } else {
        setService("");
      }
    } else if (modality === "RENOVACION") {
      const svcs = p.services.split(",").map((x) => x.trim()).filter(Boolean);
      const pref = ["PINTURA_Y_TAPIZADO", "PINTURA", "TAPIZADO"];
      setService(pref.find((s) => svcs.includes(s)) || svcs[0] || "");
    }
  }

  function switchModality(m: "RENOVACION" | "FABRICADO") {
    setModality(m);
    // si el mueble elegido no pertenece a la modalidad, se limpia la selección
    if (!product || !hasModality(product.modality, m)) { setProduct(null); setQuery(""); }
    if (m === "FABRICADO") {
      setService("");
    } else {
      setService("PINTURA_Y_TAPIZADO");
    }
    setColor(null);
  }

  const familiesOfTone = useMemo(() => {
    const fams: string[] = [];
    colors.forEach((c) => {
      if (c.tone === tone && !fams.includes(c.family)) fams.push(c.family);
    });
    return fams;
  }, [colors, tone]);

  useEffect(() => {
    if (family && !familiesOfTone.includes(family)) setFamily(familiesOfTone[0] || "");
    if (!family && familiesOfTone.length) setFamily(familiesOfTone[0]);
  }, [familiesOfTone]); // eslint-disable-line react-hooks/exhaustive-deps

  const swatches = useMemo(
    () => colors.filter((c) => c.tone === tone && c.family === family),
    [colors, tone, family]
  );

  const selProduct = product;
  // modalidades disponibles según el mueble elegido: si el mueble solo se
  // fabrica (o solo se renueva), solo esa opción aparece en el paso 2
  const availModalities = useMemo(() => {
    if (!selProduct) return ["RENOVACION", "FABRICADO"];
    const mods = modalityList(selProduct.modality);
    return mods.length ? mods : ["RENOVACION", "FABRICADO"];
  }, [selProduct]);
  const showPaint = modality === "RENOVACION" && (service === "PINTURA" || service === "PINTURA_Y_TAPIZADO");
  const showUpholstery = modality === "RENOVACION" && (service === "TAPIZADO" || service === "PINTURA_Y_TAPIZADO");

  // servicios disponibles según el mueble elegido
  const availServices = useMemo(() => {
    if (modality !== "RENOVACION") return [];
    if (!product) return SERVICES;
    const svcs = product.services.split(",").map((x) => x.trim());
    return SERVICES.filter((s) => svcs.includes(s.key));
  }, [modality, product]);

  useEffect(() => {
    if (modality === "RENOVACION" && availServices.length && !availServices.some((sv) => sv.key === service)) {
      setService(availServices.some((sv) => sv.key === "PINTURA_Y_TAPIZADO") ? "PINTURA_Y_TAPIZADO" : availServices[0].key);
    }
  }, [modality, availServices]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectedPaint =
    showPaint && color
      ? `${color.name}${finish ? ` · ${finish}` : ""}${detail && detail !== "Sin detalles" ? ` · ${detail}` : ""}`
      : "";

  function buildMessage() {
    const lines = [
      "Hola LÍBARO, quiero cotizar:",
      `• Mueble: ${selProduct?.name || query || "—"}`,
      `• Modalidad: ${modality === "RENOVACION" ? "Renovación" : "Fabricado desde cero"}`,
    ];
    if (modality === "RENOVACION" && service) {
      const sv = SERVICES.find((x) => x.key === service);
      lines.push(`• Servicio: ${sv?.label || service}`);
    }
    if (modality === "FABRICADO") {
      lines.push("• Telas, colores de pintura, medidas y diseño: a conversar por WhatsApp o en persona");
    }
    if (selectedPaint) lines.push(`• Pintura: ${selectedPaint}`);
    if (showUpholstery) lines.push("• Tapizado: telas a conversar por WhatsApp");
    lines.push("");
    lines.push("Quedo atento(a) a la cotización. ¡Gracias!");
    return lines.join("\n");
  }

  function waQuote(kind: "auto" | "tapizado" | "pintura_tapizado") {
    let text: string;
    if (kind === "tapizado") {
      text = `Hola LÍBARO, quiero cotizar tapizado:\n• Mueble: ${selProduct?.name || query || "—"}\n• Las telas, colores y texturas las quiero conversar con ustedes.`;
    } else if (kind === "pintura_tapizado") {
      text = `Hola LÍBARO, quiero cotizar pintura y tapizado:\n• Mueble: ${selProduct?.name || query || "—"}\n• Pintura: ${selectedPaint || "por definir"}\n• Tapizado: telas a conversar por WhatsApp.`;
    } else {
      text = buildMessage();
    }
    window.open(waLink(s.waNumber || "", text), "_blank");
  }

  function sendToForm() {
    const msgParts = [
      `Mueble: ${selProduct?.name || query}`,
      `Modalidad: ${modality === "RENOVACION" ? "Renovación" : "Fabricado desde cero"}`,
      modality === "RENOVACION" && service
        ? `Servicio: ${SERVICES.find((x) => x.key === service)?.label}`
        : "",
      selectedPaint ? `Pintura: ${selectedPaint}` : "",
      showUpholstery ? "Tapizado: telas a conversar" : "",
    ].filter(Boolean);
    prefillContact({
      mueble: selProduct?.name || query || "",
      mensaje: msgParts.join("\n"),
    });
  }

  const btnLabel =
    modality === "RENOVACION" && service === "TAPIZADO"
      ? "Cotizar tapizado por WhatsApp"
      : modality === "RENOVACION" && service === "PINTURA_Y_TAPIZADO"
      ? "Cotizar pintura y tapizado por WhatsApp"
      : "Cotizar por WhatsApp";

  return (
    <section className="section section-green" id="personaliza">
      <div className="container">
        <Reveal>
          <p className="kicker">{s.customizerTitle}</p>
          <h2 className="section-heading">{s.customizerHeading}</h2>
        </Reveal>

        <div className="customizer-grid">
          <div>
            <Reveal className="search-step">
              <div className="custom-step">
                <h3><em>1.</em> Mueble</h3>
                <div className="search-box" ref={searchRef}>
                  <input
                    type="text"
                    placeholder="Busca un mueble para personalizar..."
                    value={query}
                    onChange={(e) => { setQuery(e.target.value); setShowResults(true); setSelIdx(0); }}
                    onFocus={() => setShowResults(true)}
                    onKeyDown={(e) => {
                      if (!showResults || !matches.length) return;
                      if (e.key === "ArrowDown") { e.preventDefault(); setSelIdx((i) => Math.min(i + 1, matches.length - 1)); }
                      else if (e.key === "ArrowUp") { e.preventDefault(); setSelIdx((i) => Math.max(i - 1, 0)); }
                      else if (e.key === "Enter") { e.preventDefault(); applyProduct(matches[selIdx]); setShowResults(false); }
                      else if (e.key === "Escape") setShowResults(false);
                    }}
                  />
                  {showResults && query.trim() && (
                    <div className="search-results" role="listbox">
                      {matches.length ? (
                        matches.map((m, i) => (
                          <button
                            key={m.id}
                            className={i === selIdx ? "sel" : ""}
                            onMouseEnter={() => setSelIdx(i)}
                            onClick={() => { applyProduct(m); setShowResults(false); }}
                          >
                            <span>{m.name}</span>
                            <span className="sr-mods">
                              {modalityList(m.modality).map((k) => k === "FABRICADO" ? "Fabricado" : "Renovación").join(" · ") || "Renovación"}
                            </span>
                          </button>
                        ))
                      ) : (
                        <div className="empty">No encontramos ese mueble. Escríbenos por WhatsApp para algo a medida.</div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </Reveal>

            <Reveal>
              <div className="custom-step">
                <h3><em>2.</em> Modalidad y servicio</h3>
                <div className="chips" style={{ marginBottom: 12 }}>
                  {MODALITIES.filter((m) => availModalities.includes(m.key)).map((m) => (
                    <button key={m.key} className={`chip ${modality === m.key ? "on" : ""}`}
                      onClick={() => switchModality(m.key as "RENOVACION" | "FABRICADO")}>
                      {m.label}
                    </button>
                  ))}
                </div>
                {selProduct && availModalities.length === 1 && (
                  <p style={{ margin: "0 0 10px", fontSize: 12.5, color: "rgba(242,232,213,0.65)" }}>
                    Este mueble solo está disponible en esta modalidad.
                  </p>
                )}
                {modality === "RENOVACION" && (
                  <div className="chips">
                    {availServices.map((sv) => (
                      <button key={sv.key} className={`chip ${service === sv.key ? "on" : ""}`} onClick={() => setService(sv.key)}>
                        {sv.label}
                      </button>
                    ))}
                  </div>
                )}
                {modality === "RENOVACION" && !product && (
                  <p style={{ marginTop: 8, fontSize: 12.5, color: "rgba(242,232,213,0.65)" }}>
                    Elige un mueble arriba: los servicios disponibles dependen de cada mueble.
                  </p>
                )}
                {modality === "FABRICADO" && (
                  <div className="fabric-nota" role="note">
                    <strong>Cotización a medida:</strong> el tipo, los colores y las texturas de la tela, los colores de
                    pintura, las medidas y los diseños se hablan por WhatsApp o se ven en persona.
                    {s.waNumber ? (
                      <a
                        href={waLink(s.waNumber, "Hola LÍBARO, quiero cotizar un mueble fabricado desde cero.")}
                        target="_blank"
                        rel="noreferrer"
                        className="fabric-nota-wa"
                      >
                        Escribir por WhatsApp
                      </a>
                    ) : null}
                  </div>
                )}
              </div>
            </Reveal>

            {showPaint && (
              <Reveal>
                <div className="custom-step">
                  <h3><em>3.</em> Color de pintura</h3>
                  <div className="filter-label" style={{ color: "#d8a76c" }}>Tonalidades</div>
                  <div className="tone-tabs chips">
                    {TONES.map((t) => (
                      <button key={t} className={`chip ${tone === t ? "on" : ""}`} onClick={() => setTone(t)}>{t}</button>
                    ))}
                  </div>
                  <div className="swatches-wrap">
                    <div className="filter-label" style={{ color: "#d8a76c" }}>Familias de color</div>
                    <div className="family-tabs">
                      {familiesOfTone.map((f) => (
                        <button key={f} className={family === f ? "on" : ""} onClick={() => setFamily(f)}>{f}</button>
                      ))}
                    </div>
                    <div className="swatches">
                      {swatches.map((c) => (
                        <button
                          key={c.id}
                          className={`swatch ${color?.id === c.id ? "on" : ""}`}
                          style={{ background: c.hex }}
                          onClick={() => setColor(c)}
                          aria-label={c.name}
                        >
                          <span className="swatch-name">{c.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </Reveal>
            )}

            {showPaint && (
              <Reveal>
                <div className="custom-step">
                  <h3><em>4.</em> Diseño y acabado</h3>
                  <div className="filter-label" style={{ color: "#d8a76c" }}>Acabados</div>
                  <div className="chips" style={{ marginBottom: 14 }}>
                    {FINISHES.map((f) => (
                      <button key={f} className={`chip ${finish === f ? "on" : ""}`}
                        onClick={() => setFinish(finish === f ? "" : f)}>{f}</button>
                    ))}
                  </div>
                  <div className="filter-label" style={{ color: "#d8a76c" }}>Detalles</div>
                  <div className="chips">
                    {DETAILS.map((d) => (
                      <button key={d} className={`chip ${detail === d ? "on" : ""}`} onClick={() => setDetail(d)}>{d}</button>
                    ))}
                  </div>
                </div>
              </Reveal>
            )}

            {showUpholstery && (
              <Reveal>
                <p className="tela-nota">{s.telaNota}</p>
              </Reveal>
            )}
          </div>

          <div>
            <div className="summary-card">
              <p className="kicker">Tu selección</p>
              <h3 className="summary-name serif">{selProduct?.name || query || "Elige un mueble"}</h3>
              <div className="summary-preview">
                {selProduct?.imageUrl && !imgFailed ? (
                  <img
                    src={selProduct.imageUrl}
                    alt={`${selProduct.name} · tapicería y renovación de muebles en Cartagena`}
                    onError={() => setImgFailed(true)}
                  />
                ) : (
                  <div className="empty">
                    {color ? <div className="circle" style={{ background: color.hex }} /> : <div className="circle" />}
                    <span>{color ? color.name : "Foto del mueble"}</span>
                  </div>
                )}
              </div>
              <dl className="summary-rows">
                <div><dt>Modalidad</dt><dd>{modality === "RENOVACION" ? "Renovación" : "Fabricado desde cero"}</dd></div>
                {modality === "RENOVACION" && service && (
                  <div><dt>Servicio</dt><dd>{SERVICES.find((x) => x.key === service)?.label}</dd></div>
                )}
                {selectedPaint && <div><dt>Pintura</dt><dd>{selectedPaint}</dd></div>}
                {showUpholstery && <div><dt>Tapizado</dt><dd>Por WhatsApp</dd></div>}
                {modality === "FABRICADO" && (
                  <div><dt>Telas, colores, medidas y diseño</dt><dd>Por WhatsApp o en persona</dd></div>
                )}
              </dl>
              <button className="btn btn-green" onClick={() => waQuote(
                modality === "RENOVACION" && service === "TAPIZADO" ? "tapizado"
                : modality === "RENOVACION" && service === "PINTURA_Y_TAPIZADO" ? "pintura_tapizado"
                : "auto"
              )}>
                {btnLabel}
              </button>
              <button className="btn btn-outline-dark" onClick={sendToForm}>
                Enviar al formulario
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
