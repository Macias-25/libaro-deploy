"use client";

import { useEffect, useState } from "react";
import type { SettingsMap } from "./Hero";
import { SocialLinks } from "./Social";

const LINKS = [
  ["Catálogo", "#catalogo"],
  ["Personaliza", "#personaliza"],
  ["Proceso", "#proceso"],
  ["Contacto", "#contacto"],
];

export default function Nav({ s }: { s: SettingsMap }) {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > window.innerHeight * 0.7);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const wa = s.waNumber || "";
  const cotizar = wa
    ? `https://wa.me/${wa}?text=${encodeURIComponent("Hola LÍBARO, quiero cotizar un mueble.")}`
    : "#contacto";

  return (
    <>
      <div className="topbar">
        <div className="topbar-inner">
          <div className="topbar-info">
            {wa ? (
              <a href={cotizar} target="_blank" rel="noopener noreferrer">
                WhatsApp {s.whatsappDisplay}
              </a>
            ) : (
              <span>WhatsApp {s.whatsappDisplay}</span>
            )}
            {s.email && (
              <>
                <span className="topbar-sep">·</span>
                <a className="topbar-mail" href={`mailto:${s.email}`}>{s.email}</a>
              </>
            )}
          </div>
          <SocialLinks className="topbar-social" />
        </div>
      </div>
      <nav className={`nav ${solid ? "solid" : ""}`}>
        <a className="nav-logo" href="#inicio">
          <span className="mark">
            <img src={s.logoUrl?.trim() || "/img/logo.png"} alt="Logo LÍBARO" />
          </span>
          <span>
            <span className="word">{s.brand}</span>
            <span className="sub">{s.brandSub}</span>
          </span>
        </a>
        <div className="nav-links">
          {LINKS.map(([t, h]) => (
            <a key={h} href={h}>{t}</a>
          ))}
          <a className="nav-cta" href={cotizar} target="_blank" rel="noopener noreferrer">Cotizar</a>
        </div>
        <button className="burger" aria-label="Abrir menú" onClick={() => setOpen(true)}>
          <span /><span /><span />
        </button>
      </nav>
      {open && (
        <div className="mobile-menu">
          <button className="close" aria-label="Cerrar menú" onClick={() => setOpen(false)}>×</button>
          {LINKS.map(([t, h]) => (
            <a key={h} href={h} onClick={() => setOpen(false)}>{t}</a>
          ))}
          <a href={cotizar} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>Cotizar</a>
        </div>
      )}
    </>
  );
}
