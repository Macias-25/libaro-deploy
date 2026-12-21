"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Reveal } from "./Reveal";
import { waLink, type CategoryData, type ProductData, type SettingsMap } from "./shared";

export default function Contact({
  s, products, categories,
}: {
  s: SettingsMap;
  products: ProductData[];
  categories: CategoryData[];
}) {
  const [nombre, setNombre] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [correo, setCorreo] = useState("");
  const [mueble, setMueble] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [status, setStatus] = useState("");
  const [openList, setOpenList] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPrefill = (e: Event) => {
      const d = (e as CustomEvent<{ mueble?: string; mensaje?: string }>).detail || {};
      if (d.mueble) setMueble(d.mueble);
      if (d.mensaje) setMensaje(d.mensaje);
    };
    window.addEventListener("libaro:prefill", onPrefill);
    return () => window.removeEventListener("libaro:prefill", onPrefill);
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (listRef.current && !listRef.current.contains(e.target as Node)) setOpenList(false);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const muebleOptions = useMemo(() => {
    const opts = categories.map((c) => c.name);
    products.forEach((p) => { if (!opts.includes(p.name)) opts.push(p.name); });
    opts.push("Otro");
    return opts;
  }, [categories, products]);

  const filteredOpts = useMemo(() => {
    const q = mueble.trim().toLowerCase();
    const base = q ? muebleOptions.filter((o) => o.toLowerCase().includes(q)) : muebleOptions;
    return base.slice(0, 12);
  }, [mueble, muebleOptions]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("");
    if (!nombre.trim() || !whatsapp.trim()) {
      setStatus("Completa tu nombre y tu WhatsApp para continuar.");
      return;
    }
    const isCustom = !muebleOptions.includes(mueble);
    if (!mueble.trim() || isCustom) {
      setStatus("Selecciona un mueble de la lista para continuar.");
      return;
    }
    const lines = [
      `Hola LÍBARO, soy ${nombre.trim()}.`,
      `• WhatsApp de contacto: ${whatsapp.trim()}`,
      correo.trim() ? `• Correo: ${correo.trim()}` : "",
      `• Mueble de interés: ${mueble.trim()}`,
      mensaje.trim() ? `• Mensaje: ${mensaje.trim()}` : "",
    ].filter(Boolean);
    window.open(waLink(s.waNumber || "", lines.join("\n")), "_blank");
    setStatus("Abrimos WhatsApp con tu mensaje. Solo falta enviarlo.");
  }

  return (
    <section className="section section-cream" id="contacto" style={{ paddingTop: 0 }}>
      <div className="container">
        <Reveal>
          <p className="kicker">{s.contactTitle}</p>
          <h2 className="section-heading">{s.contactHeading}</h2>
        </Reveal>
        <div className="contact-grid">
          <Reveal>
            <div className="contact-panel">
              <h3 className="serif">Hablemos de tu proyecto</h3>
              <div className="contact-line">
                <span className="ico">✆</span>
                <span>
                  WhatsApp<br />
                  <a href={waLink(s.waNumber || "", "Hola LÍBARO, quiero una cotización.")} target="_blank" rel="noopener noreferrer">
                    {s.whatsappDisplay}
                  </a>
                </span>
              </div>
              <div className="contact-line">
                <span className="ico">✉</span>
                <span>
                  Correo<br />
                  <a href={`mailto:${s.email}`}>{s.email}</a>
                </span>
              </div>
              <div className="contact-line">
                <span className="ico">◷</span>
                <span>
                  Horario<br />
                  {s.horario}
                </span>
              </div>
            </div>
          </Reveal>
          <Reveal>
            <form className="contact-form" onSubmit={submit} noValidate>
              <div className="field">
                <label htmlFor="f-nombre">Nombre *</label>
                <input id="f-nombre" type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Tu nombre" />
              </div>
              <div className="field">
                <label htmlFor="f-wa">WhatsApp *</label>
                <input id="f-wa" type="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="Tu número de WhatsApp" />
              </div>
              <div className="field">
                <label htmlFor="f-mail">Correo (opcional)</label>
                <input id="f-mail" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder="tucorreo@ejemplo.com" />
              </div>
              <div className="field">
                <label htmlFor="f-mueble">¿Qué mueble te interesa?</label>
                <div className="search-box" ref={listRef} style={{ position: "relative" }}>
                  <input
                    id="f-mueble"
                    type="text"
                    style={{ color: "var(--tinta)", background: "#fff", borderColor: "rgba(16,45,37,0.25)" }}
                    value={mueble}
                    onChange={(e) => { setMueble(e.target.value); setOpenList(true); }}
                    onFocus={() => setOpenList(true)}
                    placeholder="Busca por categoría o mueble..."
                    autoComplete="off"
                  />
                  {openList && filteredOpts.length > 0 && (
                    <div className="search-results">
                      {filteredOpts.map((o) => (
                        <button type="button" key={o} onClick={() => { setMueble(o); setOpenList(false); }}>
                          {o}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="field">
                <label htmlFor="f-msg">Mensaje</label>
                <textarea
                  id="f-msg"
                  value={mensaje}
                  onChange={(e) => setMensaje(e.target.value)}
                  placeholder="Cuéntanos qué quieres renovar o crear. Si puedes, indica las medidas."
                />
              </div>
              <button className="btn btn-green" type="submit">Enviar por WhatsApp</button>
              <p className="contact-note">Al enviar se abre WhatsApp con tu mensaje; solo falta pulsar enviar.</p>
              <p className="form-status" role="status">{status}</p>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
